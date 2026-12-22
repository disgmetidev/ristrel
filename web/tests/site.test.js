import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build, demoParts } from '../build.js';
import { BASE } from '../config.js';
import { list, read } from '../lib/sources.js';
import { search } from '../assets/search.js';
import { brokenLinks } from '../scripts/check-links.js';
import { staleScreenshots } from '../scripts/check-screenshots.js';
import { serve } from '../scripts/serve.js';

// The same variables as the library suite pick the engine; see scripts/test-engines.js.
const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-site-'));
const pages = build(dist);
const apps = list('web/examples/', '.html');
const html = (file) => readFileSync(join(dist, file), 'utf8');
const unescape = (value) => value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');

let server;
let browser;
before(async () => {
  server = await serve(0, dist);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
  console.log(`engine: ${engine} ${browser.version()}`);
});
after(async () => {
  await browser.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

const url = (file) => `http://localhost:${server.address().port}${BASE}${file.replace(/(^|\/)index\.html$/, '$1')}`;
async function open(file, options, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  try {
    await page.goto(url(file));
    await run(page);
    assert.deepEqual(failures, [], file);
  } finally {
    await context.close();
  }
}

describe('site files', () => {
  test('every internal link, anchor and image exists under the base path', () => {
    assert.deepEqual(brokenLinks(dist), []);
  });

  test('every component document and example has a page', () => {
    for (const name of list('docs/components/', '.md').map((file) => file.replace('.md', ''))) {
      const file = { layout: 'layouts/index.html', utilities: 'utilities/index.html' }[name] ?? `components/${name}.html`;
      assert.ok(pages.includes(file), name);
    }
    for (const example of list('docs/examples/', '.html')) assert.ok(html(`demo/${example}`), example);
  });

  test('the code shown is the code that runs', () => {
    let checked = 0;
    for (const file of pages) {
      for (const [, example, code] of html(file).matchAll(/aria-label="HTML of ([\w-]+\.html)"><code>([\s\S]*?)<\/code>/g)) {
        assert.equal(unescape(code), demoParts(example).markup, `${file}: ${example}`);
        assert.ok(html(`demo/${example}`).includes(unescape(code)), `${file}: ${example} is not in the demo`);
        checked += 1;
      }
    }
    assert.ok(checked >= 14, `${checked}`);
  });

  test('the examples use only the library', () => {
    const surface = new Set([...read('docs/internal/SURFACE.md').matchAll(/`(rl-[\w-]+)`/g)].map((m) => m[1]));
    for (const app of apps) {
      const source = read(`web/examples/${app}`);
      assert.doesNotMatch(source, /<style|\sstyle=/, app);
      for (const [, href] of source.matchAll(/rel="stylesheet" href="([^"]+)"/g)) assert.match(href, /packages\/ristrel\/dist\//, app);
      for (const [, names] of source.matchAll(/class="([^"]*)"/g)) for (const name of names.split(' ')) assert.ok(surface.has(name), `${app}: ${name}`);
    }
  });

  test('the comparison table repeats the measured numbers, measured on the current build', () => {
    const results = JSON.parse(read('benchmarks/results/compare.json'));
    assert.equal(results.ristrel.css.gzip, gzipSync(readFileSync(new URL('../../packages/ristrel/dist/ristrel.min.css', import.meta.url)), { level: 9 }).length, 'run npm run benchmark');
    for (const value of [results.ristrel.css.gzip, results.bootstrap.css.gzip, results.bootstrapEquivalentsCss.gzip]) {
      assert.ok(html('index.html').includes(`>${value.toLocaleString('en-US')}<`), `${value}`);
    }
  });

  test('screenshots match the current library and examples', () => {
    assert.deepEqual(staleScreenshots(), []);
  });

  test('search ranks titles first and needs every term', () => {
    const index = JSON.parse(html('assets/search.json'));
    assert.equal(search(index, 'dialog')[0].title, 'Dialog and drawer');
    assert.ok(search(index, 'drawer').some((page) => page.url === `${BASE}components/dialog.html`));
    assert.deepEqual(search(index, 'dialog zzzz'), []);
  });
});

describe('site in the browser', () => {
  const all = [...pages, ...apps.map((app) => `examples/${app}`)].filter((file) => file !== '404.html');

  for (const scheme of ['light', 'dark']) {
    test(`axe finds nothing on any page, ${scheme}`, async () => {
      const found = [];
      for (const file of all) {
        await open(file, { colorScheme: scheme }, async (page) => {
          await page.addScriptTag({ path: axe });
          // Frames hold the library examples, which the library suite already checks.
          const violations = await page.evaluate(async () => (await axe.run(document, { iframes: false })).violations.map((v) => `${v.id} x${v.nodes.length} ${v.nodes[0].target}`));
          found.push(...violations.map((v) => `${file}: ${v}`));
        });
      }
      assert.deepEqual(found, []);
    });
  }

  test('no page scrolls sideways at 320, 768 or 1280px', async () => {
    const wide = [];
    for (const width of [320, 768, 1280]) {
      for (const file of all) {
        await open(file, { viewport: { width, height: 800 } }, async (page) => {
          const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (extra > 0) wide.push(`${file} at ${width}: ${extra}px`);
        });
      }
    }
    assert.deepEqual(wide, []);
  });

  test('each page stays under 120 kB without its lazy captures and frames', async () => {
    for (const file of ['index.html', 'components/button.html', 'design-system/variables.html']) {
      await open(file, { javaScriptEnabled: false }, async (page) => {
        const bytes = await page.evaluate(() => performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'))
          .filter((entry) => !['iframe', 'img'].includes(entry.initiatorType)).reduce((sum, entry) => sum + entry.decodedBodySize, 0));
        assert.ok(bytes <= 120 * 1024, `${file}: ${bytes}`);
      });
    }
  });

  test('the search box follows the combobox keyboard pattern', () => open('index.html', {}, async (page) => {
    await page.fill('#search', 'drawer');
    await page.waitForSelector('#search-results [role="option"]');
    assert.equal(await page.getAttribute('#search', 'aria-expanded'), 'true');
    assert.equal(await page.getAttribute('#search', 'aria-activedescendant'), 'search-option-0');
    await page.keyboard.press('Escape');
    assert.equal(await page.getAttribute('#search', 'aria-expanded'), 'false');
    await page.fill('#search', 'tabs');
    await page.waitForSelector('#search-results [role="option"]');
    await page.keyboard.press('Enter');
    await page.waitForURL(`**${BASE}components/tabs.html`);
  }));

  test('a copy button copies the block and says so', () => open('getting-started.html', {}, async (page) => {
    // Only Chromium lets a test read the clipboard, so record what the page writes to it.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value) => { window.copied = value; } } });
    });
    const first = page.locator('.code').first();
    await first.locator('button').click();
    assert.equal(await page.textContent('#copy-status'), 'Copied');
    assert.equal(await page.evaluate(() => window.copied), await first.locator('code').textContent());
  }));

  test('the chosen theme reaches the demos', () => open('components/button.html', { colorScheme: 'light' }, async (page) => {
    await page.click('#theme');
    const frame = page.frameLocator('iframe.demo').first();
    await frame.locator('html[data-rl-theme="dark"]').waitFor({ state: 'attached' });
    assert.equal(await page.getAttribute('html', 'data-rl-theme'), 'dark');
  }));

  test('the side navigation is a column when wide and a panel when narrow, also without script', async () => {
    await open('docs/index.html', { javaScriptEnabled: false }, async (page) => {
      assert.ok(await page.isVisible('#site-nav'));
      assert.ok(!(await page.isVisible('.menu-button')));
    });
    await open('docs/index.html', { viewport: { width: 320, height: 640 }, javaScriptEnabled: false }, async (page) => {
      assert.ok(!(await page.isVisible('#site-nav')));
      await page.click('.menu-button');
      assert.ok(await page.isVisible('#site-nav'));
      await page.keyboard.press('Escape');
      assert.ok(!(await page.isVisible('#site-nav')));
    });
  });

  test('the table of contents marks the section in view', () => open('components/button.html', {}, async (page) => {
    await page.evaluate(() => document.getElementById('tokens').scrollIntoView());
    await page.waitForFunction(() => document.querySelector('.toc [aria-current]')?.hash === '#tokens');
  }));

  test('an unknown address gets the 404 page', async () => {
    const page = await browser.newPage();
    const response = await page.goto(url('no/such/page.html'));
    assert.equal(response.status(), 404);
    assert.equal(await page.textContent('main h1'), 'Page not found');
    await page.close();
  });
});

describe('example screens', () => {
  test('delivery request reports missing fields, then confirms', () => open('examples/delivery-request.html', {}, async (page) => {
    await page.click('button[type=submit]');
    assert.equal(await page.getAttribute('#site', 'aria-invalid'), 'true');
    for (const [id, value] of [['site', 'Mill yard'], ['street', '4 Canal Road'], ['town', 'Marsh Cross'], ['contact', 'A. Reyes'], ['phone', '555 0100'], ['email', 'site@example.com'], ['date', '2027-01-12']]) await page.fill(`#${id}`, value);
    await page.check('input[name=terms]');
    await page.click('button[type=submit]');
    assert.ok(await page.isVisible('#sent'));
  }));

  test('orders are filtered from the drawer', () => open('examples/orders.html', {}, async (page) => {
    await page.click('[commandfor=filters]');
    await page.uncheck('input[value=Delivered]');
    await page.click('button[value=apply]');
    // The dialog reports its close in a later task.
    await page.waitForFunction(() => document.querySelector('#count').textContent === '3 orders');
    assert.equal(await page.locator('tbody tr:visible').count(), 3);
  }));

  test('checkout moves through its steps and asks before ordering', () => open('examples/checkout.html', {}, async (page) => {
    await page.click('#timber button');
    await page.locator('#delivery').waitFor();
    await page.click('#delivery button');
    // The step follows the address, which changes in a later task.
    await page.waitForFunction(() => document.querySelector('[aria-current=step]').textContent === '3. Confirm');
    await page.click('[commandfor=pay]');
    assert.ok(await page.isVisible('#pay'));
  }));
});
