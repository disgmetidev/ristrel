// Free composition (stage.css), the elements of content.css, the responsive utilities and the size of the controls for a finger.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
let server;
let browser;
before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => { await browser?.close(); server.close(); });

async function open(name, use, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${name}.html`, { waitUntil: 'networkidle' });
  try { await use(page); } finally { await context.close(); }
}
const box = (page, selector) => page.locator(selector).first().evaluate((el) => { const { x, y, width, height, right, bottom } = el.getBoundingClientRect(); return { x, y, width, height, right, bottom }; });
const write = (page, html) => page.evaluate((text) => { document.querySelector('main').innerHTML = text; }, html);
const meets = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;

for (const name of ['stage', 'case-study', 'content']) {
  for (const colorScheme of ['light', 'dark']) {
    test(`${name}, ${colorScheme}: axe finds nothing and the page does not scroll sideways at any width`, () => open(name, async (page) => {
      await page.addScriptTag({ path: axePath });
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)), []);
      for (const width of [320, 375, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`);
      }
    }, { colorScheme }));
  }
}

describe('stage', () => {
  test('from its size on, the title of the poster is over the picture; under it the blocks are one after the other', () => open('stage', async (page) => {
    const pair = async () => [await box(page, '.rl-stage h1'), await box(page, '.rl-stage [data-rl-area="media"]')];
    let [title, media] = await pair();
    assert.ok(meets(title, media));
    assert.equal(await page.locator('.rl-stage h1').evaluate((el) => getComputedStyle(el).zIndex), '2');
    await page.setViewportSize({ width: 375, height: 800 });
    [title, media] = await pair();
    assert.ok(!meets(title, media));
  }));
  test('every template puts its named areas in different places', () => open('stage', async (page) => {
    for (const name of ['poster', 'split', 'corner', 'stairs']) {
      await write(page, `<div class="rl-page"><div class="rl-stage" data-rl-areas="${name}">${['title', 'media', 'text', 'aside'].map((area) => `<div data-rl-area="${area}" id="${area}">${area}</div>`).join('')}</div></div>`);
      const places = await page.evaluate(() => ['title', 'media', 'text', 'aside'].map((id) => { const { x, y, width } = document.getElementById(id).getBoundingClientRect(); return [x, y, width].map(Math.round).join(); }));
      assert.equal(new Set(places).size, 4, `${name}: ${places.join(' ')}`);
    }
  }));
  test('the offset is a step of the spacing scale and bleed reaches the edge of the window', () => open('stage', async (page) => {
    await write(page, '<section class="rl-band"><div class="rl-stage" data-rl-cols="12"><div id="a" data-rl-offset="down-8">a</div><div id="b">b</div><div id="c" data-rl-span="12" data-rl-bleed="end">c</div><div id="d" data-rl-span="12" data-rl-bleed>d</div></div></section>');
    const moved = await page.evaluate(() => { const el = document.getElementById('a'); const top = el.getBoundingClientRect().top; el.removeAttribute('data-rl-offset'); return top - el.getBoundingClientRect().top; });
    assert.equal(Math.round(moved), 32, 'the step --rl-space-8');
    assert.ok(Math.abs((await box(page, '#c')).right - 1280) < 1.5);
    const all = await box(page, '#d');
    assert.ok(Math.abs(all.x) < 1.5 && Math.abs(all.width - 1280) < 1.5, JSON.stringify(all));
  }));
  test('a cut band keeps the ring of the focus and the text inside the cut', () => open('stage', async (page) => {
    for (const cut of ['diagonal', 'curve', 'teeth']) {
      await write(page, `<section class="rl-band" data-rl-cut="${cut}" data-rl-fill="accent"><p><a class="rl-button" href="#x">First</a></p><p><a class="rl-button" href="#y">Last</a></p></section>`);
      const [band, first, last] = [await box(page, '.rl-band'), await box(page, 'a'), await box(page, 'p:last-child a')];
      assert.notEqual(await page.locator('.rl-band').evaluate((el) => `${getComputedStyle(el).clipPath}${getComputedStyle(el).maskImage}`), 'nonenone', cut);
      const depth = Math.min(first.y - band.y, band.bottom - last.bottom);
      assert.ok(depth >= 20, `${cut}: ${depth}`);
    }
  }));
  test('type with data-rl-fit fills its line and never passes it', () => open('stage', async (page) => {
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const [text, line] = await page.locator('[data-rl-fit]').evaluate((el) => { const range = document.createRange(); range.selectNodeContents(el); return [range.getBoundingClientRect().width, el.clientWidth]; });
      assert.ok(text <= line && text > line * 0.6, `${width}: ${text} of ${line}`);
    }
  }));
  test('a horizontal section scrolls with the arrows of the keyboard', { skip: engine === 'webkit' && 'WebKit on Windows does not scroll a region with a key' }, () => open('stage', async (page) => {
    await page.locator('.rl-hscroll').focus();
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('.rl-hscroll').scrollLeft > 0);
  }));
  test('stacked cards stay on each other, and are a plain list with the focus inside', () => open('stage', async (page) => {
    const place = () => page.locator('.rl-stack-cards > li').first().evaluate((el) => getComputedStyle(el).position);
    assert.equal(await place(), 'sticky');
    await page.locator('.rl-stack-cards > li').nth(1).evaluate((el) => { el.innerHTML = '<a href="#x">x</a>'; });
    await page.keyboard.press('Tab');
    await page.locator('.rl-stack-cards a').focus();
    assert.equal(await place(), 'static');
  }, { reducedMotion: 'no-preference' }));
  test('masonry and bento keep the order of the markup', () => open('stage', async (page) => {
    assert.equal(await page.locator('.rl-masonry').evaluate((el) => getComputedStyle(el).order), '0');
    const [a, b] = await page.locator('.rl-bento > li').evaluateAll((items) => items.slice(0, 2).map((el) => el.getBoundingClientRect().x));
    assert.ok(a < b);
  }));
  test('very large type in a hero with a photo: the fit is for the column of the text, in every look and at every width', () => open('stage', async (page) => {
    const looks = await page.evaluate(() => { const found = new Set(); for (const sheet of document.styleSheets) (function walk(rules) { for (const rule of rules) { if (rule.cssRules) walk(rule.cssRules); for (const m of (rule.selectorText ?? '').matchAll(/data-rl-look="([^"]+)"/g)) found.add(m[1]); } })(sheet.cssRules); return [...found]; });
    await write(page, '<section class="rl-media rl-hero" data-rl-scrim="dark"><div class="rl-placeholder" role="img" aria-label="Placeholder for the cover"></div><div class="rl-overlay rl-stack"><h1 class="rl-mega" data-rl-fit="12">Dress louder<br>this winter</h1><p class="rl-lead">Six pieces.</p></div></section>');
    for (const look of looks) for (const width of [360, 390, 768, 1280, 1600]) {
      await page.setViewportSize({ width, height: 800 });
      const { text, column, fitted } = await page.evaluate((name) => {
        document.documentElement.dataset.rlLook = name;
        // Firefox keeps the units of a container when a change of look alters only its padding. The hero is put again, as in a page that opens with that look.
        const hero = document.querySelector('.rl-hero');
        hero.replaceWith(hero.cloneNode(true));
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('.rl-mega'));
        const over = document.querySelector('.rl-overlay'), side = over.getBoundingClientRect(), css = getComputedStyle(over);
        const type = getComputedStyle(document.querySelector('.rl-mega'));
        return { text: range.getBoundingClientRect().width, column: side.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), fitted: parseFloat(type.fontSize) * 12 * parseFloat(type.getPropertyValue('--rl-mega-ratio') || 0.6) };
      }, look);
      assert.ok(text <= column + 1, `${look} ${width}: ${text} in ${column}`);
      // The size of the type, and not the width of the text: the same face is not as wide in every engine.
      assert.ok(Math.abs(fitted - column) <= 1, `${look} ${width}: the type is for ${fitted} and the column is ${column}`);
    }
  }));
  // A white picture, upright, is the worst case: it is taller than its cell and light under the text.
  const photo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200"><rect width="800" height="1200" fill="#fff"/></svg>');
  const layer = '<div class="rl-overlay"><h3>Low Tide</h3><p>Headphones</p></div>';
  const cells = {
    'a list item': ['ul', `<li id="cell" class="rl-media" data-rl-cell="large"><img src="${photo}" alt="" width="800" height="1200">${layer}</li>`, '#cell'],
    'a link': ['div', `<a id="cell" href="#x" class="rl-media" data-rl-cell="large"><img src="${photo}" alt="" width="800" height="1200">${layer}</a>`, '#cell'],
    'a link in a list item': ['ul', `<li id="cell" data-rl-cell="large"><a href="#x" class="rl-media"><img src="${photo}" alt="" width="800" height="1200">${layer}</a></li>`, '#cell > a'],
  };
  for (const [name, [tag, cell, media]] of Object.entries(cells)) {
    test(`bento, a photo as a cell (${name}): the picture fills the cell and does not make it taller, the text is at the foot on a dark ground, at every width`, () => open('stage', async (page) => {
      const text = tag === 'ul' ? '<li data-rl-cell="small" id="text"><h3>Text</h3><p>Three</p></li>' : '<div data-rl-cell="small" id="text"><h3>Text</h3><p>Three</p></div>';
      await write(page, `<h1>x</h1><section class="rl-band"><${tag} class="rl-bento">${cell}${text}</${tag}></section>`);
      for (const width of [390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const [place, image, over, plain] = [await box(page, '#cell'), await box(page, '#cell img'), await box(page, '#cell .rl-overlay'), await box(page, '#text')];
        for (const side of ['x', 'y', 'right', 'bottom']) assert.ok(Math.abs(place[side] - image[side]) < 1, `${width} ${side}: ${place[side]} ${image[side]}`);
        // One row of 15rem, or two and the gap for a large cell. The picture alone would be 1.5 times as tall as wide.
        assert.ok(Math.abs(place.height - (width === 1280 ? 496 : 240)) < 1, `${width}: ${place.height}`);
        assert.ok(Math.abs(over.bottom - place.bottom) < 1 && over.y > place.y, `${width}: the text is at the foot`);
        assert.ok(plain.height >= 240 && await page.locator('#text').evaluate((el) => parseFloat(getComputedStyle(el).paddingTop)) > 0, 'a cell of text keeps its padding');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} scrolls sideways`);
      }
      const [paint, ink] = await page.locator('#cell .rl-overlay').evaluate((el) => [getComputedStyle(el).backgroundImage, getComputedStyle(el).colorScheme]);
      assert.match(paint, /gradient/);
      assert.equal(ink, 'dark');
      if (tag === 'div' || media !== '#cell') {
        // The ring of the focus is outside the link: nothing around it may cut it.
        await page.locator(media).focus();
        assert.equal(await page.locator(media).evaluate((el) => (el.parentElement.matches('.rl-bento') ? 'visible' : getComputedStyle(el.parentElement).overflowX)), 'visible');
      }
    }));
  }
  test('bento, a photo as a cell: a white photo leaves the text at 4.5 to 1 or more in every look, light and dark, and the scrim of the author wins', () => open('stage', async (page) => {
    await write(page, `<h1>x</h1><section class="rl-band"><ul class="rl-bento">${cells['a link in a list item'][1]}<li class="rl-media" id="own" data-rl-scrim="light"><img src="${photo}" alt="" width="800" height="1200">${layer}</li></ul></section>`);
    assert.equal(await page.locator('#own .rl-overlay').evaluate((el) => getComputedStyle(el).backgroundImage), 'none');
    const looks = await page.evaluate(() => { const found = new Set(); for (const sheet of document.styleSheets) (function walk(rules) { for (const rule of rules) { if (rule.cssRules) walk(rule.cssRules); for (const m of (rule.selectorText ?? '').matchAll(/data-rl-look="([^"]+)"/g)) found.add(m[1]); } })(sheet.cssRules); return [...found]; });
    assert.ok(looks.length >= 13, `${looks.length} looks`);
    for (const look of looks) for (const theme of ['light', 'dark']) {
      const ratio = await page.evaluate(([l, t]) => {
        Object.assign(document.documentElement.dataset, { rlLook: l, rlTheme: t });
        const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        // The lightest ground of the text: the white of the photo under the scrim.
        const strength = 0.65, ground = Math.round(255 * (1 - strength));
        const light = (rgb) => { const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        return Math.min(...[...document.querySelectorAll('#cell h3, #cell p')].map((el) => { canvas.fillStyle = getComputedStyle(el).color; canvas.fillRect(0, 0, 1, 1); return (light([...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3)) + 0.05) / (light([ground, ground, ground]) + 0.05); }));
      }, [look, theme]);
      assert.ok(ratio >= 4.5, `${look} ${theme}: ${ratio.toFixed(2)}`);
    }
  }));
  test('bento, a photo as a cell: data-rl-hover="zoom" makes the picture larger inside the cell, and not with reduced motion', async () => {
    for (const [reducedMotion, moves] of [['no-preference', true], ['reduce', false]]) await open('stage', async (page) => {
      await write(page, `<h1>x</h1><section class="rl-band"><ul class="rl-bento"><li class="rl-media" id="cell" data-rl-hover="zoom"><img src="${photo}" alt="" width="800" height="1200">${layer}</li></ul></section>`);
      const before = await box(page, '#cell img');
      await page.hover('#cell');
      await page.waitForTimeout(400);
      assert.equal((await box(page, '#cell img')).width > before.width + 1, moves, reducedMotion);
      assert.equal(await page.locator('#cell').evaluate((el) => getComputedStyle(el).overflowX), 'hidden');
    }, { reducedMotion });
  });
  test('mask: a block with a picture in it is the same as the mask on the picture, in every shape', () => open('stage', async (page) => {
    const shapes = ['circle', 'arch', 'pill', 'blob', 'ring'];
    await write(page, `<h1>x</h1><section class="rl-band"><div class="rl-grid" data-rl-cols="2">${shapes.map((s) => `<img class="rl-mask" data-rl-mask="${s}" src="${photo}" alt="" width="800" height="1200"><div class="rl-mask" data-rl-mask="${s}"><img src="${photo}" alt="" width="800" height="1200"></div>`).join('')}<div class="rl-mask" id="picture"><picture><source srcset="${photo}"><img src="${photo}" alt="" width="800" height="1200"></picture></div></div></section>`);
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const pairs = await page.evaluate(() => [...document.querySelectorAll('div.rl-mask')].map((el) => { const place = (e) => { const { width: w, height: h } = e.getBoundingClientRect(); return [w, h]; }; const alone = el.previousElementSibling; return { shape: el.dataset.rlMask, block: place(el), inside: place(el.querySelector('img')), alone: el.id ? place(el) : place(alone), fit: getComputedStyle(el.querySelector('img')).objectFit, cut: el.id || getComputedStyle(el).clipPath === getComputedStyle(alone).clipPath }; }));
      assert.equal(pairs.length, 6);
      for (const { shape, block, inside, alone, fit, cut } of pairs) {
        for (const i of [0, 1]) { assert.ok(Math.abs(block[i] - alone[i]) < 1, `${width} ${shape}: ${block} ${alone}`); assert.ok(Math.abs(block[i] - inside[i]) < 1, `${width} ${shape}: ${block} ${inside}`); }
        assert.equal(fit, 'cover');
        assert.ok(cut, shape);
      }
    }
  }));
  // The columns that hold something, read from the left side of each item.
  const used = (page) => page.locator('.rl-masonry').evaluate((el) => ({ columns: new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().left))).size, right: Math.round(Math.max(...[...el.children].map((c) => c.getBoundingClientRect().right))), edge: Math.round(el.getBoundingClientRect().right) }));
  const tiles = (heights) => heights.map((h) => `<li><div class="rl-ratio" data-rl-ratio="${h}"><div class="rl-placeholder" role="img" aria-label="Placeholder"></div></div></li>`).join('');
  test('masonry takes data-rl-cols as a grid does', () => open('stage', async (page) => {
    await write(page, `<h1>x</h1><section class="rl-band"><ul class="rl-masonry" data-rl-cols="1 sm:2 lg:3">${tiles(['3x4', '3x2', '1x1', '4x5', '2x1', '5x4', '3x4'])}</ul></section>`);
    for (const [width, columns] of [[390, 1], [768, 2], [1280, 3]]) {
      await page.setViewportSize({ width, height: 800 });
      assert.equal((await used(page)).columns, columns, `${width}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`);
    }
  }));
  test('masonry with few items leaves no column empty: 1, 2 and 3 items reach the end of the line', () => open('stage', async (page) => {
    for (const heights of [['3x4'], ['3x4', '1x1'], ['3x4', '1x1', '4x5']]) for (const cols of ['', ' data-rl-cols="4"']) {
      await write(page, `<h1>x</h1><section class="rl-band"><ul class="rl-masonry"${cols}>${tiles(heights)}</ul></section>`);
      const { columns, right, edge } = await used(page);
      assert.equal(columns, heights.length, `${heights}${cols}`);
      assert.ok(Math.abs(right - edge) <= 1, `${heights}${cols}: ${right} of ${edge}`);
    }
  }));
  test('forced colors: text with only an outline is filled', { skip: engine !== 'chromium' && 'only Chromium emulates forced colors with the paint' }, () => open('stage', async (page) => {
    assert.notEqual(await page.locator('.rl-outline-text').evaluate((el) => getComputedStyle(el).webkitTextFillColor), 'rgba(0, 0, 0, 0)');
  }, { forcedColors: 'active' }));
});

describe('content', () => {
  test('titles of level four to six go down in size', () => open('content', async (page) => {
    const sizes = await page.evaluate(() => ['h3', 'h4', 'h5', 'h6'].map((name) => parseFloat(getComputedStyle(document.querySelector(name)).fontSize)));
    assert.ok(sizes[0] > sizes[1] && sizes[1] > sizes[2] && sizes[2] >= sizes[3], sizes.join(' '));
  }));
  test('the meter and the slider are drawn by the stylesheet and work without it', () => open('content', async (page) => {
    assert.equal(await page.locator('.rl-meter').first().evaluate((el) => getComputedStyle(el).appearance), 'none');
    const heights = await page.locator('.rl-meter').first().evaluate((el) => [el.offsetHeight, (el.dataset.rlSize = 'small', el.offsetHeight)]);
    assert.deepEqual(heights, [12, 6], 'the small one is half as thick');
    await page.locator('#volume').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.inputValue('#volume'), '41');
  }));
});

describe('a finger', () => {
  test('small controls are 44 px with a coarse pointer and 36 with a mouse', { skip: engine !== 'chromium' && 'only Chromium emulates a coarse pointer' }, async () => {
    for (const [hasTouch, size] of [[true, 44], [false, 36]]) {
      await open('kanban', async (page) => {
        await write(page, '<button class="rl-button" data-rl-size="small">Small</button>');
        assert.equal((await box(page, '.rl-button')).height, size);
      }, { hasTouch, isMobile: hasTouch });
    }
  });
});

test('the utilities by size start at their width', async () => {
  const { utilities } = await import('../packages/ristrel/cli/utilities.js');
  const { tokens } = await import('../packages/ristrel/cli/utilities.js').then(async (m) => ({ tokens: m.tokens ?? JSON.parse((await import('node:fs')).readFileSync('packages/ristrel/tokens/tokens.json', 'utf8')) }));
  const all = utilities(tokens);
  const names = [...(all.keys?.() ?? Object.keys(all))];
  assert.ok(names.includes('rl-md-p-4'), 'rl-md-p-4');
  assert.equal(names.filter((name) => /^rl-sm-/.test(name)).length, names.filter((name) => /^rl-lg-/.test(name)).length);
});

test('ristrel check warns about a marquee with no pause and a sideways section the keyboard cannot reach', async () => {
  const { checkHtml, loadVocabulary } = await import('../packages/ristrel/cli/check.js');
  const vocabulary = loadVocabulary();
  const page = (body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>x</title></head><body><main><h1>x</h1>${body}</main></body></html>`;
  const rules = (body) => checkHtml(page(body), vocabulary).problems.map((problem) => problem.code).join();
  assert.match(rules('<div class="rl-marquee"><div class="rl-marquee-track"><ul><li>a</li></ul></div></div>'), /marquee-without-pause/);
  assert.doesNotMatch(rules('<div class="rl-marquee"><div class="rl-marquee-track"><ul><li>a</li></ul></div><label class="rl-marquee-pause"><input type="checkbox"> Pause</label></div>'), /marquee-without-pause/);
  assert.match(rules('<div class="rl-hscroll"><p>a</p></div>'), /sideways-without-keyboard/);
  assert.doesNotMatch(rules('<div class="rl-hscroll" role="region" aria-label="x" tabindex="0"><p>a</p></div>'), /sideways-without-keyboard/);
});
