// Every example and screen inside boxes of four widths, in a wide window: what matters is the box, not the window.
// No label, button or link may cut a word in two or stick out of the box.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const root = new URL('../', import.meta.url);
const files = ['packages/ristrel/examples', 'docs/screens'].flatMap((folder) => readdirSync(new URL(`${folder}/`, root)).filter((name) => name.endsWith('.html')).map((name) => `${folder}/${name}`));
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

// Runs in the page. A word is a run of characters with no space or hyphen: the two places a line may break.
function faults() {
  const box = document.getElementById('box');
  const edge = box.getBoundingClientRect();
  const out = [];
  const scrolls = (el) => { for (let p = el.parentElement; p && p !== box; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
  for (const el of box.querySelectorAll('label, .rl-label, button, a, summary')) {
    if (!el.checkVisibility() || el.closest('dialog:not([open]), [popover]:not(:popover-open), .rl-visually-hidden, .rl-skip')) continue;
    const name = `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`;
    const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      for (const word of node.data.matchAll(/[^\s-]+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) out.push(`${name}: "${word[0]}" is cut`);
      }
    }
    const r = el.getBoundingClientRect();
    if (!scrolls(el) && (r.right > edge.right + 1 || r.left < edge.left - 1)) out.push(`${name}: sticks out by ${Math.round(Math.max(r.right - edge.right, edge.left - r.left))}px`);
  }
  return out;
}

for (const [file, placed] of files.flatMap((f) => [[f, false], ...(f.includes('/examples/') ? [[f, true]] : [])])) {
  test(`${file} fits boxes of 240, 320, 480 and 960 px${placed ? ', placed in a wide page' : ''}`, async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`http://localhost:${server.address().port}/${file}`, { waitUntil: 'networkidle' });
    await page.evaluate((unwrap) => {
      const box = Object.assign(document.createElement('div'), { id: 'box' });
      box.append(...[...document.body.childNodes].filter((n) => n.nodeName !== 'SCRIPT'));
      if (unwrap) box.querySelector('main')?.replaceWith(...box.querySelector('main').childNodes);
      const wide = document.createElement('div');
      wide.style.containerType = 'inline-size';
      wide.append(box);
      document.body.prepend(wide);
    }, placed);
    const found = [];
    for (const width of [240, 320, 480, 960]) {
      await page.$eval('#box', (box, w) => { box.style.width = `${w}px`; }, width);
      found.push(...(await page.evaluate(faults)).map((fault) => `${width}px ${fault}`));
    }
    await page.close();
    assert.deepEqual(found, []);
  });
}

// Lines of the hero cards: stacked with a gap under 48rem, laid over each other from there, never hiding content.
for (const width of [390, 768]) {
  test(`hero cards at ${width}px do not cover each other's content`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`http://localhost:${server.address().port}/docs/screens/hero.html`, { waitUntil: 'networkidle' });
    const found = await page.$$eval('.rl-hero-stack > *', (cards) => {
      const meets = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const out = [];
      cards.forEach((card, i) => cards.forEach((other, j) => {
        if (i === j) return;
        const cover = other.getBoundingClientRect();
        if (innerWidth < 768 && meets(card.getBoundingClientRect(), cover)) out.push(`card ${i} and card ${j} overlap`);
        if (j < i) return;
        // A later card is painted over an earlier one.
        for (const el of card.querySelectorAll('*')) {
          if (el.children.length && !el.matches('svg')) continue;
          if (meets(el.getBoundingClientRect(), cover)) out.push(`card ${j} covers "${el.textContent.trim() || el.tagName}" of card ${i}`);
        }
      }));
      return out;
    });
    await page.close();
    assert.deepEqual(found, []);
  });
}

test('a field keeps a minimum width in a crowded row', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`http://localhost:${server.address().port}/packages/ristrel/examples/sign-in.html`);
  const field = (n) => `<div class="rl-field"><label class="rl-label" for="f${n}">Delivery postcode</label><input class="rl-input" id="f${n}" size="3"></div>`;
  await page.setContent(`<link rel="stylesheet" href="http://localhost:${server.address().port}/packages/ristrel/dist/ristrel-all.min.css"><div style="width: 420px"><div class="rl-row">${[1, 2, 3].map(field).join('')}</div></div>`, { waitUntil: 'load' });
  const widths = await page.$$eval('.rl-field', (all) => all.map((e) => e.getBoundingClientRect().width));
  await page.close();
  assert.ok(widths.every((w) => w >= 192), `${widths}`);
});
