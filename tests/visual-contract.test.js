// The look of the base theme, measured in a browser. It fails when the default turns flat again.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const all = () => read('../packages/ristrel/dist/ristrel-all.min.css');
const composition = () => read('../diagnosis/visual/composition.html').replace('<!-- sheet -->', `<style>${all()}</style>`);
let browser;

before(async () => {
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(() => browser?.close());

async function open(scheme, look, run) {
  const context = await browser.newContext({ viewport: { width: 1100, height: 900 }, colorScheme: scheme });
  const page = await context.newPage();
  await page.setContent(look ? composition().replace('<html lang="en">', `<html lang="en" data-rl-look="${look}">`) : composition());
  try {
    await run(page);
  } finally {
    await context.close();
  }
}

const css = (page, selector, property) => page.$eval(selector, (el, p) => getComputedStyle(el)[p], property);

for (const scheme of ['light', 'dark']) {
  describe(`base look, ${scheme}`, () => {
    test('radii: pill buttons, 12px fields, 20px cards', () => open(scheme, null, async (page) => {
      assert.equal(await css(page, '#solid', 'borderTopLeftRadius'), '999px');
      assert.equal(await css(page, '#field', 'borderTopLeftRadius'), '12px');
      for (const id of ['#card', '#plan']) assert.equal(await css(page, id, 'borderTopLeftRadius'), '20px', id);
      assert.equal(await css(page, '#chip', 'borderTopLeftRadius'), '999px');
      assert.equal(await css(page, '#segmented', 'borderTopLeftRadius'), '999px');
    }));

    test('heights: 44px field, 46px button', () => open(scheme, null, async (page) => {
      assert.equal(await css(page, '#field', 'minHeight'), '44px');
      assert.equal(await css(page, '#solid', 'minHeight'), '46px');
    }));

    test('card, plan and solid button have elevation', () => open(scheme, null, async (page) => {
      for (const id of ['#card', '#plan', '#solid']) assert.notEqual(await css(page, id, 'boxShadow'), 'none', id);
    }));

    test('a button lifts on hover and focus draws a 3px outline', () => open(scheme, null, async (page) => {
      assert.equal(await css(page, '#solid', 'transform'), 'none');
      await page.hover('#solid');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#solid')).transform === 'matrix(1, 0, 0, 1, 0, -1)');
      await page.keyboard.press('Tab');
      assert.equal(await css(page, '#solid', 'outlineWidth'), '3px');
      assert.equal(await css(page, '#solid', 'outlineStyle'), 'solid');
    }));

    test('figures are tabular and the metric is large', () => open(scheme, null, async (page) => {
      for (const id of ['#metric', '#table']) assert.equal(await css(page, id, 'fontVariantNumeric'), 'tabular-nums', id);
      assert.equal(await css(page, '.rl-metric-value', 'fontSize'), '44px');
    }));
  });
}

describe('looks that have no elevation keep their own corners', () => {
  const themes = JSON.parse(read('../packages/ristrel/tokens/themes.json'));
  for (const slug of ['bold-agency', 'editorial', 'sober-consulting', 'dark-dev', 'dark-security']) {
    test(slug, () => open('light', slug, async (page) => {
      for (const id of ['#card', '#plan', '#solid']) assert.equal(await css(page, id, 'boxShadow'), 'none', id);
      const { radius } = themes[slug];
      const card = radius.large ?? radius.field;
      assert.equal(await css(page, '#card', 'borderTopLeftRadius'), card === '0' ? '0px' : card);
      assert.notEqual(await css(page, '#field', 'borderTopLeftRadius'), '12px');
    }));
  }

  test('classic is the flat 0.6.0 look', () => open('light', 'classic', async (page) => {
    for (const id of ['#card', '#plan', '#solid']) assert.equal(await css(page, id, 'boxShadow'), 'none', id);
    assert.equal(await css(page, '#field', 'borderTopLeftRadius'), '0px');
    assert.equal(await css(page, '#field', 'borderBottomWidth'), '3px');
    assert.equal(await css(page, '#field', 'minHeight'), '36px');
    assert.equal(await css(page, '#solid', 'borderTopLeftRadius'), '6px');
    assert.equal(await css(page, '#solid', 'minHeight'), '36px');
    assert.match(await css(page, 'h1', 'fontFamily'), /Bahnschrift/);
  }));
});
