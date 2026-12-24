// The parts added in 0.8.0, used as a person would: columns by size, one navigation, carousel, tooltip, steps, notices and the events.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.js';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';
import { columnsCss } from '../scripts/columns.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
let server;
let browser;
before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => { await browser?.close(); server.close(); });

async function open(name, width, use, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 700 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://localhost:${server.address().port}/packages/ristrel/examples/${name}.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.heard = []; for (const n of ['rl:open', 'rl:close', 'rl:change']) document.addEventListener(n, (e) => window.heard.push({ name: n, id: e.target.id, ...e.detail })); });
  try { await use(page); } finally { await context.close(); }
  assert.deepEqual(errors, []);
}
const heard = (page) => page.evaluate(() => window.heard);
const box = (page, selector) => page.locator(selector).first().boundingBox();

describe('columns by size', () => {
  test('css/columns.css is what scripts/columns.js writes', () => {
    assert.equal(readFileSync(new URL('../packages/ristrel/css/columns.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n'), columnsCss());
  });

  test('twelve columns with a wide gap fit a phone: eleven gaps are not wider than the grid', async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 700 } });
    await page.setContent(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="http://localhost:${server.address().port}/packages/ristrel/dist/ristrel-all.min.css"><body><section class="rl-band"><div class="rl-grid rl-gap-8" data-rl-cols="12"><p data-rl-span="12 md:7">a</p><p data-rl-span="6 md:5">b</p></div></section></body></html>`, { waitUntil: 'networkidle' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360 && document.querySelector('.rl-grid > p').getBoundingClientRect().right <= 360 - 15));
    await page.close();
  });

  test('a grid takes the number of columns of its width, a child its span, its start and its place', async () => {
    const tracks = (page) => page.$$eval('.rl-grid', (all) => all.map((g) => getComputedStyle(g).gridTemplateColumns.split(' ').length));
    await open('columns', 360, async (page) => {
      assert.deepEqual(await tracks(page), [12, 1]);
      const full = await box(page, '.rl-grid');
      for (const child of await page.locator('.rl-grid >> nth=0 >> section').all()) assert.ok(Math.abs((await child.boundingBox()).width - full.width) < 1);
    });
    await open('columns', 1280, async (page) => {
      assert.deepEqual(await tracks(page), [12, 4]);
      const [week, returns, , notes] = await Promise.all((await page.locator('.rl-grid section').all()).map((el) => el.boundingBox()));
      assert.equal(week.y, returns.y);
      assert.ok(Math.abs(week.width / returns.width - 2) < 0.15, 'eight columns beside four');
      const grid = await box(page, '.rl-grid');
      assert.ok(notes.x > grid.x + grid.width * 0.55 && Math.abs(notes.x + notes.width - grid.x - grid.width) < 1, 'the start leaves seven columns empty');
      const west = await page.locator('text=West').boundingBox();
      const north = await page.locator('text=North').boundingBox();
      assert.ok(west.x < north.x, 'lg:first goes before');
    });
  });

  test('the check reads the lists, refuses a value that is not one and says when nothing gives the width', () => {
    const problems = (html) => checkHtml(`<link rel="stylesheet" href="ristrel-all.min.css">${html}`, loadVocabulary()).problems.map((p) => p.code);
    const band = (attrs, child = '') => `<section class="rl-band"><div class="rl-grid" ${attrs}>${child}</div></section>`;
    assert.deepEqual(problems(band('data-rl-cols="1 sm:2 lg:4"')), []);
    assert.deepEqual(problems(band('data-rl-cols="1 xl:4"')), ['invalid-value']);
    assert.deepEqual(problems(band('data-rl-cols="12"', '<p data-rl-span="12 md:6">a</p>')), []);
    assert.deepEqual(problems('<div class="rl-grid" data-rl-cols="1 md:2"></div>'), ['columns-without-container']);
    assert.deepEqual(problems('<section class="rl-band"><div class="rl-grid"><p data-rl-span="md:6">a</p></div></section>'), ['span-without-columns']);
  });
});

describe('one navigation for the line and the menu', () => {
  test('wide: the links are in the line and there is no menu button', () => open('navbar', 1280, async (page) => {
    assert.ok(await page.locator('nav a').first().isVisible());
    assert.equal(await page.locator('.rl-menu-button').isVisible(), false);
    const brand = await box(page, '.rl-brand');
    const link = await box(page, 'nav a');
    assert.ok(Math.abs(brand.y + brand.height / 2 - link.y - link.height / 2) < 3);
  }));

  test('narrow: the button opens the same links, a link closes them, Escape too, and the page fits', () => open('navbar', 375, async (page) => {
    assert.equal(await page.locator('nav a').first().isVisible(), false);
    const button = await box(page, '.rl-menu-button');
    assert.ok(button.x + button.width > 375 - 20, 'the button is at the end of the line');
    await page.click('.rl-menu-button');
    const panel = await box(page, 'nav');
    assert.ok(panel.width >= 370, `the panel is ${panel.width}px wide`);
    assert.ok(panel.y >= button.y + button.height - 1, 'the panel does not cover its button');
    for (const link of await page.locator('nav a').all()) assert.ok((await link.boundingBox()).height >= 44);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('nav a').first().isVisible(), false);
    await page.click('.rl-menu-button');
    await page.click('nav a >> nth=2');
    assert.equal(await page.locator('nav a').first().isVisible(), false);
    await page.waitForFunction(() => window.heard.length >= 4);
    assert.deepEqual((await heard(page)).map((e) => e.name), ['rl:open', 'rl:close', 'rl:open', 'rl:close']);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375);
  }));

  test('narrow without JavaScript: the menu still opens', () => open('navbar', 375, async () => {}).then(async () => {
    const context = await browser.newContext({ viewport: { width: 375, height: 700 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`http://localhost:${server.address().port}/packages/ristrel/examples/navbar.html`);
    await page.click('.rl-menu-button');
    assert.ok(await page.locator('nav a').first().isVisible());
    await context.close();
  }));
});

describe('carousel', () => {
  test('buttons, dots and the event follow the slide, and the ends are marked', () => open('carousel', 375, async (page) => {
    assert.equal(await page.locator('.rl-carousel-dots > button').count(), 3);
    assert.equal(await page.getAttribute('[data-rl-scroll="prev"]', 'aria-disabled'), 'true');
    await page.click('[data-rl-scroll="next"]');
    await page.waitForFunction(() => window.heard.length === 1);
    assert.equal((await heard(page))[0].index, 1);
    assert.equal(await page.getAttribute('.rl-carousel-dots > button >> nth=1', 'aria-current'), 'true');
    await page.click('.rl-carousel-dots > button >> nth=2');
    await page.waitForFunction(() => document.querySelector('[data-rl-scroll="next"]').getAttribute('aria-disabled') === 'true');
    const target = await box(page, '.rl-carousel-dots > button');
    assert.ok(target.width >= 24 && target.height >= 24);
  }));
  test('with two slides in view there is one position less', () => open('carousel', 1280, async (page) => {
    assert.equal(await page.locator('.rl-carousel-dots > button').count(), 2);
  }));
});

test('tooltip: shown on hover and on focus, closed with Escape, tied to its control and inside the window', () => open('tooltip', 375, async (page) => {
  const tip = page.locator('.rl-tooltip');
  assert.equal(await tip.isVisible(), false);
  await page.hover('.rl-tip > button');
  assert.ok(await tip.isVisible());
  const { x, width } = await tip.boundingBox();
  assert.ok(x >= 0 && x + width <= 375, `${x} to ${x + width}`);
  await page.keyboard.press('Escape');
  assert.equal(await tip.isVisible(), false);
  await page.mouse.move(0, 0);
  await page.focus('.rl-tip > button');
  assert.ok(await tip.isVisible());
  assert.equal(await page.getAttribute('.rl-tip > button', 'aria-describedby'), await tip.getAttribute('id'));
}));

test('steps: in a line when there is room and in a column when there is not', async () => {
  const rows = (page) => page.$$eval('.rl-steps > li', (all) => new Set(all.map((li) => Math.round(li.getBoundingClientRect().top))).size);
  await open('steps', 1280, async (page) => assert.equal(await rows(page), 1));
  await open('steps', 360, async (page) => assert.equal(await rows(page), 4));
});

test('a notice closes with its button, a listener can keep it, and the dialog reports open and close with its value', () => open('modal', 1280, async (page) => {
  await page.evaluate(() => document.addEventListener('rl:close', (e) => { if (e.detail.kind === 'dismiss' && !window.let) { window.let = true; e.preventDefault(); } }));
  await page.click('[data-rl-dismiss]');
  assert.equal(await page.locator('.rl-notice').count(), 1);
  await page.click('[data-rl-dismiss]');
  assert.equal(await page.locator('.rl-notice').count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Invite someone');
  await page.click('[commandfor="invite"]');
  await page.click('.rl-dialog-foot button >> nth=1');
  await page.waitForFunction(() => window.heard.at(-1)?.name === 'rl:close' && window.heard.at(-1).kind === 'dialog');
  assert.equal((await heard(page)).at(-1).returnValue, 'send');
}));

test('the current section is marked while the page scrolls, and a button shows a region', () => open('scrollspy', 700, async (page) => {
  const current = () => page.$$eval('[data-rl-spy] [aria-current]', (all) => all.map((a) => a.textContent));
  assert.deepEqual(await current(), ['Arrival']);
  await page.addStyleTag({ content: 'section { min-block-size: 800px }' });
  await page.evaluate(() => document.getElementById('noise').scrollIntoView());
  await page.waitForFunction(() => document.querySelector('[data-rl-spy] [aria-current]').textContent === 'Noise');
  assert.equal((await heard(page)).at(-1).id, 'noise');
  assert.equal(await page.getAttribute('[data-rl-toggle]', 'aria-expanded'), 'false');
  await page.click('[data-rl-toggle]');
  assert.ok(await page.locator('#exceptions').isVisible());
  assert.equal(await page.getAttribute('[data-rl-toggle]', 'aria-expanded'), 'true');
}));

test('a menu moves with the arrows and closes when an item is chosen', () => open('menu', 1280, async (page) => {
  await page.focus('[popovertarget]');
  await page.keyboard.press('ArrowDown');
  const active = () => page.evaluate(() => document.activeElement.textContent.trim());
  const first = await active();
  await page.keyboard.press('ArrowDown');
  assert.notEqual(await active(), first);
  await page.keyboard.press('Home');
  assert.equal(await active(), first);
  await page.keyboard.press('ArrowUp');
  assert.notEqual(await active(), first);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.rl-popover').isVisible(), false);
}));

test('init can be undone: no attribute it added is left', () => open('carousel', 1280, async (page) => {
  const left = await page.evaluate(async () => {
    const { init } = await import('/packages/ristrel/behavior/index.js');
    const host = document.createElement('div');
    host.innerHTML = '<span class="rl-tip"><button>a</button><span class="rl-tooltip">b</span></span><button data-rl-toggle aria-controls="zz">c</button><p id="zz">d</p>';
    document.body.append(host);
    const undo = init(host);
    const during = host.querySelectorAll('[aria-describedby], [aria-expanded]').length;
    undo();
    return [during, host.querySelectorAll('[aria-describedby], [aria-expanded]').length];
  });
  assert.deepEqual(left, [2, 0]);
}));

describe('what a page looks like with no CSS of its own', () => {
  test('six cards of a catalog make two rows of three, eight make two rows of four', async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const list = (n) => `<ul class="rl-catalog">${'<li class="rl-card"><h3>a</h3></li>'.repeat(n)}</ul>`;
    await page.setContent(html(`<section class="rl-band">${list(6)}${list(8)}${list(3)}</section>`), { waitUntil: 'networkidle' });
    assert.deepEqual(await page.$$eval('.rl-catalog', (all) => all.map((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)), [3, 4, 3]);
    await page.close();
  });
  test('a switch is drawn as one, and its two states differ by more than color', async () => {
    const page = await browser.newPage();
    await page.setContent(html('<label class="rl-choice"><input type="checkbox" role="switch"> <span>a</span></label><label class="rl-choice"><input type="checkbox" role="switch" checked> <span>b</span></label>'), { waitUntil: 'networkidle' });
    const [off, on] = await page.$$eval('input', (all) => all.map((el) => [el.getBoundingClientRect().width, getComputedStyle(el, '::before').left]));
    assert.equal(off[0], 40);
    assert.notEqual(off[1], on[1]);
    await page.close();
  });
  const html = (body) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="http://localhost:${server.address().port}/packages/ristrel/dist/ristrel-all.min.css"><body>${body}</body></html>`;
  test('the title of a band is at least 1.6 times its text and smaller than the display type; the column is 1120px at 1440', async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.setContent(html('<main><section class="rl-band"><h1 class="rl-display">Title</h1><h2>Section</h2><p>Text</p><div class="rl-grid" data-rl-align="center"><p>a</p><p>b<br>c</p></div><div class="rl-row" data-rl-justify="between"><span>x</span><span>y</span></div><div class="rl-stack" data-rl-align="center"><h2>Middle</h2></div></section></main>'), { waitUntil: 'networkidle' });
    const px = (s) => page.$eval(s, (el) => parseFloat(getComputedStyle(el).fontSize));
    const [display, title, text] = [await px('h1'), await px('h2'), await px('p')];
    assert.ok(title >= text * 1.6 && title < display, `${display} ${title} ${text}`);
    const row = await box(page, '.rl-row');
    assert.equal(Math.round(row.width), 1120);
    const ends = await page.$$eval('.rl-row > span', (all) => all.map((s) => s.getBoundingClientRect()).map((r) => [r.left, r.right]));
    assert.ok(Math.abs(ends[0][0] - row.x) < 1 && Math.abs(ends[1][1] - row.x - row.width) < 1);
    const middle = await page.locator('text=Middle').boundingBox();
    assert.ok(Math.abs(middle.x + middle.width / 2 - 720) < 1);
    await page.close();
  });
});
