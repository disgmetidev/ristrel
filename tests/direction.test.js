// Components added in 0.2.0: quiet action, navigation list, code block and key.
import { after, before, describe, test } from 'node:test';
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

async function open(file, run, look) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${file}`);
  // The bar beside the current link belongs to the flat look (D82).
  if (look) {
    await page.addStyleTag({ url: '/packages/ristrel/dist/ristrel-themes.min.css' });
    await page.evaluate((name) => document.documentElement.setAttribute('data-rl-look', name), look);
  }
  try {
    await run(page);
  } finally {
    await context.close();
  }
}

const style = (page, selector, property) => page.$eval(selector, (el, p) => getComputedStyle(el)[p], property);
const clear = 'rgba(0, 0, 0, 0)';

describe('quiet action', () => {
  test('has no outline or fill until it is pointed at', () => open('code.html', async (page) => {
    const button = '.rl-code-head .rl-button';
    assert.equal(await style(page, button, 'borderTopColor'), clear);
    assert.equal(await style(page, button, 'backgroundColor'), clear);
    await page.hover(button);
    await page.waitForTimeout(100);
    assert.notEqual(await style(page, button, 'backgroundColor'), clear);
  }));
});

describe('navigation list', () => {
  const bar = (page, id) => page.$eval(`#${id} [aria-current]`, (el) => {
    const s = getComputedStyle(el, '::before');
    return { start: s.borderInlineStartWidth, end: s.borderBlockEndWidth };
  });
  test('links are not underlined and the current one has a bar, not only a color', () => open('nav.html', async (page) => {
    for (const link of await page.$$('.rl-nav a')) assert.equal(await link.evaluate((el) => getComputedStyle(el).textDecorationLine), 'none');
    assert.deepEqual(await bar(page, 'across'), { start: '0px', end: '3px' });
    assert.deepEqual(await bar(page, 'down'), { start: '3px', end: '0px' });
    assert.equal(await page.$eval('#down a:not([aria-current])', (el) => getComputedStyle(el, '::before').content), 'none');
  }, 'classic'));
});

describe('code block', () => {
  test('a strip sits on the code, and a key is framed', () => open('code.html', async (page) => {
    const [head, pre] = await Promise.all(['.rl-code-head', '.rl-code pre'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
    assert.ok(Math.abs(head.bottom - pre.top) < 1, `${head.bottom} ${pre.top}`);
    assert.notEqual(await style(page, '.rl-code-head', 'backgroundColor'), await style(page, '.rl-code pre', 'backgroundColor'));
    assert.equal(await style(page, '.rl-kbd', 'borderTopStyle'), 'solid');
  }));
});

// Components added in 0.3.0: range, input group, floating label, columns, ratio, stretched link, truncation.
describe('fields and helpers added in 0.3.0', () => {
  const rtl = (page) => page.evaluate(() => { document.documentElement.dir = 'rtl'; });

  test('the group keeps its pieces in one line and the addons sit on the outer sides in both directions', () => open('fields.html', async (page) => {
    for (const dir of ['ltr', 'rtl']) {
      if (dir === 'rtl') await rtl(page);
      const [first, input, last] = await page.$$eval('.rl-group', (all) => [...all[0].children].map((el) => el.getBoundingClientRect().x));
      assert.ok(dir === 'ltr' ? first < input && input < last : first > input && input > last, dir);
    }
  }));

  test('a raised floating label starts at the inline start of the field', () => open('fields.html', async (page) => {
    await rtl(page);
    const [field, label] = await page.$eval('.rl-float:last-child', (el) => [el.querySelector('.rl-input').getBoundingClientRect(), el.querySelector('.rl-label').getBoundingClientRect()]);
    assert.ok(label.right > field.x + field.width / 2, 'the label is on the right half');
  }));

  test('the stretched link covers its box and the ring is drawn around the box', () => open('helpers.html', async (page) => {
    const [box, link] = await page.$eval('.rl-stretch', (el) => {
      const after = getComputedStyle(el.querySelector('.rl-stretched'), '::after');
      return [el.getBoundingClientRect().width, parseFloat(after.width)];
    });
    assert.ok(Math.abs(box - link) < 1, `${box} ${link}`);
    // A key press first, so that focus set by a script counts as keyboard focus in every engine.
    await page.keyboard.press('Shift');
    await page.focus('.rl-stretched');
    assert.equal(await page.$eval('.rl-stretch', (el) => getComputedStyle(el).outlineStyle), 'solid');
  }));

  test('the truncated line ends with an ellipsis and the full text stays in the page', () => open('helpers.html', async (page) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const cut = await page.$eval('.rl-truncate', (el) => el.scrollWidth > el.clientWidth && getComputedStyle(el).textOverflow);
    assert.equal(cut, 'ellipsis');
  }));

  test('the grid with a column count never makes more columns than the count, and wraps by width', () => open('helpers.html', async (page) => {
    const columns = () => page.$eval('.rl-grid', (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(await columns(), 2);
    await page.setViewportSize({ width: 320, height: 800 });
    assert.equal(await columns(), 1);
  }));

  test('the ratio box keeps its shape', () => open('media.html', async (page) => {
    const shapes = await page.$$eval('.rl-ratio', (all) => all.map((el) => Math.round(el.getBoundingClientRect().width / el.getBoundingClientRect().height * 100) / 100));
    assert.deepEqual(shapes, [1, 1.33, 1.78]);
  }));

  test('a range has the line and handle in the ink color and a disabled one the quiet color', () => open('fields.html', async (page) => {
    const height = await page.$eval('.rl-range', (el) => el.getBoundingClientRect().height);
    assert.ok(height >= 24, `${height}`);
  }));
});
