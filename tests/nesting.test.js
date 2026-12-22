// A layout piece inside another one must keep a readable width. The 0.4.1 page and band collapsed to no width
// when a page sat inside a band (or in any grid cell with automatic margins); this matrix keeps that from returning.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
let server;
let browser;

before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
  console.log(`engine: ${engine} ${browser.version()}`);
});
after(async () => {
  await browser?.close();
  server.close();
});

const TEXT = 'The order ships in two parcels, the first on Tuesday and the second once the remaining items arrive at the warehouse.';
const p = (n = '') => `<p>${TEXT}${n}</p>`;
const PICTURE = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 4 3%27%3E%3Crect width=%274%27 height=%273%27 fill=%27%23889%27/%3E%3C/svg%3E';

// Each fixture is the nesting under test, with paragraphs, a button and a field where the piece has them.
const FIXTURES = {
  'page in band': `<section class="rl-band"><div class="rl-page rl-stack"><h2>Heading</h2>${p()}<a class="rl-button" href="#">Read more</a></div></section>`,
  'band in page': `<main class="rl-page"><section class="rl-band" data-rl-fill="plane"><h2>Heading</h2>${p()}<a class="rl-button" href="#">Read more</a></section></main>`,
  'page in page': `<div class="rl-page"><div class="rl-page rl-stack"><h2>Heading</h2>${p()}<a class="rl-button" href="#">Read more</a></div></div>`,
  'page in stack': `<div class="rl-stack"><div class="rl-page rl-stack">${p()}<a class="rl-button" href="#">Read more</a></div></div>`,
  'page in grid cell': `<div class="rl-grid" data-rl-columns="2"><div class="rl-page rl-stack">${p()}</div><div class="rl-page rl-stack">${p(' ')}</div></div>`,
  'page in row': `<div class="rl-row"><div class="rl-page rl-stack">${p()}</div></div>`,
  'band in row': `<div class="rl-row"><section class="rl-band">${p()}</section></div>`,
  'form in row': `<div class="rl-row"><form class="rl-form">${p()}<button class="rl-button" type="submit">Send</button></form></div>`,
  'form in grid cell': `<div class="rl-grid" data-rl-columns="2"><form class="rl-form" style="margin-inline: auto">${p()}</form></div>`,
  'stack in row': `<div class="rl-row"><div class="rl-stack">${p()}<a class="rl-button" href="#">One</a></div><div class="rl-stack">${p(' ')}<a class="rl-button" href="#">Two</a></div></div>`,
  'grid in sidebar': `<div class="rl-sidebar"><aside><nav><a href="#">Orders</a></nav></aside><div class="rl-grid" data-rl-columns="3">${p()}${p(' ')}${p('  ')}</div></div>`,
  'media in band': `<div class="rl-band"><div class="rl-media" data-rl-scrim="dark"><img src="${PICTURE}" alt=""><div class="rl-overlay rl-stack">${p()}<a class="rl-button" href="#">Read more</a></div></div></div>`,
  'section in band': `<div class="rl-band"><section class="rl-section"><h2>Heading</h2>${p()}${p(' ')}</section></div>`,
  'group in stack': `<form class="rl-stack"><div class="rl-group"><input class="rl-input" type="email" aria-label="Email" placeholder="name@example.com"><button class="rl-button" type="submit">Subscribe</button></div>${p()}</form>`,
};

// In the page: the width of every paragraph, link-button and field in characters, and how many characters a line holds.
function probe() {
  const ch = (el) => {
    const span = document.createElement('span');
    span.style.cssText = 'position:absolute;visibility:hidden;font:inherit;white-space:pre';
    span.textContent = '0'.repeat(10);
    el.append(span);
    const width = span.getBoundingClientRect().width / 10;
    span.remove();
    return width || 8;
  };
  const found = [];
  for (const el of document.querySelectorAll('p, .rl-input, .rl-button')) {
    const box = el.getBoundingClientRect();
    const text = (el.textContent || '').trim();
    let perLine = null;
    if (el.tagName === 'P') {
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size || 1;
      perLine = text.length / lines;
    }
    found.push({ tag: el.tagName, width: box.width, ch: box.width / ch(el), perLine });
  }
  const root = document.documentElement;
  return { found, overflow: root.scrollWidth > root.clientWidth + 1 };
}

const base = () => `http://localhost:${server.address().port}/packages/ristrel/dist/`;
async function measure(html, width) {
  const context = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await context.newPage();
  await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="${base()}ristrel-all.min.css"></head><body>${html}</body></html>`);
  await page.waitForLoadState('load');
  const result = await page.evaluate(probe);
  await context.close();
  return result;
}

for (const [name, html] of Object.entries(FIXTURES)) {
  test(`nesting: ${name} keeps paragraphs at 12ch or more, 8 characters a line or more, and no sideways scroll`, async () => {
    for (const width of [1280, 390]) {
      const { found, overflow } = await measure(html, width);
      assert.ok(found.length > 0, `${name}: nothing was measured`);
      const narrow = found.filter((x) => (x.tag === 'P' && (x.ch < 12 || x.perLine < 8)) || (x.tag === 'INPUT' && x.ch < 12) || (x.tag === 'A' && x.ch < 4));
      assert.deepEqual(narrow.map((x) => `${x.tag} ${Math.round(x.width)}px ${x.ch.toFixed(1)}ch ${x.perLine ?? '-'} per line`), [], `${name} at ${width}`);
      assert.equal(overflow, false, `${name} at ${width} scrolls sideways`);
    }
  });
}

// The width of a button inside a stack: it stretches by default (a full-width submit is a real use), and an attribute on the child gives it its own width.
test('a child of a stack stretches by default and keeps its natural width, at the start, the middle or the end, with data-rl-justify', async () => {
  const html = `<div class="rl-stack" id="s"><a class="rl-button" id="plain" href="#">Plain</a><a class="rl-button" id="start" data-rl-justify="start" href="#">Start</a><a class="rl-button" id="center" data-rl-justify="center" href="#">Center</a><a class="rl-button" id="end" data-rl-justify="end" href="#">End</a></div>`;
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const page = await context.newPage();
  await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${base()}ristrel-all.min.css"></head><body>${html}</body></html>`);
  await page.waitForLoadState('load');
  const box = (id) => page.$eval(`#${id}`, (el) => { const r = el.getBoundingClientRect(); const s = el.parentElement.getBoundingClientRect(); return { left: r.left - s.left, right: s.right - r.right, width: r.width, stack: s.width }; });
  const [plain, start, center, end] = await Promise.all(['plain', 'start', 'center', 'end'].map(box));
  await context.close();
  assert.ok(Math.abs(plain.width - plain.stack) < 1, 'without the attribute the button fills the stack');
  assert.ok(start.width < start.stack / 2 && start.left < 1, 'start: natural width, on the start side');
  assert.ok(center.width < center.stack / 2 && Math.abs(center.left - center.right) < 2, 'center: natural width, in the middle');
  assert.ok(end.width < end.stack / 2 && end.right < 1, 'end: natural width, on the end side');
});
