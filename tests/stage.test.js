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
