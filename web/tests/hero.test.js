// The hero of the home page: a short headline and, on a phone, cards that do not sit on each other.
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
