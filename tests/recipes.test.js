// The recipes in docs/recipes are complete pages with no CSS of their own. Each one is opened in a browser, in light and dark,
// and must pass axe, scroll sideways at no width, and use only names that `ristrel check` knows.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.js';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const recipes = readdirSync(new URL('../docs/recipes/', import.meta.url)).filter((f) => f.endsWith('.html'));
let server;
let browser;

before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
});

test('there are four recipes: a store, an agency, a SaaS landing and a blog', () => {
  assert.deepEqual(recipes.sort(), ['agency.html', 'blog.html', 'saas.html', 'store.html']);
});

test('each recipe uses a different look, so the four are four designs from the same file', () => {
  const looks = recipes.map((file) => readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8').match(/data-rl-look="([^"]+)"/)?.[1]);
  assert.equal(new Set(looks).size, recipes.length, looks.join(', '));
});

for (const file of recipes) {
  test(`${file}: no own CSS, no unknown name, no remote picture, no error from ristrel check`, () => {
    const report = checkHtml(readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8'), loadVocabulary());
    assert.deepEqual(report.problems.filter((p) => p.level !== 'note').map((p) => `${p.line} ${p.message}`), []);
    assert.equal(report.ownCss.styleLines, 0);
    assert.equal(report.ownCss.styleAttributes, 0);
  });

  for (const colorScheme of ['light', 'dark']) {
    test(`${file} ${colorScheme}: axe without violations, no sideways scroll at 360, 390, 736 and 1280, 4xx on no request`, async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme });
      const page = await context.newPage();
      const failed = [];
      page.on('response', (response) => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
      await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
      await page.waitForLoadState('load');
      // A transition of the first paint (seen once, on a cold start) would make axe read a color in between.
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
      await page.addScriptTag({ path: axePath });
      const violations = await page.evaluate(async () => (await axe.run(document)).violations.map((v) => `${v.id} ${v.nodes.slice(0, 2).map((n) => n.target).join(' ')}`));
      assert.deepEqual(violations, []);
      for (const width of [360, 390, 736, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 0, `${file} scrolls ${overflow}px sideways at ${width}`);
      }
      assert.deepEqual(failed.filter((line) => !line.includes('favicon')), []);
      await context.close();
    });
  }
}
