// What a visitor meets on the site: icons with a name, one color mode for the site and its recipes, previews that stay in their
// frame, and pages that speak to the people who use the library.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { build, PAGES } from '../src/build.js';
import { BASE } from '../config.js';
import { path } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';
import { CDN } from '../../scripts/recipes-local.mjs';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-polish-'));
build(dist);
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const pages = walk(dist).filter((f) => f.endsWith('.html')).map((f) => [relative(dist, f).replaceAll('\\', '/'), readFileSync(f, 'utf8')]);
const own = pages.filter(([file]) => !file.startsWith('demo/') && !(file.startsWith('recipes/') && file !== 'recipes/index.html'));
const at = (file) => readFileSync(join(dist, file), 'utf8');
const set = JSON.parse(readFileSync(path('packages/ristrel-icons/dist/icons.json'), 'utf8')).icons.flatMap((i) => (i.solid ? [i.name, `${i.name}-solid`] : [i.name]));

let server;
let browser;
let origin;
before(async () => {
  server = await serve(0, dist);
  origin = `http://localhost:${server.address().port}`;
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});
async function open(file, options, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...options });
  // The recipes ask the CDN for a version that may not be published yet: the files of this build answer.
  await context.route(`${CDN}**`, (route) => route.fulfill({ path: join(path('packages/ristrel/'), new URL(route.request().url()).pathname.split('@').pop().split('/').slice(1).join('/')), headers: { 'access-control-allow-origin': '*' } }));
  const page = await context.newPage();
  try {
    await page.goto(`${origin}${BASE}${file}`);
    await run(page, context);
  } finally {
    await context.close();
  }
}

describe('icons of the site', () => {
  test('search, color mode and menu are icons in a narrow header, each with a name and 44 px of size', () => open(PAGES.install, { viewport: { width: 375, height: 700 } }, async (page) => {
    for (const [selector, name] of [['#open-search', /^Search/], ['#theme', /dark theme/i], ['.rl-menu-button', /^Menu/]]) {
      const box = await page.locator(selector).boundingBox();
      assert.ok(box.width >= 43.5 && box.width <= 60 && box.height >= 43.5, `${selector}: ${JSON.stringify(box)}`);
      assert.match(await page.$eval(selector, (el) => el.getAttribute('aria-label') ?? el.textContent.trim()), name);
    }
    assert.equal(await page.getAttribute('#theme', 'role'), 'switch');
    assert.ok(await page.$eval('#open-search svg', (el) => el.getBoundingClientRect().width >= 16));
  }));

  test('the home page and the copy buttons use icons of the set, and every icon asked for exists', () => {
    assert.ok((at('index.html').match(/icons\.svg#/g) ?? []).length >= 20);
    for (const [file, html] of own) {
      for (const [, name] of html.matchAll(/assets\/icons\.svg#([a-z0-9-]+)/g)) assert.ok(set.includes(name), `${file}: ${name}`);
      for (const button of html.match(/<button[^>]*data-copy[^>]*>[\s\S]*?<\/button>/g) ?? []) assert.match(button, /icons\.svg#copy/, file);
    }
  });

  test('a copy button keeps its icon after it was used', () => open(PAGES.home, {}, async (page) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }));
    await page.click('[data-copy]');
    assert.equal((await page.textContent('[data-copy]')).trim(), 'Copied');
    assert.equal(await page.locator('[data-copy]').first().locator('svg').count(), 1);
  }));
});

describe('live previews', () => {
  const frames = own.flatMap(([file, html]) => [...html.matchAll(/<iframe[^>]*data-rl-preview[^>]*srcdoc="([^"]*)"/g)].map((m) => [file, m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')]));

  test('no preview holds a link or a form that would load the site inside its frame', () => {
    assert.ok(frames.length > 20, `${frames.length} previews`);
    for (const [file, page] of frames) {
      for (const [, href] of page.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) assert.match(href, /^about:srcdoc#/, `${file}: ${href}`);
      for (const [form] of page.matchAll(/<form\b[^>]*>/g)) assert.match(form, /method="dialog"/, `${file}: ${form}`);
    }
  });

  test('a click on a link and a submit leave the preview as it was', async () => {
    const withLink = frames.filter(([, page]) => /<a\b/.test(page)).map(([file]) => file);
    const withForm = frames.filter(([, page]) => /<form\b[\s\S]*type="submit"|<form\b[\s\S]*<button/.test(page)).map(([file]) => file);
    assert.ok(withLink.includes('docs/helpers-icon-link.html'));
    for (const file of [...new Set(['docs/helpers-icon-link.html', ...withLink.slice(0, 6), ...withForm.slice(0, 4)])]) {
      await open(file, {}, async (page) => {
        await page.locator('iframe[data-rl-preview]').first().scrollIntoViewIfNeeded();
        const frame = await (await page.waitForSelector('iframe[data-rl-preview]')).contentFrame();
        await frame.waitForSelector('body *');
        await frame.evaluate(() => { document.body.dataset.kept = 'yes'; for (const el of document.querySelectorAll('a')) el.click(); for (const form of document.forms) { form.noValidate = true; form.requestSubmit(); } });
        await page.waitForTimeout(400);
        assert.equal(await frame.evaluate(() => `${document.body.dataset.kept} ${document.querySelectorAll('header.rl-header #open-search').length}`), 'yes 0', file);
        assert.equal(new URL(page.url()).pathname, `${BASE}${file}`, file);
      });
    }
  });

  test('the code shown beside a preview keeps the address it was written with', () => assert.match(at('docs/helpers-icon-link.html').replace(/<iframe[\s\S]*?<\/iframe>/g, '').replace(/<[^>]+>/g, ''), /href=&quot;#&quot;/));
});

describe('one color mode for the site and the recipes', () => {
  for (const [scheme, other] of [['light', 'dark'], ['dark', 'light']]) {
    test(`chosen ${other} on a ${scheme} system, every recipe opens ${other}, and its button changes it back for the site`, () => open(PAGES.home, { colorScheme: scheme }, async (page) => {
      await page.click('#theme');
      for (const name of ['restaurant', 'hosting', 'dashboard', 'agency']) {
        await page.goto(`${origin}${BASE}recipes/${name}.html`);
        const luminance = await page.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data[1]; });
        assert.ok(other === 'dark' ? luminance < 90 : luminance > 190, `${name}: ${luminance}`);
      }
      const button = page.getByRole('switch', { name: 'Dark theme' });
      await page.waitForFunction((v) => document.querySelector('[data-rl-theme-toggle]').getAttribute('aria-checked') === v, String(other === 'dark'));
      await button.click();
      assert.equal(await page.getAttribute('html', 'data-rl-theme'), scheme);
      await page.goto(`${origin}${BASE}`);
      assert.equal(await page.getAttribute('html', 'data-rl-theme'), scheme);
    }));
  }

  test('the picture of a recipe is in the mode of the page it opens', () => open('recipes/', { colorScheme: 'dark' }, async (page) => {
    const shown = await page.$$eval('.rl-example', (all) => all.map((el) => [...el.querySelectorAll('img')].filter((i) => i.checkVisibility()).map((i) => i.getAttribute('src').split('/').pop())));
    assert.equal(shown.length, readdirSync(new URL('../../docs/recipes/', import.meta.url)).filter((f) => f.endsWith('.html') && f !== 'index.html').length);
    for (const files of shown) { assert.equal(files.length, 1); assert.match(files[0], /-dark\.webp$/); }
    await page.click('#theme');
    assert.ok(await page.$eval('.rl-example img[src$="agency.webp"]', (el) => el.checkVisibility()));
  }));

  test('the whole card of a recipe is its link', () => open('recipes/', {}, async (page) => {
    const box = await page.locator('.rl-example').first().boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + 60);
    await page.waitForURL(/recipes\/agency\.html/);
  }));
});

describe('what the pages say', () => {
  test('the changelog starts with its releases and says nothing about how it is made', () => {
    assert.doesNotMatch(at('changelog.html'), /newest first|gzip level 9|Edit the changelog/i);
  });
  test('no page sends its reader to a server on their own machine', () => {
    for (const [file, html] of own) assert.doesNotMatch(html, /localhost:\d+/, file);
    assert.doesNotMatch(at('docs/accessibility.html'), /Manual scripts/i);
  });
});

test('on a phone the changelog starts with a release, the install tabs keep to one row and no table row is mostly empty', async () => {
  await open('changelog.html', { viewport: { width: 375, height: 800 } }, async (page) => assert.ok((await page.locator('.rl-release').first().boundingBox()).y < 800));
  for (const width of [375, 1280]) {
    await open(PAGES.install, { viewport: { width, height: 800 } }, async (page) => {
      for (const list of await page.$$('[role="tablist"]')) assert.equal(await list.evaluate((el) => new Set([...el.querySelectorAll('.rl-button')].map((b) => Math.round(b.getBoundingClientRect().y))).size), 1);
      const tall = await page.$$eval('[aria-label="Files of the package"] tbody tr', (all) => all.map((tr) => tr.getBoundingClientRect().height));
      assert.ok(Math.max(...tall) < 160, `${width}: ${tall}`);
    });
  }
});

test('the header marks the area of the page it is on', async () => {
  for (const [file, label] of [['recipes/', 'Recipes'], ['examples/', 'Examples'], ['changelog.html', 'Changelog']]) {
    await open(file, {}, async (page) => assert.deepEqual(await page.$$eval('body > header nav [aria-current]', (all) => all.map((a) => a.textContent)), [label]));
  }
});

test('on a tablet a documentation page starts with its title, not with the list of pages', () => open(PAGES.install, { viewport: { width: 768, height: 1024 } }, async (page) => {
  assert.ok((await page.locator('h1').boundingBox()).y < 400);
  assert.ok(await page.isVisible('.rl-menu-button'));
}));
