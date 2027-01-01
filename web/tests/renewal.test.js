// The pages that lead to the rest: the home in every look, the indexes, the filters, the search and the live previews.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../src/build.js';
import { GROUPS, MINIS } from '../src/minis.js';
import { NEWS } from '../src/news.js';
import { SITE } from '../src/gallery-data.js';
import { recipeList } from '../../scripts/recipes.js';
import { BASE } from '../config.js';
import { read } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-renewal-'));
build(dist);
const looks = Object.keys(JSON.parse(read('packages/ristrel/tokens/themes.json')));
const schemes = ['light', 'dark'];
let server;
let browser;

before(async () => {
  server = await serve(0, dist);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});
async function open(file, options, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  try {
    await page.goto(`http://localhost:${server.address().port}${BASE}${file}`);
    await run(page);
    assert.deepEqual(problems, []);
  } finally { await context.close(); }
}

test('each tile changes the look of the page, and Default takes it off', () => open('', {}, async (page) => {
  const tiles = page.locator('.live-chips [data-look]');
  assert.deepEqual(await tiles.evaluateAll((all) => all.map((tile) => tile.dataset.look)), ['', ...looks]);
  const seen = new Set();
  for (const slug of [...looks, '']) {
    const tile = page.locator(`.live-chips [data-look="${slug}"]`);
    await tile.click();
    assert.equal(await page.getAttribute('html', 'data-rl-look'), slug || null);
    assert.equal(await tile.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.live-chips [aria-pressed="true"]').count(), 1);
    assert.equal(await page.textContent('#look-code'), slug ? `<html data-rl-look="${slug}">` : '<html>');
    assert.match(await page.textContent('#said'), /look shown$/);
    seen.add(await page.evaluate(() => { const [body, button] = [document.body, document.querySelector('main [data-rl-emphasis="solid"]')].map((el) => getComputedStyle(el)); return `${body.backgroundColor} ${button.backgroundColor} ${button.borderTopLeftRadius}`; }));
  }
  assert.equal(seen.size, looks.length + 1, 'no two looks are the same');
}));

test('a tile stays under the pointer when the page changes its height', () => open('', { viewport: { width: 1280, height: 500 } }, async (page) => {
  const tile = page.locator('.live-chips [data-look="kinetic"]');
  await tile.scrollIntoViewIfNeeded();
  const before = (await tile.boundingBox()).y;
  await tile.click();
  assert.ok(Math.abs((await tile.boundingBox()).y - before) < 2);
}));

for (const scheme of schemes) {
  test(`the home has no fault of axe and nothing out of its width in any look, ${scheme}`, async () => {
    for (const width of [320, 1280]) await open('', { colorScheme: scheme, viewport: { width, height: 900 } }, async (page) => {
      await page.addScriptTag({ path: axe });
      for (const slug of looks) {
        await page.locator(`.live-chips [data-look="${slug}"]`).click();
        const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).slice(0, 3).join(', ')}`));
        assert.deepEqual(found, [], `${slug} ${width}`);
        const { side, title, room } = await page.evaluate(() => {
          const h1 = document.querySelector('h1');
          const range = document.createRange();
          range.selectNodeContents(h1);
          return { side: document.documentElement.scrollWidth - document.documentElement.clientWidth, title: range.getBoundingClientRect().right, room: document.documentElement.clientWidth };
        });
        assert.equal(side, 0, `${slug} ${width} scrolls sideways`);
        assert.ok(title <= room, `${slug} ${width}: the headline ends at ${title}`);
      }
    });
  });
}

test('without JavaScript the home has no tile that does nothing, and the rest is there', async () => {
  await open('', { javaScriptEnabled: false }, async (page) => {
    assert.equal(await page.locator('.live-chips').isVisible(), false);
    for (const id of ['recipes', 'proof', 'film', 'parts', 'new', 'quick', 'figures']) assert.equal(await page.locator(`#${id}`).isVisible(), true, id);
  });
});

test('every component is in one group of the index and has its drawing', () => {
  const pages = readdirSync(join(dist, 'components')).filter((file) => file !== 'index.html').map((file) => file.replace('.html', '')).sort();
  const grouped = GROUPS.flatMap(([, , , names]) => names);
  assert.deepEqual([...grouped].sort(), pages);
  for (const name of pages) assert.ok(MINIS[name], `${name} has no drawing`);
});

test('the drawings fit in their room', async () => {
  for (const width of [320, 390, 768, 1000, 1280]) await open('components/', { viewport: { width, height: 900 } }, async (page) => {
    const out = await page.$$eval('.mini', (all) => all.map((mini) => {
      const room = mini.getBoundingClientRect();
      const inside = [...mini.querySelectorAll('*')].map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
      const over = Math.max(room.top - Math.min(...inside.map((r) => r.top)), Math.max(...inside.map((r) => r.bottom)) - room.bottom, Math.max(...inside.map((r) => r.right)) - room.right);
      return [mini.parentElement.querySelector('h3').textContent, Math.round(over)];
    }).filter(([, over]) => over > 0));
    assert.deepEqual(out, [], `${width}`);
  });
});

test('the drawing at the top of the page of each component fits in its surface', () => open('components/', {}, async (page) => {
  const out = [];
  for (const name of Object.keys(MINIS)) {
    await page.goto(new URL(`${name}.html`, `${page.url().replace(/components\/.*/, 'components/')}`).href);
    for (const width of [800, 1000, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const over = await page.$eval('article > header [inert]', (box) => {
        const room = box.getBoundingClientRect();
        return room.width ? Math.round(Math.max(...[...box.querySelectorAll('*')].map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height).map((r) => r.right)) - room.right) : 0;
      });
      if (over > 0) out.push(`${name} ${width}: ${over}`);
    }
  }
  assert.deepEqual(out, []);
}));

test('the head of each group says how many cards are under it', () => open('components/', {}, async (page) => {
  const heads = await page.$$eval('main section:has(h2)', (all) => all.map((s) => [s.querySelector('.rl-display').textContent, String(s.querySelectorAll('.rl-example').length)]));
  assert.equal(heads.length, GROUPS.length);
  for (const [said, there] of heads) assert.equal(said, there);
}));

test('each name of What is new is in the section of its version in the changelog, and its examples exist', () => {
  const log = read('packages/ristrel/CHANGELOG.md').replace(/\r/g, '');
  for (const { version, names, examples, link } of NEWS) {
    const section = log.split(/^## /m).find((part) => part.startsWith(`${version}.0`) || part.startsWith(`[${version}.0`));
    assert.ok(section, version);
    for (const name of names) assert.ok(section.includes(name), `${name} is not in ${version}`);
    for (const name of examples) assert.ok(SITE[name], name);
    assert.ok(readFileSync(join(dist, link.replace(/#.*/, '').replace(/\/$/, '/index.html'))), link);
  }
});

for (const [file, kind, group] of [['examples/', 'Tables', 'section[data-group]'], ['changelog.html', 'Fixed', '[data-group]']]) {
  test(`a filter of ${file} leaves no group that is empty`, () => open(file, {}, async (page) => {
    const count = () => page.locator(`${group}:visible`).count();
    const whole = await count();
    await page.click(`[data-filter="${kind}"]`);
    const left = await page.$$eval(group, (all) => all.filter((s) => s.checkVisibility()).map((s) => [...s.querySelectorAll('[data-kind]')].filter((c) => c.checkVisibility()).map((c) => c.dataset.kind)));
    assert.ok(left.length > 0 && left.length < whole, `${left.length} of ${whole}`);
    for (const kinds of left) assert.ok(kinds.length && kinds.every((k) => k === kind));
    await page.click('[data-filter="All"]');
    assert.equal(await count(), whole);
  }));
}

test('the search opens with the pages to begin with, and finds a recipe by its name and by what it is for', () => open('', {}, async (page) => {
  await page.keyboard.press('Control+k');
  await page.waitForSelector('#results [role=option]');
  assert.deepEqual(await page.$$eval('#results [role=option]', (all) => all.map((o) => o.textContent)), ['Installation', 'Your first page', 'What is new', 'For AI agents', 'Theming', 'Layout guide']);
  assert.equal(await page.textContent('#count'), '');
  for (const term of ['halftone', 'studio or agency']) {
    await page.fill('#query', term);
    await page.waitForFunction(() => document.querySelector('#results [role=option]')?.textContent.startsWith('Recipes'));
  }
  const index = JSON.parse(readFileSync(join(dist, 'assets/search.json'), 'utf8'));
  for (const { name } of recipeList()) assert.ok(index.some((e) => e.url === `${BASE}recipes/${name}`), name);
  await page.keyboard.press('Enter');
  await page.waitForURL(/recipes\/agency\.html$/);
}));

test('a live preview is as tall as what it holds, and one that opens something makes room when it is used', () => open('docs/whats-new.html', {}, async (page) => {
  const frame = page.locator('iframe.demo[src$="command-palette.html"]');
  await frame.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('iframe.demo[src$="command-palette.html"]').style.blockSize);
  const before = (await frame.boundingBox()).height;
  const inside = page.frameLocator('iframe.demo[src$="command-palette.html"]');
  await inside.locator('button').first().click();
  await page.waitForFunction((was) => document.querySelector('iframe.demo[src$="command-palette.html"]').offsetHeight > was + 40, before);
  for (const name of ['masks', 'bento', 'kanban']) {
    const at = `iframe.demo[src$="${name}.html"]`;
    await page.locator(at).scrollIntoViewIfNeeded();
    await page.waitForFunction((selector) => { const f = document.querySelector(selector); return f.contentDocument?.readyState === 'complete' && f.style.blockSize && f.contentDocument.documentElement.scrollHeight <= f.offsetHeight; }, at, { timeout: 5000 });
  }
}));

test('a preview that was loaded before the script of the page is measured too', () => open('components/button.html', {}, async (page) => {
  // The script is asked again in a page whose frames are all there.
  await page.locator('iframe.demo').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('iframe.demo').style.blockSize);
  await page.evaluate(async () => {
    document.querySelector('iframe.demo').style.blockSize = '';
    const { src } = document.querySelector('script[type="module"][src*="site"]');
    await import(`${src}?again`);
  });
  assert.ok(await page.$eval('iframe.demo', (el) => el.style.blockSize));
}));

