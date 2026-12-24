// 0.9.0: controls drawn as icons, the theme button, motion set by attributes, the section in view of a header, and the layout of a tablet.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
let server;
let browser;
before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => { await browser?.close(); server.close(); });

const url = (path) => `http://localhost:${server.address().port}/${path}`;
async function open(html, options, use) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  const page = await context.newPage();
  try {
    await page.goto(url('docs/examples/button.html'));
    await page.setContent(`<!doctype html><html lang="en"><head><title>t</title><link rel="stylesheet" href="/packages/ristrel/dist/ristrel-all.min.css"></head><body>${html}</body></html>`, { waitUntil: 'load' });
    await page.evaluate(async () => { (await import('/packages/ristrel/behavior/index.js')).init(document); });
    await use(page);
  } finally { await context.close(); }
}
const header = `<header class="rl-header"><a class="rl-brand" href="#top">Harbor</a><nav class="rl-nav" id="n" popover data-rl-spy aria-label="Main"><ul class="rl-row"><li><a href="#top">Overview</a></li><li><a href="#routes">Routes</a></li><li><a href="#prices">Prices</a></li></ul></nav><div class="rl-row"><button class="rl-button rl-theme-button" type="button" role="switch" aria-checked="false" aria-label="Dark theme" data-rl-theme-toggle></button><button class="rl-button rl-menu-button" type="button" popovertarget="n">Menu</button></div></header>`;
const style = (page, selector, name, pseudo) => page.$eval(selector, (el, [n, p]) => getComputedStyle(el, p)[n], [name, pseudo]);

test('the menu button is a square icon that keeps the name Menu, and draws a cross while the menu is open', () => open(header, { viewport: { width: 375, height: 700 } }, async (page) => {
  const box = await page.locator('.rl-menu-button').boundingBox();
  assert.ok(Math.abs(box.width - box.height) <= 1 && box.width >= 44, `${box.width} by ${box.height}`);
  assert.equal(await page.getByRole('button', { name: 'Menu' }).count(), 1);
  assert.equal(await style(page, '.rl-menu-button', 'fontSize'), '0px');
  assert.equal(await style(page, '.rl-menu-button', 'content', '::after'), 'none');
  const closed = await style(page, '.rl-menu-button', 'maskImage', '::before');
  assert.match(closed, /svg/);
  await page.click('.rl-menu-button');
  assert.notEqual(await style(page, '.rl-menu-button', 'maskImage', '::before'), closed);
}));

test('the theme button changes the page, says its state, is remembered, and another page starts from what was chosen', () => open(header, { colorScheme: 'light' }, async (page) => {
  const theme = () => page.evaluate(() => [document.documentElement.dataset.rlTheme ?? null, document.querySelector('[data-rl-theme-toggle]').getAttribute('aria-checked'), localStorage.getItem('ristrel-theme')]);
  assert.deepEqual(await theme(), [null, 'false', null]);
  const moon = await style(page, '.rl-theme-button', 'maskImage', '::before');
  await page.evaluate(() => { window.said = []; document.addEventListener('rl:change', (e) => window.said.push(e.detail.theme)); });
  await page.getByRole('switch', { name: 'Dark theme' }).click();
  assert.deepEqual(await theme(), ['dark', 'true', 'dark']);
  assert.notEqual(await style(page, '.rl-theme-button', 'maskImage', '::before'), moon);
  assert.deepEqual(await page.evaluate(() => window.said), ['dark']);
  await page.evaluate(async () => { delete document.documentElement.dataset.rlTheme; (await import('/packages/ristrel/behavior/theme.js')).initTheme(document); });
  assert.deepEqual(await theme(), ['dark', 'true', 'dark']);
}));

test('the links of a header follow the section in view, by scroll and by click, also when the last sections are short', () => open(`${header}<main id="top"><section style="block-size:900px">a</section><section id="routes" style="block-size:900px">b</section><section style="block-size:900px">x</section><section id="prices" style="block-size:200px">c</section></main>`, {}, async (page) => {
  const current = () => page.$$eval('#n [aria-current]', (all) => all.map((a) => a.textContent));
  const is = (name) => page.waitForFunction((n) => { const all = [...document.querySelectorAll('#n [aria-current]')]; return all.length === 1 && all[0].textContent === n; }, name, { timeout: 3000 });
  assert.deepEqual(await current(), ['Overview']);
  await page.evaluate(() => document.getElementById('routes').scrollIntoView());
  await is('Routes');
  await page.click('#n a >> nth=2');
  await is('Prices');
  await page.click('#n a >> nth=0');
  await is('Overview');
}));

test('a link that was followed stays the marked one although the page cannot scroll its section to the top, until the reader scrolls', () => open(`${header}<main id="top"><section style="block-size:1200px">a</section><section id="routes" style="block-size:150px">b</section><section id="prices" style="block-size:150px">c</section></main>`, {}, async (page) => {
  const is = (name) => page.waitForFunction((n) => document.querySelector('#n [aria-current]')?.textContent === n, name, { timeout: 3000 });
  await page.click('#n a >> nth=1');
  await page.waitForTimeout(300);
  await is('Routes');
  await page.mouse.move(600, 500);
  await page.mouse.wheel(0, -3000);
  await is('Overview');
}));

test('before the first section of a list is reached no link is marked', () => open(`<nav class="rl-toc" data-rl-spy aria-label="Page"><a href="#one">One</a></nav><div style="block-size:1500px"></div><section id="one" style="block-size:900px">b</section>`, {}, async (page) => {
  assert.equal(await page.locator('[aria-current]').count(), 0);
  await page.evaluate(() => document.getElementById('one').scrollIntoView());
  await page.waitForFunction(() => document.querySelector('[aria-current]')?.textContent === 'One');
}));

test('data-rl-hover works on any block: lift moves it, grow scales it, zoom scales its picture, glow draws a ring', { skip: engine !== 'chromium' && 'a hover is read in Chromium' }, () => open(`<div class="rl-page">${['lift', 'grow', 'zoom', 'glow'].map((name) => `<a class="rl-surface" id="${name}" href="#" data-rl-hover="${name}"><img alt="" src="data:," width="40" height="40">x</a>`).join('')}</div>`, {}, async (page) => {
  const read = (name) => page.evaluate((n) => { const el = document.getElementById(n); const s = getComputedStyle(el); return { translate: s.translate, scale: s.scale, shadow: s.boxShadow, picture: getComputedStyle(el.firstChild).scale }; }, name);
  for (const [name, key] of [['lift', 'translate'], ['grow', 'scale'], ['zoom', 'picture'], ['glow', 'shadow']]) {
    await page.mouse.move(0, 0);
    const before = await read(name);
    await page.hover(`#${name}`);
    await page.waitForTimeout(500);
    assert.notEqual((await read(name))[key], before[key], name);
  }
}));

test('with reduced motion no hover moves anything and nothing enters', () => open('<div class="rl-page"><a class="rl-surface" id="a" href="#" data-rl-hover="lift">x</a><ul id="b" data-rl-enter="stagger"><li>1</li><li>2</li></ul></div>', { reducedMotion: 'reduce' }, async (page) => {
  await page.hover('#a');
  assert.equal(await page.$eval('#a', (el) => getComputedStyle(el).translate), 'none');
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
}));

test('data-rl-enter plays once when the page opens and ends with the block as it is; stagger starts each child after the one before', () => open('<div class="rl-page"><h1 id="a" data-rl-enter="scale">x</h1><ul id="b" data-rl-enter="stagger"><li>1</li><li>2</li></ul></div>', { reducedMotion: 'no-preference' }, async (page) => {
  const delays = await page.$$eval('#b > li', (all) => all.map((li) => parseFloat(getComputedStyle(li).animationDelay)));
  assert.ok(delays[1] > delays[0], delays.join());
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  assert.equal(await page.$eval('#a', (el) => getComputedStyle(el).opacity), '1');
}));

test('rl-icon draws an icon of the set with this file alone, and rl-icon-button is a square with a name', () => open('<button class="rl-button rl-icon-button" type="button" aria-label="Search"><svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4H12"/></svg></button>', {}, async (page) => {
  const box = await page.locator('button').boundingBox();
  assert.ok(Math.abs(box.width - box.height) <= 1);
  assert.equal(await style(page, '.rl-icon', 'fill'), 'none');
  assert.equal((await page.locator('.rl-icon').boundingBox()).width, 24);
}));

test('the side margin of a page grows on a tablet, and the column of a wide window keeps its width', () => open('<header class="rl-header"><a class="rl-brand" href="#">H</a><div class="rl-row">b</div></header><main><section class="rl-band"><p id="p">x</p></section></main>', {}, async (page) => {
  for (const [width, left] of [[375, 16], [768, 32], [1024, 32], [1280, 80]]) {
    await page.setViewportSize({ width, height: 800 });
    for (const selector of ['#p', '.rl-brand']) {
      const { x } = await page.locator(selector).boundingBox();
      const lost = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
      assert.ok(Math.abs(x + lost / 2 - left) <= 2, `${selector} at ${width}: ${x}`);
    }
  }
}));

test('a documentation page and a shell are one column on a tablet and two on a wide window; four figures make rows of two', () => open(`<div class="rl-docs-layout"><nav aria-label="Docs"><ul class="rl-stack"><li><a href="#">a</a></li></ul></nav><main id="m">x</main></div><div class="rl-page"><div class="rl-stat-band">${'<div class="f">1</div>'.repeat(4)}</div></div>`, {}, async (page) => {
  const left = () => page.locator('#m').boundingBox().then((b) => b.x);
  const rows = () => page.$$eval('.f', (all) => Object.values(all.reduce((m, el) => { const y = Math.round(el.getBoundingClientRect().top); m[y] = (m[y] ?? 0) + 1; return m; }, {})));
  await page.setViewportSize({ width: 768, height: 900 });
  assert.ok(await left() < 100);
  assert.deepEqual(await rows(), [2, 2]);
  await page.setViewportSize({ width: 375, height: 900 });
  assert.deepEqual(await rows(), [2, 2]);
  await page.setViewportSize({ width: 1280, height: 900 });
  assert.ok(await left() > 200);
  assert.deepEqual(await rows(), [4]);
}));

test('the icons drawn by the stylesheet and in the recipes are the drawings of ristrel-icons', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const paths = new Set(JSON.parse(read('packages/ristrel-icons/dist/icons.json')).icons.map((i) => read(`packages/ristrel-icons/dist/svg/${i.name}.svg`).match(/ d="([^"]+)"/)?.[1]));
  const css = [...read('packages/ristrel/css/patterns.css').matchAll(/%3Cpath d='([^']+)'/g)].map((m) => m[1]);
  assert.ok(css.length >= 4);
  for (const d of css) assert.ok(paths.has(d), d);
});
