// The writing direction page lists what is tested with dir="rtl"; each entry of RTL_CHECKS that is not marked
// as run elsewhere is run here, in the engines of the other browser tests.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve } from '../../scripts/serve.js';
import { RTL_CHECKS } from '../src/rtl-checks.js';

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

async function open(file, dir, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${file}`);
  await page.evaluate((d) => { document.documentElement.dir = d; }, dir);
  try {
    await run(page);
  } finally {
    await context.close();
  }
}
const box = (page, selector) => page.locator(selector).first().boundingBox();

const checks = {
  physical() {
    const css = readFileSync(new URL('../../packages/ristrel/dist/ristrel.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const found = css.match(/(?<![\w-])(left|right)\s*:|(margin|padding|border)-(left|right)|border-(top|bottom)-(left|right)-radius|float\s*:|translateX/g);
    assert.equal(found, null, `physical properties: ${found}`);
  },
  async form() {
    for (const [dir, side] of [['ltr', 1], ['rtl', -1]]) {
      await open('form.html', dir, async (page) => {
        const label = await box(page, 'label[for="email"]');
        const input = await box(page, '#email');
        const beside = Math.abs(label.y - input.y) < 24 || Math.abs((label.y + label.height / 2) - (input.y + input.height / 2)) < 24;
        assert.ok(beside, `${dir}: the label is beside the field`);
        if (side === 1) assert.ok(label.x + label.width <= input.x + 1, 'ltr: label left of field');
        else assert.ok(label.x >= input.x + input.width - 1, 'rtl: label right of field');
      });
    }
  },
  async section() {
    for (const [dir, side] of [['ltr', 1], ['rtl', -1]]) {
      await open('form.html', dir, async (page) => {
        const heading = await box(page, '.rl-section > h2');
        const body = await box(page, '.rl-section > .rl-form');
        if (side === 1) assert.ok(heading.x + heading.width <= body.x + 1, 'ltr: heading left of content');
        else assert.ok(heading.x >= body.x + body.width - 1, 'rtl: heading right of content');
      });
    }
  },
  async table() {
    for (const dir of ['ltr', 'rtl']) {
      await open('table.html', dir, async (page) => {
        const gap = await page.$eval('.rl-table tbody td', (cell) => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          const text = range.getBoundingClientRect();
          const rect = cell.getBoundingClientRect();
          const style = getComputedStyle(cell);
          return { start: Math.abs(text.left - (rect.left + parseFloat(style.paddingLeft))), end: Math.abs(rect.right - parseFloat(style.paddingRight) - text.right) };
        });
        if (dir === 'ltr') assert.ok(gap.start < 2, `ltr: text at the left edge, ${gap.start}`);
        else assert.ok(gap.end < 2, `rtl: text at the right edge, ${gap.end}`);
      });
    }
  },
  async nav() {
    for (const [dir, thick, thin] of [['ltr', 'borderLeftWidth', 'borderRightWidth'], ['rtl', 'borderRightWidth', 'borderLeftWidth']]) {
      await open('nav.html', dir, async (page) => {
        // The bar belongs to the flat look (D82).
        await page.addStyleTag({ url: '/packages/ristrel/dist/ristrel-themes.min.css' });
        await page.evaluate(() => document.documentElement.setAttribute('data-rl-look', 'classic'));
        const widths = await page.$eval('#down [aria-current]', (el, [a, b]) => { const s = getComputedStyle(el, '::before'); return [s[a], s[b]]; }, [thick, thin]);
        assert.deepEqual(widths, ['3px', '0px'], dir);
      });
    }
  },
};

describe('right-to-left', () => {
  test('every check of the page is here or says where it runs', () => {
    for (const { id, elsewhere } of RTL_CHECKS) assert.ok(elsewhere || checks[id], id);
    assert.deepEqual(Object.keys(checks).sort(), RTL_CHECKS.filter((c) => !c.elsewhere).map((c) => c.id).sort());
  });
  for (const { id, description, elsewhere } of RTL_CHECKS) {
    if (!elsewhere) test(description, () => checks[id]());
  }
});
