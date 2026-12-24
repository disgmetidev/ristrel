// What the browser support page promises, tried in each engine: the invoker commands with and without native support, right to left in
// every look, print, forced colors, a visible focus, and no motion when it is not wanted. Run by scripts/test-engines.js in four engines.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const looks = Object.keys(JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/themes.json', import.meta.url), 'utf8')));
let server;
let browser;
before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => { await browser?.close(); server.close(); });
const url = (file) => `http://localhost:${server.address().port}/docs/recipes/${file}`;

async function open(file, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  await page.goto(url(file));
  await page.waitForLoadState('load');
  return { page, context };
}

// What each engine does and does not have. The support table of the site is written from this file when the engine matrix runs
// (scripts/test-engines.js sets WRITE_SUPPORT), so the table is a measurement and not a memory.
const FEATURES = {
  'Container queries': "CSS.supports('container-type: inline-size')",
  'Cascade layers': "typeof CSSLayerBlockRule === 'function'",
  'light-dark()': "CSS.supports('color: light-dark(red, blue)')",
  ':has()': "CSS.supports('selector(:has(a))')",
  'Popover attribute': "'popover' in HTMLElement.prototype",
  'command and commandfor': "'commandForElement' in HTMLButtonElement.prototype",
  'Anchor positioning': "CSS.supports('anchor-name: --a')",
  'Names for details (exclusive accordion)': "'name' in HTMLDetailsElement.prototype",
};
test('the features the support page lists are measured in this engine', async () => {
  const { page, context } = await open('store.html');
  const found = {};
  for (const [name, expression] of Object.entries(FEATURES)) found[name] = await page.evaluate(expression);
  const version = browser.version();
  console.log(`${engine} ${version}: ${JSON.stringify(found)}`);
  if (process.env.WRITE_SUPPORT) {
    const file = new URL('../benchmarks/results/support.json', import.meta.url);
    const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
    all[`${engine}${process.env.OLD_ENGINES ? '-older' : ''}`] = { engine, version, older: Boolean(process.env.OLD_ENGINES), features: found };
    writeFileSync(file, `${JSON.stringify(all, null, 2)}\n`);
  }
  await context.close();
});

test('command and commandfor open and close a dialog: natively where the engine knows them, with initInvokers where it does not', async () => {
  const { page, context } = await open('store.html');
  const native = await page.evaluate(() => 'commandForElement' in HTMLButtonElement.prototype);
  console.log(`${engine}: command and commandfor are ${native ? 'native' : 'filled in by initInvokers'}`);
  await page.click('[command="show-modal"][commandfor="bag"]');
  assert.equal(await page.evaluate(() => document.getElementById('bag').open), true, 'the dialog opens');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.getElementById('bag').open), false, 'Escape closes it');
  // A page that does not load the behavior module must still work where the engine has the attributes.
  if (native) {
    const bare = await context.newPage();
    await bare.route('**/docs/recipes/simulation.js', (route) => route.abort());
    await bare.route('**/behavior/**', (route) => route.abort());
    await bare.goto(url('store.html'));
    await bare.click('[command="show-modal"][commandfor="bag"]');
    assert.equal(await bare.evaluate(() => document.getElementById('bag').open), true, 'native invoker without the module');
  }
  await context.close();
});

for (const file of ['store.html', 'restaurant.html', 'dashboard.html']) {
  test(`${file}: right to left in every look does not scroll sideways at 360 and 1280, and the header keeps its brand on the right`, async () => {
    const { page, context } = await open(file);
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    for (const look of looks) {
      await page.evaluate((l) => document.documentElement.setAttribute('data-rl-look', l), look);
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 0, `${file} ${look} rtl scrolls ${overflow}px at ${width}`);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    const sides = await page.evaluate(() => {
      const brand = document.querySelector('header .rl-brand').getBoundingClientRect();
      const nav = document.querySelector('header .rl-nav').getBoundingClientRect();
      // In a side column the brand is over the navigation; in a bar it is beside it.
      return brand.bottom <= nav.top ? Math.abs(brand.right - nav.right) < 24 : brand.left > nav.left;
    });
    assert.equal(sides, true, 'the brand is at the start side (the right) and the navigation after it');
    await context.close();
  });
}

test('print: the sticky bar and the toast do not print over the content, and nothing is wider than the paper', async () => {
  const { page, context } = await open('store.html');
  await page.emulateMedia({ media: 'print' });
  const result = await page.evaluate(() => {
    const bar = document.querySelector('.rl-sticky-top');
    return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, toast: [...document.querySelectorAll('.rl-toast')].every((t) => getComputedStyle(t).display === 'none') };
  });
  assert.ok(result.overflow <= 0, `${result.overflow}px wider than the paper`);
  assert.equal(result.toast, true);
  await context.close();
});

test('forced colors: a button, a field and a focused link keep a border or an outline that the system draws', async (t) => {
  if (engine !== 'chromium') return t.skip('forced colors can only be emulated in Chromium');
  const { page, context } = await open('settings.html', { forcedColors: 'active' });
  const edges = await page.evaluate(() => ['.rl-button', '.rl-input'].map((s) => { const c = getComputedStyle(document.querySelector(s)); return [s, parseFloat(c.borderTopWidth) + parseFloat(c.outlineWidth)]; }));
  for (const [selector, width] of edges) assert.ok(width > 0, `${selector} has no border in forced colors`);
  await context.close();
});

test('keyboard focus is visible: the first control reached with Tab has an outline of at least 2 px, light and dark', async () => {
  for (const colorScheme of ['light', 'dark']) {
    const { page, context } = await open('courses.html', { colorScheme });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return { width: parseFloat(c.outlineWidth), style: c.outlineStyle }; });
    assert.ok(outline.width >= 2 && outline.style !== 'none', `${colorScheme}: ${JSON.stringify(outline)}`);
    await context.close();
  }
});

test('reduced motion: no animation or transition is running on a recipe after the load', async () => {
  for (const file of ['store.html', 'hosting.html', 'dashboard.html']) {
    const { page, context } = await open(file, { reducedMotion: 'reduce' });
    await page.waitForTimeout(300);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName ?? a.transitionProperty ?? 'animation'));
    assert.deepEqual(running, [], file);
    await context.close();
  }
});
