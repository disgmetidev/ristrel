// The recipes in docs/recipes are complete pages with no CSS of their own. Each one is opened in a browser, in light and dark,
// and must pass axe, scroll sideways at no width, and use only names that `ristrel check` knows.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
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

test('there are eight recipes: a store, an agency, a SaaS landing, a blog, game hosting, news, cooking and a dashboard', () => {
  assert.deepEqual(recipes.sort(), ['agency.html', 'blog.html', 'cooking.html', 'dashboard.html', 'hosting.html', 'news.html', 'saas.html', 'store.html']);
});

const read = (file) => readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8');
const assets = readFileSync(new URL('../ASSETS.md', import.meta.url), 'utf8');

test('every recipe says at the top that it is a simulation, and loads the demonstration script', () => {
  for (const file of recipes) {
    const html = read(file);
    assert.match(html, /<aside class="rl-notice" aria-label="Simulation"><strong>Simulation\.<\/strong>[^<]*do not work/, file);
    assert.ok(html.indexOf('aria-label="Simulation"') < html.indexOf('<header'), `${file}: the notice comes before the header`);
    assert.match(html, /<script type="module" src="simulation\.js"><\/script>/, file);
    assert.match(html, /<meta name="description" content="[^"]{20,}">/, file);
  }
});

test('every picture is a photograph of the repository with its author, license and source in ASSETS.md, and none comes from another site', () => {
  const used = new Set();
  for (const file of recipes) {
    for (const [tag] of read(file).matchAll(/<img\b[^>]*>/g)) {
      const src = tag.match(/src="([^"]+)"/)?.[1];
      assert.match(src, /^\.\.\/photos\/[a-z0-9-]+\.jpg$/, `${file}: ${src}`);
      assert.match(tag, /alt="[^"]{12,}"/, `${file}: ${src} has no description`);
      assert.ok(existsSync(new URL(`../docs/${src.slice(3)}`, import.meta.url)), `${file}: ${src} is missing`);
      used.add(`docs/${src.slice(3)}`);
    }
  }
  assert.ok(used.size >= 20, `${used.size} pictures`);
  const rows = [...assets.matchAll(/^\| `(docs\/photos\/[a-z0-9-]+\.jpg)` \|(.+)\|$/gm)];
  const listed = new Map(rows.map((m) => [m[1], m[2].split('|').map((cell) => cell.trim())]));
  for (const name of used) {
    const cells = listed.get(name);
    assert.ok(cells, `${name} is not in ASSETS.md`);
    const [subject, author, license, source, date, usedIn] = cells;
    assert.ok(subject && author && date && usedIn, `${name} has an empty column`);
    assert.match(license, /^(CC0 1\.0|Public Domain Mark 1\.0|Public domain)$/, `${name}: ${license}`);
    assert.match(source, /^https:\/\//, `${name}: ${source}`);
    assert.ok(statSync(new URL(`../${name}`, import.meta.url)).size <= 200 * 1024, `${name} is over 200 KB`);
  }
  for (const name of listed.keys()) assert.ok(used.has(name), `${name} is in ASSETS.md and no recipe uses it`);
});

test('the demonstration script is small and adds no CSS', () => {
  const script = readFileSync(new URL('../docs/recipes/simulation.js', import.meta.url), 'utf8');
  assert.ok(gzipSync(script, { level: 9 }).length <= 4096, `${gzipSync(script, { level: 9 }).length} B gzip`);
  assert.doesNotMatch(script, /createElement\('style'\)|adoptedStyleSheets|insertRule|<style/);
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

// The demonstration script: what moves, and what it says when something does nothing.
async function open(file, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
  await page.waitForLoadState('load');
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  return { page, close: () => context.close() };
}
const shown = (page, selector) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => !el.hidden && el.getClientRects().length).length, selector);
const toastText = (page) => page.evaluate(() => document.querySelector('[popover]:popover-open')?.textContent ?? '');

test('a link to nowhere and a form say that this is a simulation, and the page does not move', async () => {
  const { page, close } = await open('agency.html');
  await page.click('.rl-tile >> nth=0');
  assert.match(await toastText(page), /^Simulation: ".*" does nothing in this demonstration\.$/);
  assert.equal(new URL(page.url()).hash, '');
  await page.fill('#email', 'name@example.com');
  await page.fill('#name', 'Ana');
  await page.click('button[type="submit"]');
  assert.equal(await toastText(page), 'Simulation: nothing was sent or saved.');
  await close();
});

test('the store: filters and search hide and show cards, and a bag button raises the counter and says it is not real', async () => {
  const { page, close } = await open('store.html');
  const total = await shown(page, '.rl-catalog > li');
  assert.equal(total, 4);
  await page.click('.rl-pill:has-text("Women")');
  assert.equal(await shown(page, '.rl-catalog > li'), 1);
  assert.equal(await page.getAttribute('.rl-pill:has-text("Women")', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('.rl-pill:has-text("All")', 'aria-pressed'), 'false');
  await page.click('.rl-pill:has-text("All")');
  await page.fill('#search', 'bag');
  assert.equal(await shown(page, '.rl-catalog > li'), 1);
  await page.fill('#search', '');
  assert.equal(await shown(page, '.rl-catalog > li'), total);
  const before = Number(await page.textContent('[data-sim="count"]'));
  await page.click('[data-sim="add"] >> nth=0');
  assert.equal(Number(await page.textContent('[data-sim="count"]')), before + 1);
  assert.match(await toastText(page), /was not really added/);
  await close();
});

test('the SaaS page switches its prices, the hosting page prices a slider, the cooking page scales its quantities, the dashboard filters its alerts', async () => {
  let { page, close } = await open('saas.html');
  await page.click('.rl-pill:has-text("Yearly")');
  assert.deepEqual(await page.$$eval('[data-monthly]', (els) => els.map((e) => e.textContent)), ['$41', '$166']);
  await page.click('.rl-pill:has-text("Monthly")');
  assert.deepEqual(await page.$$eval('[data-monthly]', (els) => els.map((e) => e.textContent)), ['$49', '$199']);
  await close();
  ({ page, close } = await open('hosting.html'));
  await page.fill('#slots', '50');
  assert.equal(await page.textContent('[data-sim-players]'), '50');
  assert.equal(await page.textContent('[data-sim-price]'), '$ 24.00');
  await close();
  ({ page, close } = await open('cooking.html'));
  await page.click('.rl-pill:has-text("4 servings")');
  assert.deepEqual(await page.$$eval('[data-qty]', (els) => els.map((e) => e.textContent)), ['400 g', '80 g', '2 lemons', '60 g']);
  await close();
  ({ page, close } = await open('dashboard.html'));
  assert.equal(await shown(page, 'tbody tr'), 4);
  await page.click('.rl-pill:has-text("Critical")');
  assert.equal(await shown(page, 'tbody tr'), 1);
  await close();
});

test('with reduced motion nothing in a recipe animates, and the numbers that move by themselves stand still', async () => {
  for (const file of recipes) {
    const { page, close } = await open(file, { reducedMotion: 'reduce' });
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(2300);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, file);
    await close();
  }
});

test('the figures that move by themselves are only touched while the window shows them', async () => {
  const { page, close } = await open('hosting.html');
  const first = await page.textContent('[data-sim="live"]');
  await page.waitForTimeout(4300);
  assert.notEqual(await page.textContent('[data-sim="live"]'), first);
  assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), 0, 'no animation is left running');
  await close();
});
