// Motion that follows the scroll and behavior/motion.js: what moves, what stays readable and what stops with reduced motion.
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
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference', ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${name}.html`, { waitUntil: 'networkidle' });
  try { await use(page); } finally { await context.close(); }
  assert.deepEqual(errors, []);
}
const calm = { reducedMotion: 'reduce' };
const PRESETS = ['fade', 'rise', 'scale', 'clip', 'slide-left', 'slide-right', 'parallax', 'pin', 'progress'];
// What a block looks like now, with the animations that act on it.
const look = (page, selector) => page.locator(selector).first().evaluate((el) => {
  const { opacity, transform, clipPath, position, display } = getComputedStyle(el);
  return { opacity, transform, clipPath, position, display, moves: el.getAnimations().length };
});

describe('presets', () => {
  for (const preset of PRESETS) {
    test(`${preset}: with reduced motion nothing moves and the block is whole`, () => open('scroll-motion', async (page) => {
      const state = await look(page, `[data-rl-motion="${preset}"]`);
      assert.equal(state.moves, 0);
      if (preset === 'progress') { assert.equal(state.display, 'none'); return; }
      assert.deepEqual([state.opacity, state.transform, state.clipPath, state.position], ['1', 'none', 'none', 'static']);
    }, calm));
  }
  test('stagger and sequence: with reduced motion nothing on the page has an animation', () => open('scroll-motion', async (page) => {
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    assert.equal((await look(page, '[data-rl-stagger] > *')).opacity, '1');
    assert.equal((await look(page, '[data-rl-step="3"]')).opacity, '1');
  }, calm));

  const timelines = (page) => page.evaluate(() => CSS.supports('animation-timeline', 'view()'));
  test('the entries follow the scroll, end when the block is in the window and only change opacity, transform and clip-path', () => open('scroll-motion', async (page) => {
    if (!await timelines(page)) return;
    for (const preset of PRESETS.slice(0, 6)) {
      const block = page.locator(`[data-rl-motion="${preset}"]`).first();
      assert.ok(await block.evaluate((el) => el.getAnimations().every((a) => a.effect.getKeyframes().every((frame) => Object.keys(frame).every((key) => ['offset', 'computedOffset', 'easing', 'composite', 'opacity', 'transform', 'clipPath'].includes(key))))), preset);
      await block.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(80);
      const { opacity, transform, clipPath } = await look(page, `[data-rl-motion="${preset}"]`);
      assert.deepEqual([opacity, transform, clipPath], ['1', 'none', 'none'], preset);
    }
  }));
  test('at the end of the page every entry is over: nothing is left half drawn', () => open('scroll-motion', async (page) => {
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-rl-motion], [data-rl-stagger] > *')].filter((el) => el.getBoundingClientRect().bottom <= innerHeight + 1 && Number(getComputedStyle(el).opacity) < 1).map((el) => el.outerHTML.slice(0, 80))), []);
  }));
  test('a pinned block stays while its text passes', () => open('scroll-motion', async (page) => {
    const at = () => page.locator('[data-rl-motion="pin"]').evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const top = await page.locator('.rl-scene').evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => scrollTo(0, y + 100), top);
    const first = await at();
    await page.evaluate((y) => scrollTo(0, y + 500), top);
    assert.equal(await at(), first);
  }));
  test('a deeper parallax moves more', () => open('scroll-motion', async (page) => {
    if (!await timelines(page)) return;
    const travel = await page.locator('[data-rl-motion="parallax"]').evaluate((el) => ['1', '5'].map((depth) => {
      el.dataset.rlDepth = depth;
      el.scrollIntoView({ block: 'end' });
      return Math.abs(new DOMMatrix(getComputedStyle(el).transform).f);
    }));
    assert.ok(travel[1] > travel[0] * 3, travel.join(' '));
  }));
  test('without scroll timelines every block is on the page as written', () => open('scroll-motion', async (page) => {
    // The rules inside @supports are taken out, as a browser without scroll timelines reads them.
    await page.evaluate(() => {
      const strip = (list) => { for (let i = list.cssRules.length - 1; i >= 0; i -= 1) { const rule = list.cssRules[i]; if (rule instanceof CSSSupportsRule && /timeline/.test(rule.conditionText)) list.deleteRule(i); else if (rule.cssRules) strip(rule); } };
      const deep = (sheet) => { strip(sheet); for (const rule of sheet.cssRules) if (rule.styleSheet) deep(rule.styleSheet); };
      for (const sheet of document.styleSheets) deep(sheet);
    });
    for (const preset of PRESETS.slice(0, 7)) {
      const state = await look(page, `[data-rl-motion="${preset}"]`);
      assert.deepEqual([state.opacity, state.transform, state.clipPath, state.moves], ['1', 'none', 'none', 0], preset);
    }
  }));
});

describe('marquee', () => {
  const running = (page) => page.locator('.rl-marquee-track').evaluate((el) => el.getAnimations().map((a) => a.playState));
  test('it moves, and stops with its checkbox, under the pointer and with the focus of the keyboard inside', () => open('marquee', async (page) => {
    assert.deepEqual(await running(page), ['running']);
    const box = page.getByRole('checkbox', { name: 'Pause' });
    assert.ok(await box.isVisible());
    await box.check();
    await page.mouse.move(5, 790);
    await page.evaluate(() => document.activeElement.blur());
    assert.deepEqual(await running(page), ['paused']);
    await box.uncheck();
    await page.evaluate(() => document.activeElement.blur());
    await page.mouse.move(5, 790);
    assert.deepEqual(await running(page), ['running']);
    await page.locator('.rl-marquee').hover();
    assert.deepEqual(await running(page), ['paused']);
    await page.mouse.move(5, 790);
    await box.focus();
    assert.deepEqual(await running(page), ['paused']);
  }));
  test('the end of the tape is the start of the copy, so it has no jump', () => open('marquee', async (page) => {
    const gap = await page.locator('.rl-marquee-track').evaluate((track) => {
      const [move] = track.getAnimations();
      const left = () => track.children[0].getBoundingClientRect().left;
      move.pause();
      move.currentTime = 0;
      const start = left();
      const step = track.children[1].getBoundingClientRect().left - start;
      move.currentTime = move.effect.getComputedTiming().duration - 0.01;
      return Math.abs(start - left() - step);
    });
    assert.ok(gap < 1.5, `${gap}`);
  }));
  test('with reduced motion it stands still, says each word once and has no pause to press', () => open('marquee', async (page) => {
    assert.deepEqual(await running(page), []);
    assert.equal(await page.locator('.rl-marquee-pause').isVisible(), false);
    assert.equal(await page.getByRole('listitem').count(), 4);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }, calm));
});

describe('motion.js', () => {
  test('type in pieces: the name is the whole text, the pieces are hidden, and the end is the markup as written', () => open('kinetic-type', async (page) => {
    const during = await page.evaluate(async () => {
      const box = document.createElement('div');
      box.innerHTML = '<h2 data-rl-split="letters">Loud &amp; <br>clear</h2><p data-rl-split="lines">One two three</p><p data-rl-split>A <a href="#x">link</a></p>';
      document.querySelector('main').prepend(box);
      const before = box.innerHTML;
      const { initSplit } = await import('/packages/ristrel/behavior/motion.js');
      const undo = initSplit(box);
      const [title, lines, link] = box.children;
      const out = { name: title.getAttribute('aria-label'), hidden: title.firstElementChild.getAttribute('aria-hidden'), letters: title.querySelectorAll('span span').length - 3, text: lines.querySelector('.rl-visually-hidden').textContent, link: link.innerHTML };
      undo();
      return { ...out, same: box.innerHTML === before };
    });
    assert.equal(during.name, 'Loud & clear');
    assert.equal(during.hidden, 'true');
    assert.ok(during.letters >= 8);
    assert.equal(during.text, 'One two three');
    assert.equal(during.link, 'A <a href="#x">link</a>', 'text with an element inside is left alone');
    assert.equal(during.same, true);
    await page.waitForFunction(() => !document.querySelector('h1').hasAttribute('aria-label'), null, { timeout: 8000 });
    assert.equal(await page.locator('h1').innerHTML(), 'Loud and<br>clear');
  }));
  test('a number is read whole while it counts, keeps its width and ends as written', () => open('kinetic-type', async (page) => {
    const values = page.locator('[data-rl-count]');
    await page.waitForFunction(() => [...document.querySelectorAll('[data-rl-count]')].every((el) => !el.children.length), null, { timeout: 8000 });
    assert.deepEqual(await values.allTextContents(), ['12,480', '4.8', '97%']);
    const middle = await page.evaluate(async () => {
      const el = document.querySelector('[data-rl-count]');
      const width = el.getBoundingClientRect().width;
      const { initCount } = await import('/packages/ristrel/behavior/motion.js');
      const undo = initCount(document, { ms: 60000 });
      const out = [el.querySelector('.rl-visually-hidden').textContent, el.lastElementChild.getAttribute('aria-hidden'), Math.abs(el.getBoundingClientRect().width - width) < 2];
      undo();
      return [...out, el.textContent];
    });
    assert.deepEqual(middle, ['12,480', 'true', true, '12,480']);
  }));
  test('a scene under the window waits until it is seen', () => open('scroll-motion', async (page) => {
    await page.evaluate(async () => {
      const scene = document.querySelector('.rl-sequence').cloneNode(true);
      scene.id = 'late';
      document.querySelector('main').append(scene);
      const { initSequence } = await import('/packages/ristrel/behavior/motion.js');
      initSequence(document);
    });
    assert.equal(await page.locator('#late').getAttribute('data-rl-waiting'), '');
    assert.equal(await page.locator('.rl-sequence').first().getAttribute('data-rl-waiting'), null);
    await page.locator('#late').evaluate((el) => el.scrollIntoView());
    await page.waitForFunction(() => !document.querySelector('#late').hasAttribute('data-rl-waiting'));
  }));
  test('the ring follows a mouse only inside its block, and is not there without the attribute', { skip: engine !== 'chromium' && 'the other engines report no fine pointer without a window' }, () => open('kinetic-type', async (page) => {
    const block = page.locator('[data-rl-cursor]');
    await block.scrollIntoViewIfNeeded();
    const box = await block.boundingBox();
    await page.mouse.move(box.x + 100, box.y + 60);
    const ring = page.locator('.rl-cursor');
    assert.ok(await ring.isVisible());
    const at = await ring.boundingBox();
    assert.ok(Math.abs(at.x + at.width / 2 - box.x - 100) < 2);
    assert.equal(await ring.evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    await page.mouse.move(box.x + 100, box.y - 30);
    assert.equal(await ring.isVisible(), false);
    assert.equal(await page.evaluate(async () => { const { initCursor } = await import('/packages/ristrel/behavior/motion.js'); document.querySelector('.rl-cursor').remove(); initCursor(document.createElement('div')); return document.querySelectorAll('.rl-cursor').length; }), 0);
  }));
  test('the change of page has a transition where the browser has one, and none after undo', () => open('kinetic-type', async (page) => {
    const [can, added, left] = await page.evaluate(async () => {
      const { initTransitions } = await import('/packages/ristrel/behavior/motion.js');
      const before = document.adoptedStyleSheets.length;
      const undo = initTransitions();
      const during = document.adoptedStyleSheets.length - before;
      undo();
      return ['startViewTransition' in document, during, document.adoptedStyleSheets.length - before];
    });
    assert.equal(added, can ? 1 : 0);
    assert.equal(left, 0);
  }));
  test('with reduced motion nothing of it runs: the text, the numbers and the page are as written', () => open('kinetic-type', async (page) => {
    assert.equal(await page.locator('h1').innerHTML(), 'Loud and<br>clear');
    assert.deepEqual(await page.locator('[data-rl-count]').allInnerTexts(), ['12,480', '4.8', '97%']);
    assert.equal(await page.locator('.rl-cursor').count(), 0);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  }, calm));
});

for (const name of ['scroll-motion', 'kinetic-type', 'marquee']) {
  for (const colorScheme of ['light', 'dark']) {
    test(`${name}, ${colorScheme}: axe finds nothing and the page does not scroll sideways`, () => open(name, async (page) => {
      await page.addScriptTag({ path: axePath });
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)), []);
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`);
      }
    }, { ...calm, colorScheme }));
  }
}
