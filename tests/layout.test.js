// Layout: a container keeps its width in any parent, and the grid options (more columns when wide, unequal columns, spans)
// give the columns they name without overflow. The CSS read is the built one.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const css = readFileSync(new URL('../packages/ristrel/dist/ristrel-all.min.css', import.meta.url), 'utf8');
let browser;
before(async () => { browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {}); });
after(async () => { await browser.close(); });

async function render(width, body) {
  const page = await browser.newPage({ viewport: { width, height: 700 } });
  await page.setContent(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body>${body}</body></html>`);
  return page;
}

const parents = {
  band: (c) => `<div class="rl-band">${c}</div>`,
  grid: (c) => `<div class="rl-grid">${c}</div>`,
  stack: (c) => `<div class="rl-stack">${c}</div>`,
  sidebar: (c) => `<div class="rl-sidebar"><aside>side</aside>${c}</div>`,
  split: (c) => `<div class="rl-split">${c}</div>`,
  row: (c) => `<div class="rl-row">${c}</div>`,
  dialog: (c) => `<dialog class="rl-dialog" open>${c}</dialog>`,
};

test('rl-page and rl-band keep a width in a band, grid, stack, sidebar, split, row and dialog', async () => {
  for (const inner of ['rl-page', 'rl-band']) {
    for (const [name, wrap] of Object.entries(parents)) {
      const page = await render(800, wrap(`<div class="${inner}" id="t"><p>Some text inside the container that must have a width</p></div>`));
      const width = await page.evaluate(() => document.getElementById('t').getBoundingClientRect().width);
      assert.ok(width >= 300, `${inner} in ${name} is ${width} px wide`);
      await page.close();
    }
  }
});

const items = (n, attrs = '') => Array.from({ length: n }, (_, i) => `<li class="rl-surface"${attrs}>Item ${i + 1}</li>`).join('');
const columnsOf = (page, selector) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).gridTemplateColumns.split(' ').length, selector);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('a wide container takes more columns than data-rl-columns gives a narrow one (never more than data-rl-wide, fewer when a column would be too narrow)', async () => {
  const body = (n) => `<div class="rl-band"><ul class="rl-grid" data-rl-columns="2" data-rl-wide="4">${items(n)}</ul></div>`;
  for (const [width, least, most] of [[360, 1, 1], [736, 2, 2], [1280, 3, 4]]) {
    const page = await render(width, body(7));
    const columns = await columnsOf(page, '.rl-grid');
    assert.ok(columns >= least && columns <= most, `${width}px has ${columns} columns`);
    assert.equal(await overflow(page), 0, `${width}px`);
    await page.close();
  }
});

test('data-rl-columns accepts 5, and 4, 5 and 7 items never overflow from 360 to 1280', async () => {
  for (const n of [4, 5, 7]) {
    for (const width of [360, 600, 736, 1024, 1280]) {
      const page = await render(width, `<div class="rl-band"><ul class="rl-grid" data-rl-columns="5">${items(n)}</ul></div>`);
      assert.ok((await columnsOf(page, '.rl-grid')) <= 5, `${n} items at ${width}px`);
      assert.equal(await overflow(page), 0, `${n} items at ${width}px`);
      await page.close();
    }
  }
});

test('data-rl-weights gives two unequal columns from 40rem, and one column below', async () => {
  const body = '<div class="rl-band"><div class="rl-grid" data-rl-weights="1-2"><div id="a">a</div><div id="b">b</div></div></div>';
  let page = await render(1280, body);
  const [a, b] = await page.evaluate(() => ['a', 'b'].map((id) => document.getElementById(id).getBoundingClientRect().width));
  assert.ok(Math.abs(b / a - 2) < 0.2, `ratio ${b / a}`);
  await page.close();
  page = await render(360, body);
  const [x, y] = await page.evaluate(() => ['a', 'b'].map((id) => document.getElementById(id).getBoundingClientRect().top));
  assert.ok(y > x, 'stacked on a phone');
  await page.close();
});

test('data-rl-span makes an item wider on a wide container and does not add a column on a narrow one', async () => {
  const body = '<div class="rl-band"><ul class="rl-grid" data-rl-columns="3"><li id="s" data-rl-span="2" class="rl-surface">wide</li><li class="rl-surface">b</li><li class="rl-surface">c</li><li id="f" data-rl-span="full" class="rl-surface">full</li></ul></div>';
  let page = await render(1280, body);
  const widths = await page.evaluate(() => ({ s: document.getElementById('s').getBoundingClientRect().width, f: document.getElementById('f').getBoundingClientRect().width, g: document.querySelector('.rl-grid').getBoundingClientRect().width }));
  assert.ok(widths.s > widths.g / 2, `span 2 is ${widths.s} of ${widths.g}`);
  assert.ok(Math.abs(widths.f - widths.g) < 2, `full is ${widths.f} of ${widths.g}`);
  await page.close();
  page = await render(360, body);
  assert.equal(await columnsOf(page, '.rl-grid'), 1);
  assert.equal(await overflow(page), 0);
  await page.close();
});
