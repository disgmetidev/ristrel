// The icon package and the core together: the same icon as a sprite reference, as inline SVG and as a file, with either stylesheet.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import { serve } from '../scripts/serve.js';
import { heartIcon, starSolidIcon, svg } from '../packages/ristrel-icons/dist/index.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
let server;
let browser;
before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => { await browser?.close(); server.close(); });

const CORE = '/packages/ristrel/dist/ristrel-all.min.css', OWN = '/packages/ristrel-icons/css/icons.css', SPRITE = '/packages/ristrel-icons/dist/sprite.svg';
async function open(css, html, use, options) {
  const context = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1, ...options });
  const page = await context.newPage();
  try {
    await page.goto(`http://localhost:${server.address().port}/docs/examples/button.html`);
    await page.setContent(`<!doctype html><html lang="en"><head><title>t</title>${css.map((c) => `<link rel="stylesheet" href="${c}">`).join('')}</head><body><main><h1>Icons</h1>${html}</main></body></html>`, { waitUntil: 'load' });
    await use(page);
  } finally { await context.close(); }
}
const use = (name, extra = '') => `<svg class="rl-icon" ${extra} aria-hidden="true" focusable="false"><use href="${SPRITE}#${name}"/></svg>`;

for (const [title, css] of [['the core', [CORE]], ['the stylesheet of the icons', [OWN]], ['both', [CORE, OWN]]]) {
  test(`with ${title}, sizes and strokes are the same for a sprite reference and for inline SVG`, () => {
    const cases = [['', 24, 1.5], ['sm', 16, 1.5], ['md', 20, 1.5], ['lg', 24, 1.5], ['xl', 32, 1.5], ['16', 16, 1.5], ['20', 20, 1.5], ['24', 24, 1.5], ['32', 32, 1.5], ['text', 40, 1.5]];
    const html = cases.map(([size]) => { const a = size ? `data-rl-size="${size}"` : ''; return use('heart', a) + svg(heartIcon, { className: 'rl-icon' }).replace('<svg ', `<svg ${a} `); }).join('') + use('heart', 'data-rl-stroke="thin"') + use('heart', 'data-rl-stroke="bold"') + use('heart', 'style="--rl-icon-size:50px;--rl-icon-stroke:1.25"');
    return open(css, `<div style="font-size:40px">${html}</div>`, async (page) => {
      const seen = await page.$$eval('.rl-icon', (all) => all.map((el) => { const s = getComputedStyle(el), b = el.getBoundingClientRect(); return [b.width, b.height, parseFloat(s.strokeWidth), s.strokeLinecap, s.strokeLinejoin, s.fill]; }));
      const row = (size, stroke) => [size, size, stroke, 'round', 'round', 'none'];
      assert.deepEqual(seen, [...cases.flatMap(([, size, stroke]) => [row(size, stroke), row(size, stroke)]), row(24, 1), row(24, 2), row(50, 1.25)]);
    });
  });
}

// The pixels of an element, as brightness and place of the ink.
async function ink(page, selector) {
  const shot = (await page.locator(selector).screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data: p } = context.getImageData(0, 0, image.width, image.height);
    const at = (x, y) => { const i = (Math.floor(y * image.height) * image.width + Math.floor(x * image.width)) * 4; return [p[i], p[i + 1], p[i + 2]]; };
    let dark = 0;
    for (let i = 0; i < p.length; i += 4) dark += 1 - (p[i + 1] / 255);
    return { dark, middle: at(0.5, 0.55) };
  }, shot);
}

test('an outline stays open and a solid icon is filled with the color of the text, from the sprite and inline', () => {
  const html = `<style>body{background:#fff}.box{color:rgb(200,0,0);--rl-icon-size:96px;display:inline-block;line-height:0}</style>
    <span class="box" id="a">${use('star')}</span><span class="box" id="b">${use('star-solid')}</span><span class="box" id="c">${svg(starSolidIcon, { className: 'rl-icon' })}</span><span class="box" id="d">${use('star-filled')}</span>`;
  return open([CORE], html, async (page) => {
    await page.waitForLoadState('networkidle');
    const [a, b, c, d] = [await ink(page, '#a'), await ink(page, '#b'), await ink(page, '#c'), await ink(page, '#d')];
    assert.deepEqual(a.middle, [255, 255, 255]);
    for (const solid of [b, c, d]) assert.deepEqual(solid.middle, [200, 0, 0]);
    assert.ok(a.dark > 300 && b.dark > a.dark * 2, `${a.dark} and ${b.dark}`);
    assert.ok(Math.abs(b.dark - c.dark) < b.dark * 0.02 && Math.abs(b.dark - d.dark) < b.dark * 0.02);
  });
});

test('a button with only an icon has the name of the button, a square target, and no finding of axe', () => {
  const html = `<button class="rl-button rl-icon-button" type="button" aria-label="Add to cart">${use('cart-add', 'data-rl-size="md"')}</button>
    <button class="rl-button rl-icon-button" type="button" aria-label="Save">${svg(heartIcon, { className: 'rl-icon', size: 20 })}</button>
    <p>${svg(heartIcon, { title: 'Favorite', className: 'rl-icon' })}</p><p>${use('truck', 'data-rl-size="text"')} Delivery in two days</p>`;
  return open([CORE], html, async (page) => {
    assert.equal(await page.getByRole('button', { name: 'Add to cart' }).count(), 1);
    assert.equal(await page.getByRole('img', { name: 'Favorite' }).count(), 1);
    assert.equal(await page.getByRole('img').count(), 1, 'a decorative icon is not an image');
    for (const name of ['Add to cart', 'Save']) { const b = await page.getByRole('button', { name }).boundingBox(); assert.ok(Math.abs(b.width - b.height) < 0.01 && b.width > 43.99, `${b.width} by ${b.height}`); }
    await page.evaluate(axe.source);
    const found = await page.evaluate(() => axe.run(document, { rules: { region: { enabled: false } } }));
    assert.deepEqual(found.violations.map((v) => v.id), []);
  });
});

test('the class in the core has the rules of the stylesheet of the icons', () => {
  const rules = (text) => [...text.replace(/\/\*[^]*?\*\//g, '').matchAll(/(\.rl-icon(?![\w-])[^{]*)\{([^}]*)\}/g)].map(([, selector, body]) => `${selector.trim()} { ${body.split(';').map((d) => d.trim()).filter(Boolean).sort().join('; ')} }`).sort();
  const own = rules(read('packages/ristrel-icons/css/icons.css'));
  assert.ok(own.length >= 8);
  assert.deepEqual(rules(read('packages/ristrel/css/labels.css')), own);
});

test('every symbol of the sprite draws something inside its square', { skip: engine !== 'chromium' && 'one engine is enough for the shapes' }, () => {
  const { icons } = JSON.parse(read('packages/ristrel-icons/dist/icons.json'));
  const all = icons.flatMap((i) => [i.name, ...(i.solid ? [`${i.name}-solid`] : [])]);
  return open([OWN], read('packages/ristrel-icons/dist/sprite.svg').replace('<svg ', '<svg style="overflow:visible" '), async (page) => {
    const boxes = await page.evaluate((names) => names.map((name) => {
      const path = document.getElementById(name).firstElementChild.cloneNode();
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.append(path); document.body.append(svg);
      const b = path.getBBox(); svg.remove();
      return [name, b.x, b.y, b.x + b.width, b.y + b.height];
    }), all);
    for (const [name, x, y, right, bottom] of boxes) {
      const margin = name.endsWith('-solid') ? 2 : 2.8;
      assert.ok(x >= margin - 0.1 && y >= margin - 0.1 && right <= 24 - margin + 0.1 && bottom <= 24 - margin + 0.1, `${name}: ${[x, y, right, bottom].map((v) => v.toFixed(2))}`);
      assert.ok(right - x > 1 || bottom - y > 1, name);
    }
  });
});
