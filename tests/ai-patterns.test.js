// The sections of llms-full.txt that show markup to copy: the patterns, the common mistakes and the icons. Each fragment is read from
// docs/patterns, passes `ristrel check` when the file is written, and is opened here in a browser with the stylesheet and the modules of this build.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.js';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';
import { checkFragment, MISTAKES, patterns, PATTERNS } from '../scripts/llms.js';
import { exportName, load } from '../packages/ristrel-icons/src/set.js';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const { version } = JSON.parse(text('packages/ristrel/package.json'));
const icons = JSON.parse(text('packages/ristrel-icons/package.json')).version;
const full = text('packages/ristrel/llms-full.txt');
const short = text('packages/ristrel/llms.txt');
const section = (title) => full.split(/^## /m).find((part) => part.startsWith(`${title}\n`)) ?? '';

test('every file of docs/patterns is in the list, and its markup is in llms-full.txt with the versions of the packages', () => {
  assert.deepEqual(PATTERNS.map((p) => `${p.file}.html`).sort(), readdirSync(new URL('docs/patterns/', root)).sort());
  for (const { file, html, note } of patterns()) {
    assert.doesNotMatch(html, /\{\{/, file);
    assert.ok(full.includes(html), file);
    assert.ok(note.length > 40, file);
  }
  assert.ok(section('Patterns that work').includes(`@disgmetidev/ristrel@${version}/behavior/toastqueue.js`));
});

test('the file is not written when a fragment has an error or a warning', () => {
  assert.doesNotThrow(() => checkFragment('good', '<h1 class="rl-mega" data-rl-fit="12">Dress for<br>the forecast</h1>'));
  assert.throws(() => checkFragment('an error', '<div class="rl-gird"></div>'), /an error.*rl-gird/s);
  assert.throws(() => checkFragment('a warning', '<h1 class="rl-mega" data-rl-fit="6">Dress for the forecast</h1>'), /a warning.*characters/s);
});

test('there are eight common mistakes, each with the wrong form and the right one, and the check tells them apart where it can', () => {
  assert.equal(MISTAKES.length, 8);
  const part = section('Common mistakes');
  const v = loadVocabulary();
  const found = (body) => checkHtml(`<!DOCTYPE html><html lang="en" data-rl-look="mono"><head><meta name="viewport" content="width=device-width"><title>t</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@${version}/dist/ristrel-all.min.css"></head><body>${body}</body></html>`, v).problems.filter((p) => p.level !== 'note').map((p) => p.code);
  for (const { wrong, right, why, code } of MISTAKES) {
    const line = part.split('\n').find((l) => l.includes(wrong));
    assert.ok(line?.includes(right) && line.includes(why), wrong);
    if (code) assert.ok(found(wrong).includes(code), `${wrong} gives ${code}`);
    if (right.startsWith('<')) assert.deepEqual(found(right.replaceAll('...', '')), [], right);
  }
  assert.equal(MISTAKES.filter((m) => m.code).length, 3);
});

test('the icons: the version is the real one, every name exists and is exported, and llms.txt has the short form', async () => {
  const part = section('Icons');
  assert.ok(part.includes(`https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel-icons@${icons}/dist/index.js`));
  const module = await import('../packages/ristrel-icons/dist/index.js');
  const set = load();
  for (const { name, solid } of set) {
    assert.ok(part.includes(`\`${name}\``), name);
    assert.ok(module[exportName(name)], name);
    if (solid) assert.ok(module[exportName(`${name}-solid`)], `${name}-solid`);
  }
  const listed = [...part.split('### Names')[1].matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]);
  assert.deepEqual(listed.filter((name) => !module[exportName(name)]), []);
  assert.match(part, /`<use>`/);
  assert.ok(short.includes(`@disgmetidev/ristrel-icons@${icons}/dist/index.js`));
  assert.match(short, /sprite/);
});

test('toastQueue() needs neither init nor initApps, and the text says so', () => {
  const note = PATTERNS.find((p) => p.file === 'messages').note;
  assert.match(note, /neither `init` nor `initApps`/);
  assert.doesNotMatch(full.split('\n').find((line) => line.startsWith('- `rl-toast-queue`')), /needs initApps/);
});

describe('the patterns in a browser', () => {
  const engine = process.env.BROWSER ?? 'chromium';
  let playwright, server, browser;
  before(async () => {
    playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
    server = await serve(0);
    browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
  });
  after(async () => { await browser?.close(); server.close(); });
  const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

  // The page of the fragment, with the photos drawn here and the addresses of the CDN answered with the files of this build.
  async function open(file, { width = 1280, colorScheme = 'light', ...options } = {}) {
    const origin = `http://localhost:${server.address().port}/`;
    const { html } = patterns().find((p) => p.file === file);
    const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme, reducedMotion: 'reduce', ...options });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('https://cdn.jsdelivr.net/npm/@disgmetidev/**', (route) => {
      const path = route.request().url().replace(/^.*@disgmetidev\/(ristrel(?:-icons)?)@[\d.]+\//, 'packages/$1/');
      return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: text(path) });
    });
    await page.route('**/photos/*.jpg', (route) => {
      const [, w, h] = html.match(new RegExp(`${route.request().url().split('/').slice(-2).join('/')}" width="(\\d+)" height="(\\d+)"`));
      return route.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/></svg>` });
    });
    const title = html.includes('<h1') ? '' : '<h1 class="rl-visually-hidden">Pattern</h1>';
    const body = html.startsWith('<header') ? `${html}<main id="main" class="rl-page">${title}</main>` : `<main>${title}${html}</main>`;
    await page.route(`${origin}__page.html`, (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" data-rl-look="mono"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pattern</title><link rel="stylesheet" href="${origin}packages/ristrel/dist/ristrel-all.min.css"></head><body>${body}</body></html>` }));
    await page.goto(`${origin}__page.html`, { waitUntil: 'networkidle' });
    return { page, errors, close: () => context.close() };
  }

  for (const { file } of PATTERNS) {
    test(`${file}: no error, no sideways scroll and no axe violation at 390, 768 and 1280, light and dark`, async () => {
      for (const colorScheme of ['light', 'dark']) for (const width of [390, 768, 1280]) {
        const { page, errors, close } = await open(file, { width, colorScheme });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} scrolls sideways`);
        await page.addScriptTag({ path: axePath });
        assert.deepEqual(await page.evaluate(async () => (await axe.run(document)).violations.map((v) => `${v.id} ${v.nodes[0].target}`)), [], `${width} ${colorScheme}`);
        assert.deepEqual(errors, []);
        await close();
      }
    });
  }

  test('header: the links are on one line in a wide window and in the menu in a narrow one', async () => {
    let { page, close } = await open('header', { width: 768 });
    assert.equal(await page.$eval('.rl-header', (el) => new Set([...el.children].map((child) => Math.round(child.getBoundingClientRect().top + child.getBoundingClientRect().height / 2))).size), 1);
    await close();
    ({ page, close } = await open('header'));
    const tops = await page.$$eval('.rl-nav a', (all) => all.map((a) => Math.round(a.getBoundingClientRect().top)));
    assert.equal(new Set(tops).size, 1, tops.join());
    assert.equal(await page.locator('.rl-menu-button').isVisible(), false);
    await close();
    ({ page, close } = await open('header', { width: 390 }));
    assert.equal(await page.locator('.rl-nav a').first().isVisible(), false);
    await page.click('.rl-menu-button');
    assert.equal(await page.locator('.rl-nav a').first().isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.rl-nav a').first().isVisible(), false);
    await close();
  });

  test('messages: the button adds a message with its action, and icons: the module draws both icons at the size it is given', async () => {
    let { page, close } = await open('messages');
    await page.click('#add');
    await page.waitForFunction(() => document.querySelector('.rl-toast-queue p')?.textContent === 'North hat is in your bag');
    await page.click('.rl-toast-queue button:text-is("Undo")');
    await page.waitForFunction(() => document.querySelector('.rl-toast-queue p')?.textContent === 'Taken out again');
    await close();
    ({ page, close } = await open('icons'));
    assert.deepEqual(await page.$$eval('[data-icon] svg', (all) => all.map((el) => el.getBoundingClientRect().width)), [20, 20]);
    await close();
  });

  test('bag: the button opens it with no script of the page, and it closes with its cross', { skip: process.env.OLD_ENGINES && 'command needs init in these engines' }, async () => {
    const { page, close } = await open('bag');
    if (!(await page.evaluate(() => 'commandForElement' in HTMLButtonElement.prototype))) return close();
    await page.click('[command="show-modal"]');
    assert.equal(await page.locator('#bag').isVisible(), true);
    await page.click('#bag .rl-close');
    assert.equal(await page.locator('#bag').isVisible(), false);
    await close();
  });
});
