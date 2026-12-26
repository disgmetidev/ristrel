// The hero of the home page: a short headline and, on a phone, cards that do not sit on each other. Then the film.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../src/build.js';
import { BASE } from '../config.js';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-hero-'));
build(dist);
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

for (const [width, most] of [[1440, 3], [390, 4]]) {
  test(`the headline takes at most ${most} lines at ${width}px`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`http://localhost:${server.address().port}${BASE}`, { waitUntil: 'networkidle' });
    const lines = await page.$eval('h1', (h1) => {
      const range = document.createRange();
      range.selectNodeContents(h1);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    });
    await page.close();
    assert.ok(lines <= most, `${lines} lines`);
  });
}

test('at 1440px the column of the headline is wider than the column of the cards', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`http://localhost:${server.address().port}${BASE}`, { waitUntil: 'networkidle' });
  const [text, cards] = await page.evaluate(() => [document.querySelector('h1').parentElement, document.querySelector('.rl-hero-stack')].map((el) => el.getBoundingClientRect().width));
  await page.close();
  assert.ok(text > cards * 1.05, `${text} beside ${cards}`);
});

for (const width of [390, 768]) {
  test(`at ${width}px the hero cards leave each other's text visible`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`http://localhost:${server.address().port}${BASE}`, { waitUntil: 'networkidle' });
    const overlaps = await page.$$eval('.rl-hero-stack > *', (cards) => cards.slice(1).map((card, i) => cards[i].getBoundingClientRect().bottom - card.getBoundingClientRect().top));
    await page.close();
    if (width < 768) assert.ok(overlaps.every((v) => v < 0), `overlap under 48rem: ${overlaps}`);
    else assert.ok(overlaps.every((v) => v < 16), `overlap deeper than the padding of a card: ${overlaps}`);
  });
}

// The player is answered here: the test asks nothing of YouTube.
async function film(run, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  const asked = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|about:)/.test(r.url())) asked.push(r.url()); });
  await page.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }));
  await page.goto(`http://localhost:${server.address().port}${BASE}`, { waitUntil: 'networkidle' });
  try { await run(page, asked); } finally { await context.close(); }
}

test('the film asks nothing of YouTube until it is played, and then plays in its place', () => film(async (page, asked) => {
  const cover = page.locator('a[data-film]').first();
  await cover.scrollIntoViewIfNeeded();
  const box = await cover.boundingBox();
  assert.deepEqual(asked, []);
  await cover.press('Enter');
  const player = page.locator('iframe[data-film]');
  await player.waitFor();
  assert.match(await player.getAttribute('src'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/3YhAvLH-lv8\?/);
  assert.ok(await player.getAttribute('title'));
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'IFRAME', 'the focus goes to the player');
  const now = await player.boundingBox();
  for (const side of ['width', 'height']) assert.ok(Math.abs(box[side] - now[side]) < 1, `${side}: ${box[side]} and ${now[side]}`);
  assert.equal(new URL(page.url()).pathname, BASE);
}));

test('one film plays at a time: the cover of the first one comes back', () => film(async (page) => {
  await page.locator('a[data-film]').first().click();
  await page.setViewportSize({ width: 800, height: 1000 });
  assert.ok(await page.locator('iframe[data-film]').isVisible(), 'the player stays when the window gets narrow');
  await page.locator('a[data-film]').click();
  assert.deepEqual(await page.$$eval('[data-film]', (all) => all.map((el) => `${el.localName} ${el.dataset.film}`)), ['a 3YhAvLH-lv8', 'iframe EG4Uo2DW5uQ']);
}));

test('both cuts of the film are links to YouTube without script', () => film(async (page) => {
  assert.deepEqual(await page.$$eval('a[data-film]', (all) => all.map((a) => a.href)), ['https://www.youtube.com/watch?v=3YhAvLH-lv8', 'https://www.youtube.com/shorts/EG4Uo2DW5uQ']);
}, { javaScriptEnabled: false }));

for (const [name, width, height, shown] of [['a computer', 1440, 900, '3YhAvLH-lv8'], ['a small laptop', 1024, 768, '3YhAvLH-lv8'], ['a tablet', 820, 1180, 'EG4Uo2DW5uQ'], ['a phone', 390, 844, 'EG4Uo2DW5uQ']]) {
  test(`${name} sees one film, whole in its window`, () => film(async (page) => {
    const links = page.locator('[aria-labelledby="film"] a:visible');
    assert.deepEqual(await links.evaluateAll((all) => all.map((a) => a.href.split(/[=/]/).pop())), [shown, shown]);
    const box = await page.locator('a[data-film]:visible').boundingBox();
    assert.ok(box.height < height, `${box.height} in ${height}`);
  }, { viewport: { width, height } }));
}
