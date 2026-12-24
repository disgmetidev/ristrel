// Every example of the package and every screen of the docs, in each look, both schemes and three widths:
// axe finds nothing, nothing overflows sideways, nothing shifts while loading and ristrel check is silent.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const root = new URL('../', import.meta.url);
const axe = readFileSync(new URL('node_modules/axe-core/axe.min.js', root), 'utf8');
const looks = [null, ...Object.keys(JSON.parse(readFileSync(new URL('packages/ristrel/tokens/themes.json', root), 'utf8'))), 'classic'];
export const folders = ['packages/ristrel/examples', 'docs/screens'];
const files = folders.flatMap((folder) => readdirSync(new URL(`${folder}/`, root)).filter((name) => name.endsWith('.html')).map((name) => `${folder}/${name}`));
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

test('there are examples and screens to hold to account', () => assert.ok(files.length >= 21, `${files.length} files`));

for (const file of files) {
  describe(file, () => {
    test('ristrel check has nothing to say but notes', () => {
      const out = execFileSync(process.execPath, ['packages/ristrel/cli/ristrel.js', 'check', file], { cwd: root, encoding: 'utf8' });
      assert.match(out, /^0 errors, 0 warnings/m, out);
    });
    test('has no CSS of its own', () => {
      const html = readFileSync(new URL(file, root), 'utf8');
      assert.doesNotMatch(html, /<style|\sstyle=/);
    });
    for (const width of [1440, 768, 360]) {
      test(`${width}px: axe, overflow and layout shift`, async () => {
        const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
        await page.addInitScript(() => {
          window.shift = 0;
          if (PerformanceObserver.supportedEntryTypes?.includes('layout-shift')) new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shift += entry.value; }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto(`http://localhost:${server.address().port}/${file}`, { waitUntil: 'networkidle' });
        assert.ok(await page.evaluate(() => window.shift) <= 0.01, 'layout shift');
        await page.addScriptTag({ content: axe });
        const problems = [];
        for (const scheme of ['light', 'dark']) {
          await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
          for (const look of looks) {
            const found = await page.evaluate(async (name) => {
              if (name) document.documentElement.setAttribute('data-rl-look', name);
              else document.documentElement.removeAttribute('data-rl-look');
              const { violations } = await window.axe.run(document);
              return { violations: violations.map((v) => `${v.id} ${v.nodes[0].target}`), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
            }, look);
            for (const violation of found.violations) problems.push(`${look ?? 'base'} ${scheme}: ${violation}`);
            if (found.overflow > 0) problems.push(`${look ?? 'base'} ${scheme}: overflows by ${found.overflow}px`);
          }
        }
        await context.close();
        assert.deepEqual(problems, []);
        assert.deepEqual(errors, []);
      });
    }
  });
}

// A container query reads the nearest container above the element, never the element itself: a form in a narrow box
// of a wide page must not take the two columns of a wide one.
test('a form in a narrow card of a wide page stays in one column', async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.goto(`http://localhost:${server.address().port}/packages/ristrel/examples/sign-in.html`);
  await page.setContent(`<!doctype html><link rel="stylesheet" href="http://localhost:${server.address().port}/packages/ristrel/dist/ristrel-all.min.css"><div class="rl-page"><div style="width: 320px"><form class="rl-form"><div class="rl-field"><label class="rl-label" for="a">Work email</label><input class="rl-input" id="a"></div><div class="rl-field"><label class="rl-label" for="b">Password</label><input class="rl-input" id="b"></div></form></div></div>`, { waitUntil: 'load' });
  const [a, b] = await page.$$eval('.rl-input', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width }; }));
  await page.close();
  assert.ok(b.y > a.y && a.x === b.x, `fields side by side: ${JSON.stringify([a, b])}`);
  assert.ok(a.width > 310, `the field does not fill the box: ${a.width}`);
});

// The side scrim is only dark over the first 55%: the text of the layer has to end before that.
test('the text over a side scrim stays in its dark part', async () => {
  for (const width of [1024, 1280, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(`http://localhost:${server.address().port}/docs/recipes/store.html`, { waitUntil: 'load' });
    const worst = await page.$eval('[data-rl-scrim="side"]', (box) => {
      const b = box.getBoundingClientRect();
      const ends = [...box.querySelectorAll('.rl-overlay > *')].map((el) => { const range = document.createRange(); range.selectNodeContents(el); return Math.max(...[...range.getClientRects()].map((r) => r.right)); });
      return (Math.max(...ends) - b.left) / b.width;
    });
    await page.close();
    assert.ok(worst <= 0.55, `${width}px: text reaches ${(worst * 100).toFixed(0)}% of the picture`);
  }
});

// The scroll shadow of a table hides itself with a patch of the color under it; another color shows as a stripe.
test('the scroll cover of a table is the color it sits on', async () => {
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  const origin = `http://localhost:${server.address().port}`;
  await page.goto(`${origin}/packages/ristrel/examples/status-table.html`);
  const region = '<div role="region" tabindex="0" aria-label="t"><table class="rl-table"><tbody><tr><td>a</td></tr></tbody></table></div>';
  await page.setContent(`<link rel="stylesheet" href="${origin}/packages/ristrel/dist/ristrel-all.min.css"><div class="rl-surface">${region}</div><article class="rl-example"><div>${region}</div><div>x</div></article><section class="rl-band" data-rl-fill="plane">${region}</section><div class="rl-card">${region}</div>`, { waitUntil: 'load' });
  const found = await page.$$eval('[role="region"]', (all) => all.map((el) => {
    let under = el.parentElement;
    while (under && getComputedStyle(under).backgroundColor === 'rgba(0, 0, 0, 0)') under = under.parentElement;
    return [getComputedStyle(el).backgroundImage.match(/rgb\([^)]*\)/)[0], getComputedStyle(under).backgroundColor, under.className || under.tagName];
  }));
  await page.close();
  for (const [cover, under, where] of found) assert.equal(cover, under, `in ${where}`);
});

// Found by the blind test of 0.7.0: three things two agents built right and that did not look right.
const inPage = async (width, body) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const origin = `http://localhost:${server.address().port}`;
  await page.goto(`${origin}/packages/ristrel/examples/menu.html`);
  await page.setContent(`<!DOCTYPE html><link rel="stylesheet" href="${origin}/packages/ristrel/dist/ristrel-all.min.css">${body}`, { waitUntil: 'load' });
  return page;
};
const split = (order) => `<main><div class="rl-split"${order}><div class="rl-stack"><h1 style="justify-self: stretch">A free library for all of the town.</h1></div><div class="rl-placeholder" role="img" aria-label="p"></div></div><section class="rl-band"><h2>Events</h2></section></main>`;

for (const [order, side] of [['', 'left'], [' data-rl-order="reverse"', 'right']]) {
  test(`the text of a full-width split lines up with the column of the page, on the ${side}`, async () => {
    const page = await inPage(1440, split(order));
    const [text, column] = await page.evaluate(() => ['h1', 'h2'].map((tag) => document.querySelector(tag).getBoundingClientRect().toJSON()));
    await page.close();
    assert.ok(Math.abs(text[side] - column[side]) <= 2, `${text[side]} against ${column[side]}`);
  });
}

test('a split on a phone keeps the same space on both sides of its text', async () => {
  const page = await inPage(390, split(''));
  const gaps = await page.$eval('h1', (h) => { const r = h.getBoundingClientRect(); return [r.left, document.documentElement.clientWidth - r.right]; });
  await page.close();
  assert.ok(Math.abs(gaps[0] - gaps[1]) <= 1 && gaps[0] <= 48, `${gaps}`);
});

const links = ['Latest release', 'Last month', 'Downloads', 'Earlier releases', 'Mirrors', 'Known problems'].map((text) => `<li><a href="#a">${text}</a></li>`).join('');
for (const layout of ['rl-docs-layout', 'rl-shell']) {
  test(`the navigation of ${layout} wraps into rows on a phone and is a column when there is room`, async () => {
    const body = `<div class="${layout}"><nav class="rl-nav" aria-label="s"><ul class="rl-stack">${links}</ul></nav><main><p>Text</p></main></div>`;
    const measure = async (width) => {
      const page = await inPage(width, body);
      const out = await page.evaluate(() => ({ height: document.querySelector('nav').getBoundingClientRect().height, rows: new Set([...document.querySelectorAll('nav a')].map((a) => Math.round(a.getBoundingClientRect().top))).size }));
      await page.close();
      return out;
    };
    const phone = await measure(390);
    assert.ok(phone.rows <= 3 && phone.height <= 180, `${phone.rows} rows, ${phone.height}px`);
    assert.equal((await measure(1280)).rows, 6);
  });
}

test('sections of a documentation layout do not sit on the block before them', async () => {
  const section = (n) => `<section class="rl-stack"><h2>Part ${n}</h2><p>Text ${n}</p></section>`;
  const page = await inPage(1280, `<div class="rl-docs-layout"><nav></nav><main class="rl-stack">${section(1)}${section(2)}</main></div>`);
  const gap = await page.$$eval('section', ([a, b]) => b.getBoundingClientRect().top - a.getBoundingClientRect().bottom);
  await page.close();
  assert.ok(gap >= 32, `${gap}px`);
});
