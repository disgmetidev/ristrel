import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.js';
import { ratio } from '../scripts/contrast.js';
import { MODULES } from '../scripts/build.js';

// BROWSER picks the engine. OLD_ENGINES=1 uses builds that predate invoker commands and anchor positioning.
const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const examples = readdirSync(new URL('../docs/examples/', import.meta.url)).filter((f) => f.endsWith('.html'));
let server;
let browser;

before(async () => {
  server = await serve(0);
  const options = engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {};
  browser = await playwright[engine].launch(options);
  console.log(`engine: ${engine} ${browser.version()}`);
});
// A browser that failed to launch must not leave the server holding the process open.
after(async () => {
  await browser?.close();
  server.close();
});

// The tests that hold the flat look of 0.6.0 to its word run the same pages with data-rl-look="classic" (D82).
const wearClassic = (page) => page.evaluate(async () => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/packages/ristrel/dist/ristrel-themes.min.css' });
  const loaded = new Promise((done) => { link.onload = done; });
  document.head.append(link);
  await loaded;
  document.documentElement.setAttribute('data-rl-look', 'classic');
});

async function open(file, options = {}, run) {
  const { look, ...context_ } = options;
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...context_ });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${file}`);
  if (options.look === 'classic') await wearClassic(page);
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim());
const style = (page, selector, property) => page.$eval(selector, (el, p) => getComputedStyle(el)[p], property);

async function noViolations(page, label) {
  if (!(await page.evaluate(() => 'axe' in window))) await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(async () => (await axe.run(document)).violations.map((v) => `${v.id} ${v.nodes[0].target}`));
  assert.deepEqual(found, [], label);
}

describe('every example', () => {
  for (const file of examples) {
    for (const colorScheme of ['light', 'dark']) {
      test(`${file} ${colorScheme}: axe, no overflow at 320, 768, 1280`, () => open(file, { colorScheme }, async (page) => {
        for (const width of [320, 768, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          assert.equal(overflow, 0, `overflow at ${width}`);
          await noViolations(page, `${width}`);
        }
      }));
    }
  }
});

// Help and error text are 14px by design and are not body text; so is a floating label while it is raised.
// The menu and theme buttons draw an icon: their text is only their name.
describe('body text', () => {
  for (const file of examples) {
    test(`${file}: at least 16px at 320, 768, 1280`, () => open(file, {}, async (page) => {
      for (const width of [320, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const small = await page.$$eval('p, li, label, legend, input:not([type="checkbox"], [type="radio"]), select:not(.rl-visually-hidden), textarea, summary, .rl-button:not([data-rl-size="small"])',
          (all) => all.filter((el) => !el.matches('.rl-help, .rl-error, .rl-float > .rl-label, .rl-menu-button, .rl-theme-button') && parseFloat(getComputedStyle(el).fontSize) < 16).map((el) => el.outerHTML.slice(0, 60)));
        assert.deepEqual(small, [], `${width}`);
      }
    }));
  }
});

describe('tabs', () => {
  const selected = (page) => page.$$eval('#tabs [role=tab]', (tabs) => tabs.map((t) => `${t.getAttribute('aria-selected')}:${t.tabIndex}`));

  test('arrows, Home, End and Space select, with one tab stop', () => open('tabs.html', {}, async (page) => {
    await page.focus('#tab-delivery');
    assert.deepEqual(await selected(page), ['true:0', 'false:-1', 'false:-1']);
    for (const [key, expected] of [['ArrowRight', 'tab-billing'], ['End', 'tab-history'], ['ArrowRight', 'tab-delivery'], ['ArrowLeft', 'tab-history'], ['Home', 'tab-delivery']]) {
      await page.keyboard.press(key);
      assert.equal(await focused(page), expected, key);
      assert.equal(await page.getAttribute(`#${expected}`, 'aria-selected'), 'true', key);
    }
    assert.equal(await page.isVisible('#delivery'), true);
    assert.equal(await page.isVisible('#billing'), false);
    await page.focus('#tab-billing');
    await page.keyboard.press(' ');
    assert.equal(await page.isVisible('#billing'), true);
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'billing');
  }));

  test('arrows follow the writing direction', () => open('tabs.html', {}, async (page) => {
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await page.focus('#tab-delivery');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focused(page), 'tab-billing');
  }));

  test('without JavaScript the links and every panel stay usable', () => open('tabs.html', { javaScriptEnabled: false }, async (page) => {
    for (const id of ['delivery', 'billing', 'history']) assert.equal(await page.isVisible(`#${id}`), true, id);
    assert.equal(await page.$('[role=tab]'), null);
  }));

  test('cleanup restores the original markup', () => open('tabs.html', {}, async (page) => {
    const state = await page.evaluate(async () => {
      const { initTabs } = await import('/packages/ristrel/behavior/index.js');
      const host = document.createElement('div');
      host.innerHTML = '<ul data-rl-tabs><li><a href="#x1">A</a></li><li><a href="#x2">B</a></li></ul><section id="x1">1</section><section id="x2">2</section>';
      document.body.append(host);
      const before = host.innerHTML.replace(/ id="rl-tab-\d+"/g, '');
      initTabs(host)();
      return { before, after: host.innerHTML.replace(/ id="rl-tab-\d+"/g, '') };
    });
    assert.equal(state.after, state.before);
  }));
});

describe('form', () => {
  test('submit marks, describes and focuses invalid controls', () => open('form.html', {}, async (page) => {
    await page.click('button[type=submit]');
    assert.equal(await focused(page), 'name');
    assert.equal(await page.getAttribute('#email', 'aria-invalid'), 'true');
    const described = await page.getAttribute('#email', 'aria-describedby');
    const messages = await page.evaluate((ids) => ids.split(' ').map((id) => document.getElementById(id).textContent), described);
    assert.ok(messages.includes('Enter a full address, such as name@example.com.'), messages.join('|'));
    await noViolations(page, 'invalid state');
  }));

  test('typing a valid value clears the error and keeps the help text linked', () => open('form.html', {}, async (page) => {
    await page.click('button[type=submit]');
    await page.fill('#email', 'site@example.com');
    assert.equal(await page.getAttribute('#email', 'aria-invalid'), null);
    assert.equal(await page.getAttribute('#email', 'aria-describedby'), 'email-help');
  }));

  test('leaving a changed invalid field reports it; an untouched one stays quiet', () => open('form.html', {}, async (page) => {
    await page.focus('#name');
    await page.keyboard.press('Tab');
    assert.equal(await page.getAttribute('#name', 'aria-invalid'), null);
    await page.fill('#email', 'site@');
    await page.keyboard.press('Tab');
    assert.equal(await page.getAttribute('#email', 'aria-invalid'), 'true');
  }));

  test('a valid form submits and reset clears errors', () => open('form.html', {}, async (page) => {
    await page.click('button[type=submit]');
    await page.click('button[type=reset]');
    assert.equal(await page.$('[aria-invalid]'), null);
    await page.fill('#name', 'Ada');
    await page.fill('#email', 'ada@example.com');
    await page.check('#terms');
    const sent = await page.evaluate(() => new Promise((resolve) => {
      document.querySelector('form').addEventListener('submit', (event) => { resolve(!event.defaultPrevented); event.preventDefault(); });
      document.querySelector('button[type=submit]').click();
    }));
    assert.equal(sent, true);
  }));

  test('without JavaScript native validation still blocks submission', () => open('form.html', { javaScriptEnabled: false }, async (page) => {
    const url = page.url();
    await page.click('button[type=submit]');
    assert.equal(page.url(), url);
    assert.equal(await page.getAttribute('form', 'novalidate'), null);
  }));
});

describe('validation messages', () => {
  const messageOf = (page, id) => page.$eval(`#${id}`, (el) => el.closest('.rl-field').querySelector('.rl-error').textContent);

  test('come from the library in English, whatever the browser language', () => open('form.html', { locale: 'es-ES' }, async (page) => {
    await page.$eval('#name', (el) => el.removeAttribute('data-rl-message'));
    await page.click('button[type=submit]');
    assert.equal(await messageOf(page, 'name'), 'Complete this field.');
  }));

  test('per field: data-rl-message, unless the application set a custom validity', () => open('form.html', {}, async (page) => {
    await page.click('button[type=submit]');
    assert.equal(await messageOf(page, 'name'), 'Enter the name for the delivery note.');
    await page.$eval('#name', (el) => el.setCustomValidity('That name is already on another order.'));
    await page.click('button[type=submit]');
    assert.equal(await messageOf(page, 'name'), 'That name is already on another order.');
  }));

  test('defaults can be translated per validity state', () => open('form.html', {}, async (page) => {
    const found = await page.evaluate(async () => {
      const { initValidation } = await import('/packages/ristrel/behavior/index.js');
      const host = document.createElement('div');
      host.innerHTML = '<form data-rl-validate><div class="rl-field"><input class="rl-input" type="email" value="a@" aria-label="x"><span class="rl-error"></span></div><div class="rl-field"><input class="rl-input" required aria-label="y"><span class="rl-error"></span></div><button></button></form>';
      document.body.append(host);
      initValidation(host, { messages: { typeMismatch: 'Formato no válido.' } });
      host.querySelector('button').click();
      return [...host.querySelectorAll('.rl-error')].map((el) => el.textContent);
    });
    assert.deepEqual(found, ['Formato no válido.', 'Complete this field.']);
  }));
});

describe('dialog', () => {
  for (const fallback of [false, true]) {
    test(`keyboard open, Escape and focus return (${fallback ? 'command removed by the test' : 'page as published'})`, { skip: fallback && process.env.OLD_ENGINES ? 'these builds already lack command' : false }, () => open('dialog.html', {}, async (page) => {
      // The older builds prove the fallback in a browser that really lacks the attribute.
      if (process.env.OLD_ENGINES) assert.equal(await page.evaluate(() => 'command' in HTMLButtonElement.prototype), false);
      if (fallback) {
        await page.evaluate(async () => {
          delete HTMLButtonElement.prototype.command;
          const { initInvokers } = await import('/packages/ristrel/behavior/index.js');
          initInvokers();
        });
      }
      await page.focus('#open');
      await page.keyboard.press('Enter');
      assert.equal(await page.$eval('#confirm', (d) => d.matches(':modal') && d.contains(document.activeElement)), true);
      await noViolations(page, 'open dialog');
      // WebKit 18.2 drops an Escape sent right after opening, with or without this library.
      if (process.env.OLD_ENGINES) await page.waitForTimeout(500);
      await page.keyboard.press('Escape');
      assert.equal(await page.$eval('#confirm', (d) => d.open), false);
      assert.equal(await focused(page), 'open');
    }));
  }
});

describe('popover', () => {
  test('keyboard open, tab through items, Escape returns focus', () => open('popover.html', {}, async (page) => {
    await page.focus('#open');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#actions'), true);
    await noViolations(page, 'open popover');
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'Duplicate order');
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#actions'), false);
    assert.equal(await focused(page), 'open');
  }));

  // Anchor positioning is new. Without it the browser centers the popover: the declared limitation.
  test('opens next to its button, or centered without anchor positioning', () => open('popover.html', {}, async (page) => {
    await page.click('#open');
    if (!(await page.evaluate(() => CSS.supports('position-area', 'block-end')))) {
      const box = await page.locator('#actions').boundingBox();
      assert.ok(Math.abs(box.x + box.width / 2 - 640) <= 2, `center ${box.x + box.width / 2}`);
      return;
    }
    const button = await page.locator('#open').boundingBox();
    const panel = await page.locator('#actions').boundingBox();
    assert.ok(Math.abs(panel.y - (button.y + button.height)) <= 12, `gap ${panel.y - button.y - button.height}`);
    assert.ok(Math.abs(panel.x - button.x) <= 2, `offset ${panel.x - button.x}`);
  }));
});

describe('accordion', () => {
  test('Enter and Space toggle, and one section stays open', () => open('accordion.html', {}, async (page) => {
    const state = () => page.$$eval('details', (all) => all.map((d) => d.open));
    await page.focus('summary >> nth=1');
    await page.keyboard.press('Enter');
    assert.deepEqual(await state(), [false, true, false]);
    await page.keyboard.press(' ');
    assert.deepEqual(await state(), [false, false, false]);
  }));
});

describe('theming and modes', () => {
  test('changing a semantic property at runtime reaches components', () => open('screen.html', {}, async (page) => {
    await page.addStyleTag({ content: ':root { --rl-ink: rgb(0, 128, 0); --rl-accent: rgb(128, 0, 128); }' });
    await page.waitForTimeout(100);
    assert.equal(await style(page, '.rl-button[data-rl-emphasis="solid"]', 'backgroundColor'), 'rgb(128, 0, 128)');
    assert.equal(await style(page, '.rl-input', 'color'), 'rgb(0, 128, 0)');
    assert.equal(await style(page, 'body a:not([class])', 'color'), 'rgb(128, 0, 128)');
  }));

  test('the system preference applies and data-rl-theme overrides it on any element', () => open('button.html', { look: 'classic', colorScheme: 'dark' }, async (page) => {
    assert.equal(await style(page, 'body', 'backgroundColor'), 'rgb(24, 25, 28)');
    await page.evaluate(() => { document.querySelector('main').dataset.rlTheme = 'light'; });
    assert.equal(await style(page, 'main', 'backgroundColor'), 'rgb(255, 255, 255)');
  }));

  const chromiumOnly = engine === 'chromium' ? false : 'forced colors can only be emulated in Chromium';
  test('forced colors keep a visible focus ring and a distinct selected tab', { skip: chromiumOnly }, () => open('tabs.html', { forcedColors: 'active' }, async (page) => {
    await page.focus('#tab-delivery');
    await page.keyboard.press('ArrowRight');
    assert.equal(await style(page, '#tab-billing', 'outlineStyle'), 'solid');
    assert.notEqual(await style(page, '#tab-billing', 'backgroundColor'), await style(page, '#tab-delivery', 'backgroundColor'));
  }));

  test('forced colors keep the primary button and the open section apart', { skip: chromiumOnly }, async () => {
    await open('screen.html', { forcedColors: 'active' }, async (page) => {
      assert.notEqual(await style(page, '.rl-button[data-rl-emphasis="solid"]', 'backgroundColor'), await style(page, 'button[type=reset]', 'backgroundColor'));
    });
    await open('accordion.html', { forcedColors: 'active' }, async (page) => {
      const marks = await page.$$eval('.rl-accordion > summary', (all) => all.map((el) => getComputedStyle(el, '::before').content));
      assert.notEqual(marks[0], 'none');
      assert.equal(marks[1], 'none');
    });
  });

  test('reduced motion removes transitions', () => open('button.html', {}, async (page) => {
    assert.equal(await style(page, '.rl-button', 'transitionDuration'), '0s');
  }));

  test('more contrast strengthens lines', (t) => open('button.html', { look: 'classic', contrast: 'more' }, async (page) => {
    if (!(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches))) return t.skip('cannot emulate prefers-contrast here');
    assert.equal(await style(page, '.rl-button', 'borderTopWidth'), '3px');
  }));

  test('logical layout mirrors in right-to-left without another stylesheet', () => open('screen.html', {}, async (page) => {
    const sides = async () => {
      const heading = await page.locator('.rl-section > h2 >> nth=0').boundingBox();
      const body = await page.locator('.rl-section > h2 + * >> nth=0').boundingBox();
      return heading.x < body.x ? 'heading-left' : 'heading-right';
    };
    assert.equal(await sides(), 'heading-left');
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    assert.equal(await sides(), 'heading-right');
  }));

  test('the label column collapses in a narrow container', () => open('screen.html', {}, async (page) => {
    await page.setViewportSize({ width: 390, height: 900 });
    const heading = await page.locator('.rl-section > h2 >> nth=0').boundingBox();
    const body = await page.locator('.rl-section > h2 + * >> nth=0').boundingBox();
    assert.ok(body.y > heading.y + heading.height - 1);
  }));
});

describe('form layout', () => {
  test('controls and fieldsets start on the same column line', () => open('form.html', {}, async (page) => {
    const starts = await page.$$eval('#name, #yard, fieldset, .rl-form > .rl-row', (all) => all.map((el) => el.getBoundingClientRect().x));
    assert.equal(new Set(starts.map(Math.round)).size, 1, starts.join(', '));
  }));
});

describe('surfaces', () => {
  const box = (page, selector) => page.$eval(selector, (el) => {
    const s = getComputedStyle(el);
    return { top: s.borderTopWidth, side: s.borderLeftWidth, bottom: s.borderBottomWidth, radius: s.borderTopLeftRadius, shadow: s.boxShadow, height: el.getBoundingClientRect().height };
  });
  const hex = (rgb) => `#${rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;

  test('a field is a thin outline on a heavy bottom border, not a shadow', () => open('form.html', { look: 'classic' }, async (page) => {
    for (const selector of ['#name', '#yard', '#notes']) {
      const { top, side, bottom, radius, shadow } = await box(page, selector);
      assert.deepEqual({ top, side, bottom, radius, shadow }, { top: '1px', side: '1px', bottom: '3px', radius: '0px', shadow: 'none' }, selector);
    }
    const { height } = await box(page, '#name');
    await page.click('button[type=submit]');
    assert.equal((await box(page, '#name')).bottom, '4px');
    assert.equal((await box(page, '#name')).height, height, 'the invalid edge does not move the layout');
  }));

  for (const colorScheme of ['light', 'dark']) {
    test(`the whole field outline reaches 3:1 (${colorScheme})`, () => open('form.html', { colorScheme }, async (page) => {
      const ground = hex(await style(page, 'body', 'backgroundColor'));
      for (const property of ['borderTopColor', 'borderLeftColor', 'borderRightColor', 'borderBottomColor']) {
        assert.ok(ratio(hex(await style(page, '#name', property)), ground) >= 3, property);
      }
    }));
  }

  for (const colorScheme of ['light', 'dark']) {
    test(`secondary outlines are soft and still reach 3:1 (${colorScheme})`, () => open('button.html', { colorScheme }, async (page) => {
      const ground = await style(page, 'body', 'backgroundColor');
      const outline = await style(page, '.rl-button:not([data-rl-emphasis], [data-rl-tone], :disabled)', 'borderTopColor');
      assert.notEqual(outline, await style(page, 'body', 'color'), 'softer than the text');
      assert.ok(contrast(outline, ground) >= 3, `${outline} on ${ground}`);
    }));

    test(`the field base is soft at rest, accent with focus, 3:1 both ways (${colorScheme})`, () => open('form.html', { colorScheme }, async (page) => {
      const ground = await style(page, 'body', 'backgroundColor');
      const rest = await style(page, '#name', 'borderBottomColor');
      assert.notEqual(rest, await style(page, 'body', 'color'));
      assert.ok(contrast(rest, ground) >= 3, `${rest} on ${ground}`);
      await page.focus('#name');
      const focused = await style(page, '#name', 'borderBottomColor');
      assert.notEqual(focused, rest);
      assert.ok(contrast(focused, ground) >= 3, `${focused} on ${ground}`);
    }));
  }

  test('an accordion header is a ruled row, not a button', () => open('accordion.html', {}, async (page) => {
    const { side, radius } = await box(page, 'summary');
    assert.deepEqual({ side, radius }, { side: '0px', radius: '0px' });
    assert.equal((await box(page, '.rl-accordion')).top, '1px');
  }));
});

describe('joined tabs', () => {
  for (const file of ['tabs.html', 'screen.html']) {
    test(`${file}: the baseline meets the panel, which keeps its heading`, () => open(file, {}, async (page) => {
      const list = await page.locator('[role=tablist]').boundingBox();
      const panel = await page.locator('[role=tabpanel]:visible').boundingBox();
      assert.ok(Math.abs(panel.y - (list.y + list.height)) <= 1, `gap ${panel.y - list.y - list.height}`);
      assert.equal(await page.isVisible('[role=tabpanel]:visible h2'), true);
    }));
  }

  test('the selected tab opens into the panel and the others are not underlined links', () => open('tabs.html', { look: 'classic' }, async (page) => {
    assert.equal(await style(page, '#tab-delivery', 'borderBottomColor'), await style(page, 'body', 'backgroundColor'));
    for (const hover of [false, true]) {
      if (hover) await page.hover('#tab-billing');
      assert.equal(await style(page, '#tab-billing', 'textDecorationLine'), 'none', `hover ${hover}`);
    }
    assert.notEqual(await style(page, '#tab-billing', 'backgroundColor'), await style(page, '#tab-delivery', 'backgroundColor'));
  }));
});

describe('table', () => {
  test('numbers align to the end and a narrow screen scrolls the table, not the page', () => open('table.html', { viewport: { width: 320, height: 700 } }, async (page) => {
    assert.equal(await style(page, 'td.rl-align-end', 'textAlign'), 'end');
    assert.equal(await style(page, 'tbody th', 'textAlign'), 'start');
    assert.equal(await style(page, 'td', 'borderBottomWidth'), '1px');
    assert.equal(await style(page, '[role=region]', 'overflowX'), 'auto');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  }));
});

describe('content and sidebar', () => {
  test('two unequal columns that stack in a narrow container', () => open('sidebar.html', {}, async (page) => {
    const boxes = () => Promise.all(['.rl-sidebar > div', 'aside'].map((selector) => page.locator(selector).boundingBox()));
    const [main, aside] = await boxes();
    assert.ok(aside.x > main.x + main.width && main.width > aside.width * 2);
    await page.setViewportSize({ width: 390, height: 900 });
    const [top, below] = await boxes();
    assert.ok(below.y >= top.y + top.height && below.x === top.x);
  }));
});

describe('notice', () => {
  test('the alert tone uses the alert color for text and rules', () => open('notice.html', { look: 'classic' }, async (page) => {
    const alert = '.rl-notice[data-rl-tone="alert"]';
    assert.equal(await style(page, alert, 'color'), 'rgb(168, 32, 21)');
    assert.equal(await style(page, alert, 'borderTopColor'), 'rgb(168, 32, 21)');
    assert.equal(await style(page, '.rl-notice:not([data-rl-tone])', 'borderTopWidth'), '1px');
  }));
});

describe('skip link', () => {
  test('is hidden until focused, comes first and moves the reading position', () => open('skip.html', {}, async (page) => {
    const width = async () => (await page.locator('.rl-skip').boundingBox()).width;
    assert.ok((await width()) <= 1, 'hidden');
    // WebKit leaves links out of the Tab order by default, so focus is set directly there.
    if (engine === 'webkit') await page.focus('.rl-skip');
    else await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'Skip to content');
    assert.ok((await width()) > 40, 'shown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'first');
  }));
});

describe('navigation', () => {
  test('the current page is bold and not underlined; other links stay underlined', () => open('navigation.html', {}, async (page) => {
    const current = 'nav[aria-label="Documentation"] [aria-current]';
    assert.equal(await style(page, current, 'fontWeight'), '700');
    assert.equal(await style(page, current, 'textDecorationLine'), 'none');
    assert.equal(await style(page, 'nav a:not([aria-current])', 'textDecorationLine'), 'underline');
  }));

  test('the breadcrumb separator is drawn', () => open('navigation.html', {}, async (page) => {
    const content = await page.$eval('.rl-trail li:nth-child(2)', (el) => getComputedStyle(el, '::before').content);
    assert.match(content, /"\/"/);
  }));

  const needsTree = engine === 'chromium' ? false : 'the accessibility tree is read through a Chromium protocol';
  test('the breadcrumb separator is not announced', { skip: needsTree }, () => open('navigation.html', {}, async (page) => {
    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    assert.deepEqual(nodes.filter((node) => !node.ignored && node.name?.value.trim() === '/'), []);
  }));
});

describe('sidebar width', () => {
  test('is set by a custom property and the sidebar can lead', () => open('sidebar.html', {}, async (page) => {
    await page.addStyleTag({ content: '.rl-sidebar { --rl-sidebar-width: 20rem; }' });
    assert.equal(Math.round((await page.locator('aside').boundingBox()).width), 320);
    await page.evaluate(() => document.querySelector('.rl-sidebar').prepend(document.querySelector('aside')));
    const [aside, main] = await Promise.all(['aside', '.rl-sidebar > div'].map((s) => page.locator(s).boundingBox()));
    assert.ok(aside.x < main.x && Math.round(aside.width) === 320);
  }));
});

// WCAG 2.2 ratio of two computed colors, in rgb() or color(srgb) form.
const luminance = (value) => {
  const scale = value.startsWith('color(') ? 1 : 255;
  const [r, g, b] = value.match(/[\d.]+/g).slice(0, 3).map((n) => n / scale).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

describe('states', () => {
  test('a disabled solid button does not look enabled, also under the pointer', () => open('button.html', {}, async (page) => {
    await page.evaluate(() => {
      const [first, second] = [...document.querySelectorAll('.rl-button')];
      for (const button of [first, second]) button.disabled = true;
      first.id = 'off-solid';
      first.setAttribute('data-rl-emphasis', 'solid');
      second.id = 'off-plain';
      second.removeAttribute('data-rl-emphasis');
    });
    const plain = await style(page, '#off-plain', 'backgroundColor');
    assert.equal(await style(page, '#off-solid', 'backgroundColor'), plain);
    await page.hover('#off-solid', { force: true });
    assert.equal(await style(page, '#off-solid', 'backgroundColor'), plain);
  }));

  const fill = (page, selector) => style(page, selector, 'backgroundColor');
  const rgb = (value) => {
    const n = value.match(/[\d.]+/g).slice(0, 3).map(Number);
    return `#${(value.startsWith('color(') ? n.map((v) => v * 255) : n).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  };

  for (const colorScheme of ['light', 'dark']) {
    test(`solid buttons answer to hover and keep 4.5:1 (${colorScheme})`, () => open('button.html', { colorScheme }, async (page) => {
      for (const selector of ['.rl-button[data-rl-emphasis="solid"]:not([data-rl-tone])', '.rl-button[data-rl-emphasis="solid"][data-rl-tone="alert"]']) {
        const rest = await fill(page, selector);
        await page.hover(selector);
        assert.notEqual(await fill(page, selector), rest, selector);
        assert.ok(ratio(rgb(await fill(page, selector)), rgb(await style(page, selector, 'color'))) >= 4.5, selector);
      }
    }));
  }

  test('an outline button has a pressed state and a field a hover state', () => open('form.html', {}, async (page) => {
    const reset = 'button[type=reset]';
    await page.hover(reset);
    const hovered = await fill(page, reset);
    await page.mouse.down();
    assert.notEqual(await fill(page, reset), hovered);
    await page.mouse.up();
    const rest = await style(page, '#name', 'borderTopColor');
    await page.hover('#name');
    assert.notEqual(await style(page, '#name', 'borderTopColor'), rest);
  }));

  test('a component property changes one subtree only', () => open('button.html', { look: 'classic' }, async (page) => {
    await page.evaluate(() => document.querySelector('.rl-section').style.setProperty('--rl-button-radius', '0px'));
    assert.deepEqual(await page.$$eval('.rl-section', (all) => all.slice(0, 2).map((s) => getComputedStyle(s.querySelector('.rl-button')).borderTopLeftRadius)), ['0px', '6px']);
  }));

  test('headings step down clearly from the body text', () => open('screen.html', {}, async (page) => {
    assert.equal(await style(page, 'h1', 'fontSize'), '36px');
    assert.equal(await style(page, 'h2', 'fontSize'), '24px');
  }));

  test('pagination and breadcrumb links are at least 24px both ways', () => open('navigation.html', {}, async (page) => {
    const small = await page.$$eval('nav .rl-row a', (all) => all.filter((a) => Math.min(a.getBoundingClientRect().width, a.getBoundingClientRect().height) < 24).map((a) => a.textContent));
    assert.deepEqual(small, []);
  }));

  test('the current step of a process is marked', () => open('navigation.html', {}, async (page) => {
    assert.equal(await style(page, '[aria-current="step"]', 'fontWeight'), '700');
  }));

  test('the focused skip link covers what is under it', () => open('skip.html', {}, async (page) => {
    await page.focus('.rl-skip');
    const skip = await page.locator('.rl-skip').boundingBox();
    for (const link of await page.locator('header a').all()) {
      const box = await link.boundingBox();
      assert.ok(box.x >= skip.x && box.x + box.width <= skip.x + skip.width && box.y >= skip.y && box.y + box.height <= skip.y + skip.height, JSON.stringify([skip, box]));
    }
  }));
});

// Accent means link, focus, primary and current. Each use also has a shape, so color is never alone.
describe('identity', () => {
  const primary = '.rl-button[data-rl-emphasis="solid"]:not([data-rl-tone])';

  for (const colorScheme of ['light', 'dark']) {
    test(`the primary button is filled with accent and its text keeps 4.5:1 (${colorScheme})`, () => open('screen.html', { colorScheme }, async (page) => {
      const accent = await style(page, 'body a:not([class])', 'color');
      const read = async () => ({ fill: await style(page, primary, 'backgroundColor'), text: await style(page, primary, 'color'), line: await style(page, primary, 'textDecorationLine') });
      const rest = await read();
      assert.equal(rest.fill, accent);
      assert.equal(rest.line, 'none', 'a filled box, not an underlined link');
      await page.hover(primary);
      const hover = await read();
      await page.mouse.down();
      const pressed = await read();
      await page.mouse.move(0, 0);
      await page.mouse.up();
      for (const { fill, text } of [rest, hover, pressed]) assert.ok(contrast(text, fill) >= 4.5, `${text} on ${fill}`);
    }));

    test(`the selected tab keeps its shape and adds an accent mark (${colorScheme})`, () => open('tabs.html', { look: 'classic', colorScheme }, async (page) => {
      const read = (id) => page.$eval(id, (el) => {
        const s = getComputedStyle(el);
        return { top: parseFloat(s.borderTopWidth), mark: s.borderTopColor, side: s.borderLeftColor, fill: s.backgroundColor };
      });
      const [on, off] = [await read('#tab-delivery'), await read('#tab-billing')];
      assert.ok(on.top >= 4 && on.top > off.top, 'thicker than the others without any color');
      assert.notEqual(on.side, off.side, 'outlined, the others are not');
      assert.ok(contrast(on.mark, on.fill) >= 3, `${on.mark} on ${on.fill}`);
      assert.notEqual(on.mark, on.side);
    }));

    test(`the open section has an accent mark at its start and stays aligned (${colorScheme})`, () => open('accordion.html', { look: 'classic', colorScheme }, async (page) => {
      await page.mouse.move(0, 0);
      const [open, closed] = await page.$$eval('.rl-accordion > summary', (all) => all.map((el) => {
        const mark = getComputedStyle(el, '::before');
        return { content: mark.content, width: parseFloat(mark.borderLeftWidth), mark: mark.borderLeftColor, fill: getComputedStyle(el).backgroundColor, x: el.getBoundingClientRect().x, padding: getComputedStyle(el).paddingLeft };
      }));
      assert.equal(open.width, 3);
      assert.ok(contrast(open.mark, open.fill) >= 3, `${open.mark} on ${open.fill}`);
      assert.equal(closed.content, 'none', 'no mark on a closed section');
      assert.deepEqual([open.x, open.padding], [closed.x, closed.padding], 'nothing shifts');
    }));
  }
});

describe('the CommonJS build', () => {
  test('behaves like the module', () => open('popover.html', {}, async (page) => {
    const roles = await page.evaluate(async () => {
      const module = { exports: {} };
      new Function('module', await (await fetch('/packages/ristrel/dist/behavior.cjs')).text())(module);
      document.body.insertAdjacentHTML('beforeend', '<div id="box"><ul data-rl-tabs><li><a href="#one">One</a></li></ul><div id="one">1</div></div>');
      const stop = module.exports.init(document.getElementById('box'));
      const on = document.querySelector('#box a').getAttribute('role');
      stop();
      return [Object.keys(module.exports).sort().join(), on, document.querySelector('#box a').getAttribute('role')];
    });
    assert.deepEqual(roles, [['init', ...MODULES.filter((name) => name !== 'emit').map((name) => ({ toast: 'toast', tooltip: 'initTooltips' })[name] ?? `init${name[0].toUpperCase()}${name.slice(1)}`)].sort().join(), 'tab', null]);
  }));
});

describe('drawer', () => {
  test('is a full-height modal on the end side, mirrored in right-to-left', () => open('drawer.html', {}, async (page) => {
    await page.focus('#open');
    await page.keyboard.press('Enter');
    assert.equal(await page.$eval('#filters', (d) => d.matches(':modal') && d.contains(document.activeElement)), true);
    await noViolations(page, 'open drawer');
    let box = await page.locator('#filters').boundingBox();
    assert.deepEqual([Math.round(box.x + box.width), Math.round(box.height)], [1280, 900]);
    if (process.env.OLD_ENGINES) await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    assert.equal(await focused(page), 'open');
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await page.click('#open');
    box = await page.locator('#filters').boundingBox();
    assert.equal(Math.round(box.x), 0);
    await page.setViewportSize({ width: 320, height: 600 });
    box = await page.locator('#filters').boundingBox();
    assert.ok(box.width <= 320 - 32, `${box.width}`);
  }));
});

// Inside a menu container actions are rows: fill and side mark say which one is under the pointer or focus.
describe('menu rows', () => {
  const items = '.rl-popover li > .rl-button';
  const look = (page) => page.$$eval('.rl-popover li > .rl-button', (all) => all.map((el) => {
    const s = getComputedStyle(el);
    return { height: el.getBoundingClientRect().height, top: parseFloat(s.borderTopWidth), weight: s.fontWeight, color: s.color, decoration: s.textDecorationLine };
  }));
  const opened = (options, run) => open('popover.html', options, async (page) => {
    await page.click('#open');
    await run(page);
  });

  test('rows have no outline, one weight, one color and room to be hit', () => opened({}, async (page) => {
    const rows = await look(page);
    assert.ok(rows.length >= 3);
    for (const row of rows) {
      assert.equal(row.top, 0);
      assert.ok(row.height >= 24, `${row.height}`);
      assert.equal(row.weight, '400');
      assert.equal(row.color, rows[0].color);
    }
  }));

  for (const scheme of ['light', 'dark']) {
    test(`hover shows a fill and a side mark with 3:1 contrast, ${scheme}`, () => opened({ colorScheme: scheme }, async (page) => {
      const read = () => page.$eval('.rl-popover li > .rl-button', (el) => {
        const s = getComputedStyle(el);
        return { fill: s.backgroundColor, mark: s.borderInlineStartColor, width: parseFloat(s.borderInlineStartWidth) };
      });
      await page.mouse.move(0, 0);
      await page.$eval('.rl-popover li > .rl-button', (el) => el.blur());
      const rest = await read();
      await page.hover(`${items} >> nth=0`);
      await page.waitForTimeout(250);
      const over = await read();
      assert.notEqual(over.fill, rest.fill);
      assert.notEqual(over.mark, rest.mark);
      assert.ok(over.width >= 3);
      assert.ok(contrast(over.mark, over.fill) >= 3, `${over.mark} on ${over.fill}`);
    }));

    test(`keyboard focus draws a ring inside the row with 3:1 contrast, ${scheme}`, () => open('popover.html', { colorScheme: scheme }, async (page) => {
      // Reached by keyboard only: script focus after a click draws no ring outside Chromium.
      await page.focus('#open');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.waitForTimeout(250);
      const ring = await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement);
        return { item: document.activeElement.textContent.trim(), style: s.outlineStyle, color: s.outlineColor, width: parseFloat(s.outlineWidth), offset: parseFloat(s.outlineOffset), fill: s.backgroundColor };
      });
      assert.equal(ring.item, 'Print order');
      assert.equal(ring.style, 'solid');
      assert.ok(ring.offset <= -ring.width, 'inside the row, so the box never clips it');
      assert.ok(contrast(ring.color, ring.fill) >= 3, `${ring.color} on ${ring.fill}`);
    }));
  }

  test('a button that opens a menu shows that it does', () => open('popover.html', {}, async (page) => {
    assert.notEqual(await page.$eval('#open', (el) => getComputedStyle(el, '::after').content), 'none');
  }));
});

describe('density and accordion', () => {
  test('controls are 36px so a form shows more without smaller text', () => open('screen.html', { look: 'classic' }, async (page) => {
    const height = (selector) => page.$eval(selector, (el) => el.getBoundingClientRect().height);
    assert.equal(await height('input.rl-input'), 36);
    assert.equal(await height('button[type=submit]'), 36);
    assert.equal(await style(page, 'body', 'fontSize'), '16px');
  }));

  test('the open item is filled and every header has a mark at its end', () => open('accordion.html', { look: 'classic' }, async (page) => {
    await page.mouse.move(0, 0);
    const [first, second] = await page.$$eval('.rl-accordion > summary', (all) => all.map((el) => ({
      fill: getComputedStyle(el).backgroundColor, mark: getComputedStyle(el, '::after').content, turn: getComputedStyle(el, '::after').transform,
    })));
    assert.notEqual(first.fill, second.fill);
    assert.notEqual(second.mark, 'none');
    assert.notEqual(first.turn, second.turn);
  }));
});

describe('defects found by the marketing page diagnosis', () => {
  test('links in a vertical list inside nav are at least 32px tall, so their targets do not crowd', () => open('nav.html', {}, async (page) => {
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<nav id="probe" aria-label="Probe"><ul class="rl-stack rl-gap-1"><li><a href="#a">One</a></li><li><a href="#b">Two</a></li></ul></nav>'));
    const heights = await page.$$eval('#probe a', (links) => links.map((link) => link.getBoundingClientRect().height));
    for (const height of heights) assert.ok(height >= 32, `link is ${height}px tall`);
  }));

  test('a button inside a group takes its radius from --rl-radius-field, like the fields beside it', () => open('nav.html', { look: 'classic' }, async (page) => {
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="rl-group" id="probe"><input class="rl-input" aria-label="Probe"><button class="rl-button" type="button">Go</button></div>'));
    const corner = () => page.$eval('#probe .rl-button', (button) => getComputedStyle(button).borderTopRightRadius);
    assert.equal(await corner(), '0px', 'default: square, as before');
    await page.evaluate(() => document.documentElement.style.setProperty('--rl-radius-field', '10px'));
    assert.equal(await corner(), '10px');
    assert.equal(await page.$eval('#probe .rl-button', (button) => getComputedStyle(button).borderTopLeftRadius), '0px', 'the joined edge stays square');
  }));
});

describe('what the documentation says about layers and columns', () => {
  const user = '@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities, rl.user; @layer rl.user { .rl-button { background-color: rgb(1, 2, 3); } }';

  test('a rule in rl.user beats the library even when it is loaded before it', () => open('button.html', {}, async (page) => {
    await page.evaluate((css) => { const style = document.createElement('style'); style.textContent = css; document.head.prepend(style); }, user);
    assert.equal(await page.$eval('.rl-button', (button) => getComputedStyle(button).backgroundColor), 'rgb(1, 2, 3)');
  }));

  test('a rule outside any layer beats the library without raising specificity', () => open('button.html', {}, async (page) => {
    await page.evaluate(() => { const style = document.createElement('style'); style.textContent = '.rl-button { background-color: rgb(4, 5, 6); }'; document.head.append(style); });
    assert.equal(await page.$eval('.rl-button', (button) => getComputedStyle(button).backgroundColor), 'rgb(4, 5, 6)');
  }));

  test('four columns need 68.5rem: a page of 1280 px holds them and one of 1100 px holds three; a smaller minimum gives four', () => open('grid.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<main class="rl-page" id="probe"><ul class="rl-grid" data-rl-columns="4"><li>1</li><li>2</li><li>3</li><li>4</li></ul></main>'));
    const columns = () => page.$eval('#probe .rl-grid', (grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
    assert.equal(await columns(), 4);
    await page.setViewportSize({ width: 1100, height: 900 });
    assert.equal(await columns(), 3);
    await page.evaluate(() => document.getElementById('probe').style.setProperty('--rl-grid-column-min', '12rem'));
    assert.equal(await columns(), 4);
  }));
});

describe('primitives', () => {
  test('data-rl-anchor="end" pushes an item to the bottom of a stack, so panels of equal height have their buttons on one line', () => open('primitives.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const panels = await page.$$eval('#plans ~ ul > li', (all) => all.map((el) => Math.round(el.getBoundingClientRect().height)));
    assert.equal(new Set(panels).size, 1, 'equal heights');
    const bottoms = await page.$$eval('#plans ~ ul [data-rl-anchor] .rl-button', (all) => all.map((el) => Math.round(el.getBoundingClientRect().bottom)));
    assert.equal(new Set(bottoms).size, 1, 'one line');
    const short = await page.$eval('#plans ~ ul > li:first-child', (el) => { const p = el.querySelector('p:not([data-rl-anchor])').getBoundingClientRect(); const b = el.querySelector('.rl-button').getBoundingClientRect(); return b.top - p.bottom; });
    assert.ok(short > 24, 'the free space is above the action');
  }));

  test('data-rl-fill="plane" gives a band the plane color, and a theme override changes it', () => open('primitives.html', { colorScheme: 'light' }, async (page) => {
    assert.equal(await style(page, '[data-rl-fill="plane"]', 'backgroundColor'), await page.evaluate(() => { const probe = document.createElement('i'); probe.style.background = 'var(--rl-plane)'; document.body.append(probe); const c = getComputedStyle(probe).backgroundColor; probe.remove(); return c; }));
  }));

  const box = (page, selector) => page.$eval(selector, (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; });
  const near = (actual, expected, label, tolerance = 0.6) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} against ${expected}`);

  test('a band spans the window and its content lines up with a page of the same width', () => open('primitives.html', {}, async (page) => {
    for (const width of [360, 900, 1280, 1900]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => { document.getElementById('probe')?.remove(); document.body.insertAdjacentHTML('beforeend', '<main class="rl-page" id="probe"><div id="probe-text">x</div></main>'); });
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      near((await box(page, '#top')).left, (await box(page, '#probe-text')).left, `content edge at ${width}`);
      near((await box(page, '#top')).width, (await box(page, '#probe-text')).width, `content width at ${width}`);
      near((await box(page, 'section.rl-band')).width, clientWidth, `band width at ${width}`);
    }
  }));

  test('display type is fluid between 2.25rem and 4.25rem', () => open('primitives.html', {}, async (page) => {
    const size = async (width) => { await page.setViewportSize({ width, height: 900 }); return parseFloat(await style(page, '.rl-display', 'fontSize')); };
    near(await size(320), 36, 'smallest');
    near(await size(768), 46.7, 'in between', 0.2);
    near(await size(1900), 68, 'largest');
  }));

  test('rl-center centers a block at the measure of prose', () => open('primitives.html', {}, async (page) => {
    const { left, right, width } = await box(page, '#narrow ~ .rl-center, .rl-center.rl-stack');
    const view = await page.evaluate(() => document.documentElement.clientWidth);
    near(left, view - right, 'equal margins', 1);
    assert.ok(width <= 70 * 16 + 1, `wider than 70ch: ${width}px`);
  }));

  test('data-rl-width narrows the column of a band to 44rem', () => open('primitives.html', {}, async (page) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    const form = await box(page, '#shapes ~ form');
    near(form.width, 44 * 16 - 2 * 16, 'narrow content width');
  }));

  test('data-rl-shape rounds buttons and fields, keeps a text area from turning into an oval, and the group follows', () => open('primitives.html', { look: 'classic' }, async (page) => {
    assert.equal(await style(page, '.rl-group > .rl-button', 'borderTopRightRadius'), '999px');
    assert.equal(await style(page, '.rl-group > .rl-input', 'borderTopLeftRadius'), '999px');
    assert.equal(await style(page, 'textarea', 'borderTopLeftRadius'), '12px');
    assert.equal(await style(page, '.rl-group > .rl-input', 'borderTopRightRadius'), '0px', 'the joined edge stays square');
    await page.evaluate(() => document.querySelector('[data-rl-shape]').removeAttribute('data-rl-shape'));
    assert.equal(await style(page, '.rl-group > .rl-button', 'borderTopRightRadius'), '0px', 'without the attribute: square, as in the main stylesheet');
  }));

  test('portrait ratios give the box its shape', () => open('primitives.html', {}, async (page) => {
    for (const [ratio, expected] of [['3x4', 3 / 4], ['4x5', 4 / 5], ['2x3', 2 / 3]]) {
      const { width, height } = await box(page, `.rl-ratio[data-rl-ratio="${ratio}"]`);
      near(width / height, expected, ratio, 0.01);
    }
  }));

  test('data-rl-align="end" puts the shorter item on the bottom edge of the taller one', () => open('primitives.html', {}, async (page) => {
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="rl-row" data-rl-align="end" id="row"><div id="tall" style="block-size:80px">a</div><div id="short" style="block-size:20px">b</div></div>'));
    near((await box(page, '#short')).bottom, (await box(page, '#tall')).bottom, 'bottoms');
  }));

  test('a rule of the project outside any layer changes the display size without a longer selector', () => open('primitives.html', {}, async (page) => {
    await page.evaluate(() => { const css = document.createElement('style'); css.textContent = '.rl-display { font-size: 20px; }'; document.head.append(css); });
    assert.equal(await style(page, '.rl-display', 'fontSize'), '20px');
  }));

  test('without the primitives file the pieces do nothing and nothing breaks', () => open('primitives.html', {}, async (page) => {
    await page.evaluate(() => document.querySelector('link[href*="primitives"]').remove());
    assert.equal(await style(page, '.rl-display', 'fontSize'), '36px', 'a heading keeps its size from the main stylesheet');
    assert.equal(await style(page, 'section.rl-band', 'display'), 'block');
  }));
});

describe('labels: badge, pill and rating', () => {
  const chromiumOnly = engine === 'chromium' ? false : 'forced colors can only be emulated in Chromium';
  const rgb = (page, selector, property = 'backgroundColor') => style(page, selector, property);
  const starPath = readFileSync(new URL('../packages/ristrel-icons/dist/svg/star.svg', import.meta.url), 'utf8').match(/ d="([^"]+)"/)[1];

  test('a badge is a small boxed label; the tones change the fill, and the text keeps 4.5:1 on it', () => open('labels.html', { look: 'classic' }, async (page) => {
    const ratio = (a, b) => { const l = (c) => c.match(/\d+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); const [lo, hi] = [l(a), l(b)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
    const fills = new Set();
    for (const tone of ['', '[data-rl-tone="accent"]', '[data-rl-tone="alert"]']) {
      const selector = `.rl-badge${tone}`;
      const [bg, fg] = [await rgb(page, selector), await rgb(page, selector, 'color')];
      fills.add(bg);
      assert.ok(ratio(bg, fg) >= 4.5, `${selector}: ${ratio(bg, fg).toFixed(2)}`);
    }
    assert.equal(fills.size, 3);
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<p>Status <span class="rl-badge" id="inline">Open</span></p>'));
    assert.equal(await style(page, '#inline', 'display'), 'inline-block');
    assert.equal(await style(page, '.rl-badge', 'borderTopLeftRadius'), '0px', 'Plano: square');
    assert.equal(await style(page, '.rl-badge', 'fontSize'), '14px');
  }));

  test('a badge keeps a border in forced colors, so its shape does not depend on the fill', { skip: chromiumOnly }, () => open('labels.html', { forcedColors: 'active' }, async (page) => {
    assert.notEqual(await style(page, '.rl-badge[data-rl-tone="accent"]', 'borderTopWidth'), '0px');
  }));

  test('a pill is fully rounded and at least 32px tall, as a button, a link and a plain label', () => open('labels.html', {}, async (page) => {
    for (const selector of ['button.rl-pill', 'a.rl-pill', 'span.rl-pill']) {
      const { height, radius } = await page.$eval(selector, (el) => ({ height: el.getBoundingClientRect().height, radius: getComputedStyle(el).borderTopLeftRadius }));
      assert.ok(height >= 32, `${selector} ${height}`);
      assert.equal(radius, '999px', selector);
    }
  }));

  test('a pressed or current pill is filled, an unpressed one is not, and the label stays readable', () => open('labels.html', {}, async (page) => {
    const on = await rgb(page, 'button[aria-pressed="true"]');
    const off = await rgb(page, 'button[aria-pressed="false"]');
    assert.notEqual(on, off);
    assert.equal(await rgb(page, 'a[aria-current]'), on);
    assert.notEqual(await rgb(page, 'button[aria-pressed="true"]', 'color'), await rgb(page, 'button[aria-pressed="false"]', 'color'));
  }));

  test('a pill shows keyboard focus', () => open('labels.html', {}, async (page) => {
    await page.focus('button.rl-pill');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.notEqual(await style(page, 'button.rl-pill', 'outlineStyle'), 'none');
  }));

  test('a rating is five stars wide and fills by its value', () => open('labels.html', {}, async (page) => {
    const widthOf = (selector) => page.$eval(selector, (el) => el.getBoundingClientRect().width);
    const size = await page.$eval('.rl-rating', (el) => parseFloat(getComputedStyle(el).blockSize));
    assert.ok(Math.abs((await widthOf('.rl-rating')) - size * 5) < 1, 'five stars of its height');
    const filled = (value) => page.$eval(`.rl-rating[data-rl-value="${value}"]`, (el) => parseFloat(getComputedStyle(el, '::before').width) / el.getBoundingClientRect().width);
    assert.ok(Math.abs((await filled('4.5')) - 0.9) < 0.01);
    assert.ok(Math.abs((await filled('2')) - 0.4) < 0.01);
    await page.evaluate(() => { for (const value of ['0', '5']) document.body.insertAdjacentHTML('beforeend', `<span class="rl-rating" id="v${value}" role="img" aria-label="x" data-rl-value="${value}"></span>`); });
    const pct = (id) => page.$eval(id, (el) => parseFloat(getComputedStyle(el, '::before').width) / el.getBoundingClientRect().width);
    assert.equal(await pct('#v0'), 0);
    assert.ok(Math.abs((await pct('#v5')) - 1) < 0.01);
  }));

  test('the stars are drawn from the star icon of the icon package', () => {
    const css = readFileSync(new URL('../packages/ristrel/css/labels.css', import.meta.url), 'utf8');
    assert.ok(css.includes(starPath), 'the path of star is in labels.css');
  });

  test('a rating draws an empty star and a full one differently, in forced colors too', { skip: chromiumOnly }, () => open('labels.html', { forcedColors: 'active' }, async (page) => {
    const [empty, full] = await page.$eval('.rl-rating', (el) => [getComputedStyle(el, '::after').maskImage, getComputedStyle(el, '::before').maskImage]);
    assert.notEqual(empty, 'none');
    assert.notEqual(full, 'none');
    assert.notEqual(empty, full);
    assert.notEqual(await page.$eval('.rl-rating', (el) => getComputedStyle(el, '::before').backgroundColor), 'rgba(0, 0, 0, 0)');
  }));

  test('the primitives file is not needed: a pill is round without it', () => open('labels.html', {}, async (page) => {
    await page.evaluate(() => document.querySelector('link[href*="primitives"]').remove());
    assert.equal(await style(page, 'button.rl-pill', 'borderTopLeftRadius'), '999px');
  }));
});

describe('optional surfaces file', () => {
  // The machine may ask for reduced transparency (Windows does when its transparency effects are off), so each test sets the preference it needs.
  const transparency = async (page, value) => {
    if (engine !== 'chromium') return;
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value }] });
  };
  // Firefox and WebKit cannot emulate the preference and read it from the system: when it is on, the solid panel is what has to show.
  const system = (page) => page.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches);
  const mixOver = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
  const lum = (c) => c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [lo, hi] = [lum(a), lum(b)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
  const parse = (css) => css.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => (css.startsWith('color(') ? Math.round(v * 255) : v));
  const alphaOf = (css) => parseFloat(css.match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? '1');

  test('a surface is a bordered panel with padding, square in Plano, and it takes its radius from data-rl-shape', () => open('surfaces.html', { look: 'classic' }, async (page) => {
    assert.equal(await style(page, '.rl-surface', 'borderTopLeftRadius'), '0px');
    assert.notEqual(await style(page, '.rl-surface', 'borderTopWidth'), '0px');
    assert.notEqual(await style(page, '.rl-surface', 'paddingTop'), '0px');
    assert.equal(await style(page, '[data-rl-shape="large"].rl-surface', 'borderTopLeftRadius'), '12px');
  }));

  test('elevation 0 to 3 adds a shadow that grows, and none means no shadow', () => open('surfaces.html', { look: 'classic' }, async (page) => {
    assert.equal(await style(page, '.rl-surface:not([data-rl-elevation])', 'boxShadow'), 'none');
    const blur = (value) => page.$eval(`[data-rl-elevation="${value}"]`, (el) => parseFloat(getComputedStyle(el).boxShadow.match(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/)[3]));
    assert.ok(await blur('1') < await blur('2'));
    assert.ok(await blur('2') < await blur('3'));
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="e0" data-rl-elevation="0"></div>'));
    assert.equal(await style(page, '#e0', 'boxShadow'), 'none');
  }));

  test('elevation works on any element, not only on a surface', () => open('surfaces.html', {}, async (page) => {
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button class="rl-button" id="b" data-rl-elevation="2">x</button>'));
    assert.notEqual(await style(page, '#b', 'boxShadow'), 'none');
  }));

  test('glass is translucent and blurs what is behind it, and the text on it passes 4.5:1 over the worst background', () => open('surfaces.html', {}, async (page) => {
    await transparency(page, 'no-preference');
    const glass = '[data-rl-surface="glass"]';
    if (await system(page)) return assert.equal(await page.$eval(glass, (el) => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter || 'none'), 'none', 'the system asks for reduced transparency');
    assert.match(await page.$eval(glass, (el) => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter || ''), /blur/);
    const bg = parse(await style(page, glass, 'backgroundColor'));
    const alpha = alphaOf(await style(page, glass, 'backgroundColor'));
    assert.ok(alpha < 1 && alpha >= 0.75, `alpha ${alpha}`);
    for (const behind of [[0, 0, 0], [255, 255, 255]]) {
      const under = mixOver(bg, alpha, behind);
      for (const text of ['color']) assert.ok(contrast(parse(await style(page, glass, text)), under) >= 4.5, `behind ${behind}`);
    }
  }));

  test('glass is worst-case readable in dark mode too', () => open('surfaces.html', { colorScheme: 'dark' }, async (page) => {
    await transparency(page, 'no-preference');
    const glass = '[data-rl-surface="glass"]';
    if (await system(page)) return;
    const raw = await style(page, glass, 'backgroundColor');
    const alpha = alphaOf(raw);
    for (const behind of [[0, 0, 0], [255, 255, 255]]) assert.ok(contrast(parse(await style(page, glass, 'color')), mixOver(parse(raw), alpha, behind)) >= 4.5, `behind ${behind}`);
  }));

  test('glass becomes a solid panel without blur when transparency is reduced', { skip: engine === 'chromium' ? false : 'only Chromium can emulate the preference' }, () => open('surfaces.html', {}, async (page) => {
    await transparency(page, 'reduce');
    assert.equal(await style(page, '[data-rl-surface="glass"]', 'backdropFilter'), 'none');
    assert.match(await style(page, '[data-rl-surface="glass"]', 'backgroundColor'), /^rgb\(/);
  }));

  test('glass has a solid fallback for reduced transparency and for engines that cannot blur', () => {
    // Neither can be switched on in every engine, so the rules themselves are checked.
    const css = readFileSync(new URL('../packages/ristrel/css/surfaces.css', import.meta.url), 'utf8');
    assert.match(css, /@media \(prefers-reduced-transparency: reduce\)[^}]*\{[^}]*data-rl-surface="glass"[^}]*backdrop-filter: none/s);
    assert.match(css, /@supports not \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\)/);
  });

  test('glass is a solid panel with a border in forced colors', { skip: engine === 'chromium' ? false : 'forced colors can only be emulated in Chromium' }, () => open('surfaces.html', { forcedColors: 'active' }, async (page) => {
    assert.equal(await style(page, '[data-rl-surface="glass"]', 'backdropFilter'), 'none');
    assert.notEqual(await style(page, '[data-rl-surface="glass"]', 'borderTopWidth'), '0px');
  }));

  test('the surface file works without the primitives file', () => open('surfaces.html', {}, async (page) => {
    await page.evaluate(() => document.querySelector('link[href*="primitives"]').remove());
    assert.equal(await style(page, '[data-rl-shape="large"].rl-surface', 'borderTopLeftRadius'), '12px');
  }));
});

describe('optional overlay file', () => {
  const mixOver = (fg, alpha, bg) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
  const lum = (c) => c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [lo, hi] = [lum(a), lum(b)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
  const parse = (css) => css.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => (css.startsWith('color(') ? Math.round(v * 255) : v));
  const rect = (page, selector) => page.$eval(selector, (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const scrimOf = (page, selector) => page.$eval(selector, (el) => { const s = getComputedStyle(el, '::after'); return { content: s.content, image: s.backgroundImage, color: s.backgroundColor }; });

  test('a picture inside rl-media fills the box and crops instead of stretching', () => open('overlay.html', {}, async (page) => {
    const box = await rect(page, '#plain');
    const img = await rect(page, '#plain > img');
    assert.ok(Math.abs(img.w - box.w) < 1 && Math.abs(img.h - box.h) < 1, 'the picture covers the box');
    assert.equal(await style(page, '#plain > img', 'objectFit'), 'cover');
  }));

  test('the box keeps a minimum height when the picture is short', () => open('overlay.html', {}, async (page) => {
    assert.ok((await rect(page, '#plain')).h >= 320 - 1);
  }));

  test('the layer sits over the picture, and the content over the scrim', () => open('overlay.html', {}, async (page) => {
    const hit = await page.evaluate(() => { document.querySelector('#dark').scrollIntoView({ block: 'center' }); const o = document.querySelector('#dark .rl-overlay h2').getBoundingClientRect(); return document.elementFromPoint(o.x + 4, o.y + o.height / 2).closest('.rl-overlay') !== null; });
    assert.ok(hit, 'the heading is what is hit');
    assert.notEqual((await scrimOf(page, '#dark')).content, 'none');
  }));

  test('no scrim attribute means no scrim', () => open('overlay.html', {}, async (page) => {
    assert.equal((await scrimOf(page, '#plain')).content, 'none');
  }));

  test('the layer text passes 4.5:1 over the worst picture, with a dark and a light scrim', () => open('overlay.html', {}, async (page) => {
    for (const [id, behind] of [['#dark', [[255, 255, 255], [0, 0, 0]]], ['#light', [[255, 255, 255], [0, 0, 0]]]]) {
      const scrim = await scrimOf(page, id);
      const rgba = parse(scrim.color);
      const alpha = parseFloat(scrim.color.match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? '1');
      const text = parse(await style(page, `${id} .rl-overlay`, 'color'));
      for (const under of behind) assert.ok(contrast(text, mixOver(rgba, alpha, under)) >= 4.5, `${id} over ${under}`);
    }
  }));

  test('the bottom scrim is a gradient that ends as strong as the flat one', () => open('overlay.html', {}, async (page) => {
    const flat = parseFloat((await scrimOf(page, '#dark')).color.match(/[,/]\s*([\d.]+)\)$/)[1]);
    const gradient = (await scrimOf(page, '#bottom')).image;
    assert.match(gradient, /linear-gradient/);
    const stops = [...gradient.matchAll(/rgba?\([^)]*\)/g)].map((m) => parseFloat(m[0].match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? '1'));
    assert.equal(stops.at(-1), flat);
    assert.equal(stops[0], 0);
  }));

  test('the layer is a plain box with the system colors in forced colors, and the scrim goes away', { skip: engine === 'chromium' ? false : 'forced colors can only be emulated in Chromium' }, () => open('overlay.html', { forcedColors: 'active' }, async (page) => {
    assert.equal(await page.$eval('#dark', (el) => getComputedStyle(el, '::after').display), 'none');
    assert.notEqual(await style(page, '#dark .rl-overlay', 'backgroundColor'), 'rgba(0, 0, 0, 0)');
  }));

  test('a scroll row scrolls sideways, snaps, and keeps its items at the declared width', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    assert.equal(await style(page, '.rl-scroll-row', 'overflowX'), 'auto');
    assert.match(await style(page, '.rl-scroll-row', 'scrollSnapType'), /^x/);
    assert.equal(await style(page, '.rl-scroll-row', 'listStyleType'), 'none');
    assert.ok(await page.$eval('.rl-scroll-row', (el) => el.scrollWidth > el.clientWidth), 'it overflows its own box');
    assert.equal((await rect(page, '.rl-scroll-row > li')).w, 256);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, 'the page does not');
  }));

  test('the keyboard scrolls a scroll row once it has focus', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await page.focus('.rl-scroll-row');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('.rl-scroll-row').scrollLeft > 0);
  }));

  test('glass over a picture blurs it: the sharp edge behind the panel is softer than outside it', () => open('overlay.html', {}, async (page) => {
    if (engine === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }] });
    if (await page.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches)) return;
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const sharp = await page.evaluate(async (data) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data.png}`)).blob());
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      const jump = (y, x0, x1) => { const row = ctx.getImageData(x0, y, x1 - x0, 1).data; let max = 0; for (let i = 4; i < row.length; i += 4) max = Math.max(max, Math.abs(row[i] - row[i - 4])); return max; };
      return { outside: jump(data.outsideY, data.x0, data.x1), inside: jump(data.insideY, data.x0, data.x1) };
    }, await (async () => {
      await page.$eval('#glass-demo', (el) => el.scrollIntoView({ block: 'center' }));
      const area = await page.evaluate(() => { const m = document.querySelector('#glass-demo').getBoundingClientRect(); const g = document.querySelector('#glass-demo [data-rl-surface="glass"]').getBoundingClientRect(); return { x0: Math.round(g.x), x1: Math.round(g.right) - 1, insideY: Math.round(g.y + g.height / 2), outsideY: Math.round(m.y + 8), mx: m.x, my: m.y, mw: m.width, mh: m.height }; });
      const png = (await page.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 900 } })).toString('base64');
      return { ...area, png };
    })());
    assert.ok(sharp.outside > 150, `the picture has a sharp edge (${sharp.outside})`);
    assert.ok(sharp.inside < sharp.outside / 2, `behind the glass the edge is soft (${sharp.inside} against ${sharp.outside})`);
  }));

  test('the media file works without the primitives file', () => open('overlay.html', {}, async (page) => {
    await page.evaluate(() => document.querySelector('link[href*="primitives"]')?.remove());
    assert.equal(await style(page, '#plain > img', 'objectFit'), 'cover');
    assert.equal(await style(page, '.rl-scroll-row', 'overflowX'), 'auto');
  }));
});

describe('optional themes file', () => {
  const themes = JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/themes.json', import.meta.url), 'utf8'));
  const slugs = Object.keys(themes);
  const hexOf = (css) => `#${css.match(/[\d.]+/g).slice(0, 3).map((v) => (css.startsWith('color(') ? Math.round(v * 255) : Number(v)).toString(16).padStart(2, '0')).join('')}`;
  const section = (slug) => `[data-rl-look="${slug}"]`;
  // Reads a role as the section sees it, by painting a probe inside it.
  const probe = (page, slug, text, surface) => page.$eval(section(slug), (el, [a, b]) => {
    const node = document.createElement('span');
    node.style.cssText = `color: var(--rl-${a}); background: var(--rl-${b}); position: absolute`;
    el.append(node);
    const s = getComputedStyle(node);
    const out = [s.color, s.backgroundColor];
    node.remove();
    return out;
  }, [text, surface]);

  for (const colorScheme of ['light', 'dark']) {
    test(`every theme keeps 4.5:1 for text, accent and alert on ground, plane and raised (${colorScheme})`, () => open('themes.html', { colorScheme }, async (page) => {
      for (const slug of slugs) {
        for (const text of ['ink', 'ink-soft', 'accent', 'alert']) for (const surface of ['ground', 'plane', 'raised']) {
          const [fg, bg] = await probe(page, slug, text, surface);
          assert.ok(contrast(fg, bg) >= 4.5, `${slug} ${text} on ${surface}`);
        }
      }
    }));

    test(`the solid button keeps 4.5:1 at rest, on hover and pressed in every theme (${colorScheme})`, () => open('themes.html', { colorScheme }, async (page) => {
      for (const slug of slugs) {
        const button = `${section(slug)} [data-rl-emphasis="solid"]`;
        await page.$eval(button, (el) => el.scrollIntoView({ block: 'center' }));
        const read = async () => [await style(page, button, 'color'), await style(page, button, 'backgroundColor')];
        const rest = await read();
        await page.hover(button);
        const hover = await read();
        await page.mouse.down();
        const pressed = await read();
        await page.mouse.up();
        await page.mouse.move(0, 0);
        for (const [text, fill] of [rest, hover, pressed]) assert.ok(contrast(text, fill) >= 4.5, `${slug} ${text} on ${fill}`);
      }
    }));

    test(`the secondary button outline and the field edge reach 3:1 on the theme ground (${colorScheme})`, () => open('themes.html', { colorScheme }, async (page) => {
      for (const slug of slugs) {
        const ground = await style(page, section(slug), 'backgroundColor');
        const outline = await style(page, `${section(slug)} .rl-button:not([data-rl-emphasis])`, 'borderTopColor');
        const field = await style(page, `${section(slug)} input`, 'borderBottomColor');
        assert.ok(contrast(outline, ground) >= 3, `${slug} outline ${outline} on ${ground}`);
        assert.ok(contrast(field, ground) >= 3, `${slug} field ${field} on ${ground}`);
      }
    }));
  }

  test('a theme paints its own panel and leaves the rest of the page alone', () => open('themes.html', { colorScheme: 'light' }, async (page) => {
    assert.equal(hexOf(await style(page, 'body', 'backgroundColor')), '#edf3f8');
    assert.equal(hexOf(await style(page, section('bold-agency'), 'backgroundColor')), themes['bold-agency'].color.ground[0]);
    assert.equal(hexOf(await style(page, section('editorial'), 'backgroundColor')), themes.editorial.color.ground[0]);
  }));

  test('the dark themes stay dark when the page is light, and the others follow the page', () => open('themes.html', { colorScheme: 'light' }, async (page) => {
    for (const slug of slugs) {
      const dark = themes[slug].scheme === 'dark';
      assert.equal(await style(page, section(slug), 'colorScheme'), dark ? 'dark' : 'light dark', slug);
      assert.equal(hexOf(await style(page, section(slug), 'backgroundColor')), themes[slug].color.ground[0], slug);
    }
  }));

  test('each theme sets the radii and the fonts it declares', () => open('themes.html', {}, async (page) => {
    for (const slug of slugs) {
      const radius = themes[slug].radius ?? {};
      const px = (value) => (value === '999px' ? '999px' : value === '0' ? '0px' : value);
      if (radius.button) assert.equal(await style(page, `${section(slug)} .rl-button`, 'borderTopLeftRadius'), px(radius.button), `${slug} button`);
      if (radius.field) assert.equal(await style(page, `${section(slug)} input`, 'borderTopLeftRadius'), px(radius.field), `${slug} field`);
      const heading = await style(page, `${section(slug)} h2`, 'fontFamily');
      if (themes[slug].font?.heading) assert.equal(heading.replaceAll('"', ''), themes[slug].font.heading.replaceAll("'", ''), `${slug} heading`);
      else assert.equal(heading, await style(page, 'h1', 'fontFamily'), `${slug} keeps the default heading`);
    }
  }));

  test('the themes do not look alike: ground, accent and radius are not all the same', () => open('themes.html', {}, async (page) => {
    const looks = new Set();
    for (const slug of slugs) looks.add([await style(page, section(slug), 'backgroundColor'), await style(page, `${section(slug)} a`, 'color'), await style(page, `${section(slug)} .rl-button`, 'borderTopLeftRadius'), await style(page, `${section(slug)} h2`, 'fontFamily')].join('|'));
    assert.equal(looks.size, slugs.length);
  }));

  // The look classic set its own 120ms and a person who asks for less motion still had the change of color of its buttons.
  test('no look brings back a transition for who asks for less motion', () => open('themes.html', { reducedMotion: 'reduce' }, async (page) => {
    const slow = await page.evaluate((looks) => looks.filter((look) => { document.documentElement.dataset.rlLook = look; const b = document.body.appendChild(document.createElement('button')); b.className = 'rl-button'; const own = getComputedStyle(b).transitionDuration; b.remove(); return own.split(', ').some((v) => parseFloat(v) > 0); }), [...Object.keys(themes), 'classic']);
    assert.deepEqual(slow, []);
  }));
  test('a look inside another look wins, and a data-rl-shape on a button wins over the look', () => open('themes.html', { colorScheme: 'light' }, async (page) => {
    await page.evaluate(() => document.querySelector('[data-rl-look="bold-agency"]').insertAdjacentHTML('beforeend', '<div data-rl-look="sober-consulting" id="inner"><button class="rl-button" id="b1" type="button">x</button><button class="rl-button" id="b2" data-rl-shape="pill" type="button">y</button></div>'));
    assert.equal(hexOf(await style(page, '#inner', 'backgroundColor')), themes['sober-consulting'].color.ground[0]);
    assert.equal(await style(page, '#b1', 'borderTopLeftRadius'), '2px');
  }));

  test('the themes file needs no other optional file: the example loads only the core and this one', () => open('themes.html', {}, async (page) => {
    assert.equal(await page.evaluate(() => document.querySelectorAll('link[rel="stylesheet"]').length), 2);
    assert.equal(await style(page, '[data-rl-look="clean-saas"] .rl-button', 'borderTopLeftRadius'), '8px');
  }));
});

describe('blocks: the recipes of the blocks page', () => {
  const top = (page, selector) => page.$$eval(selector, (all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
  const rects = (page, selector, property) => page.$$eval(selector, (all, p) => all.map((el) => Math.round(el.getBoundingClientRect()[p])), property);

  test('the page has one banner, one main and one footer, and one h1 inside the hero', () => open('blocks.html', {}, async (page) => {
    assert.equal(await page.locator('body > header').count(), 1);
    assert.equal(await page.locator('main').count(), 1);
    assert.equal(await page.locator('body > footer').count(), 1);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('.rl-media h1').count(), 1, 'the h1 is the hero heading');
  }));

  test('the hero text sits on a scrim, so it does not depend on the picture', () => open('blocks.html', {}, async (page) => {
    for (const media of await page.$$('.rl-media')) assert.ok(await media.getAttribute('data-rl-scrim'), 'every picture with text has a scrim');
  }));

  test('the hero text starts where the text of the rest of the page starts, wide and narrow', () => open('blocks.html', {}, async (page) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const [hero, brand, heading] = await page.evaluate(() => ['.rl-media h1', 'body > header a', '#search-title'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left)));
      assert.equal(hero, brand, `hero and header at ${width}`);
      assert.ok(heading > brand, 'the form sits inside the same column, inside its panel');
    }
  }));

  test('the search button lines up with the bottom of the fields', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const bottom = (selector) => page.$eval(selector, (el) => Math.round(el.getBoundingClientRect().bottom));
    assert.ok(Math.abs(await bottom('#species') - await bottom('[role="search"] button')) <= 1);
  }));

  test('three statistics share a row on a wide screen and stack on a narrow one', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(new Set(await top(page, 'dl.rl-grid > div')).size, 1);
    await page.setViewportSize({ width: 320, height: 900 });
    assert.equal(new Set(await top(page, 'dl.rl-grid > div')).size, 3);
  }));

  test('the sections change ground: a plane band, a dark band and a picture band all exist and differ', () => open('blocks.html', { colorScheme: 'light' }, async (page) => {
    const grounds = await page.$$eval('main > section, body > footer', (all) => all.map((el) => getComputedStyle(el).backgroundColor));
    assert.ok(new Set(grounds).size >= 3, grounds.join(' | '));
    assert.ok(await page.locator('[data-rl-fill="plane"]').count() >= 2);
    assert.ok(await page.locator('[data-rl-theme="dark"]').count() >= 2);
    const dark = await page.$eval('[data-rl-theme="dark"]', (el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(dark, await page.$eval('body', (el) => getComputedStyle(el).backgroundColor));
  }));

  test('product cards have one height, and their buttons are on one line whatever the title length', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(new Set(await rects(page, '#timber-title ~ ul > li', 'height')).size, 1);
    assert.equal(new Set(await rects(page, '#timber-title ~ ul > li .rl-button', 'bottom')).size, 1);
  }));

  test('the button of a product card is not covered by a link: a click lands on it', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const button of await page.$$('#timber-title ~ ul .rl-button')) {
      assert.ok(await button.evaluate((el) => { el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }));
    }
  }));

  test('a rating says its value in words and agrees with the number it draws', () => open('blocks.html', {}, async (page) => {
    for (const rating of await page.$$('.rl-rating')) {
      assert.equal(await rating.getAttribute('role'), 'img');
      assert.equal(await rating.getAttribute('aria-label'), `${await rating.getAttribute('data-rl-value')} out of 5`);
    }
  }));

  test('a price is a data element whose value is the number written', () => open('blocks.html', {}, async (page) => {
    for (const price of await page.$$('data')) assert.equal(parseFloat(await price.innerText()), parseFloat(await price.getAttribute('value')));
  }));

  test('a click on the picture of a plain card follows the link of its heading', () => open('blocks.html', {}, async (page) => {
    for (const card of await page.$$('li.rl-stretch')) {
      const hit = await card.evaluate((el) => { el.scrollIntoView({ block: 'center' }); const r = el.querySelector('img').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).classList.contains('rl-stretched'); });
      assert.ok(hit);
    }
  }));

  test('the split section has a picture and its text side by side on a wide screen and one above the other on a narrow one', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(new Set(await top(page, '#split-title ~ *, .rl-ratio:has(img[alt^="A slab"])')).size >= 1, true);
    const wide = await page.evaluate(() => { const a = document.querySelector('img[alt^="A slab"]').closest('.rl-ratio').getBoundingClientRect(); const b = document.querySelector('#split-title').getBoundingClientRect(); return b.left >= a.right - 1; });
    assert.ok(wide, 'side by side');
    await page.setViewportSize({ width: 390, height: 900 });
    const narrow = await page.evaluate(() => { const a = document.querySelector('img[alt^="A slab"]').closest('.rl-ratio').getBoundingClientRect(); const b = document.querySelector('#split-title').getBoundingClientRect(); return b.top >= a.bottom - 1; });
    assert.ok(narrow, 'stacked');
  }));

  test('a quote has no browser indent, and every one names who said it', () => open('blocks.html', {}, async (page) => {
    for (const figure of await page.$$('figure:has(blockquote)')) {
      assert.equal(await figure.$eval('blockquote', (el) => getComputedStyle(el).marginLeft), '0px');
      assert.ok((await figure.$eval('figcaption', (el) => el.textContent.trim())).length > 3);
    }
  }));

  test('the three plans start on one line, the featured one is raised and only one badge marks it', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(new Set(await top(page, '#prices-title ~ ul > li')).size, 1);
    assert.equal(new Set(await rects(page, '#prices-title ~ ul > li .rl-button', 'bottom')).size, 1, 'the plan buttons are on one line');
    assert.equal(await page.locator('#prices-title ~ ul > li[data-rl-elevation]').count(), 1);
    assert.equal(await page.locator('#prices-title ~ ul .rl-badge').count(), 1);
  }));

  test('the footer columns have one top and one width', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(new Set(await top(page, 'footer .rl-grid > *')).size, 1);
    const widths = await rects(page, 'footer .rl-grid > *', 'width');
    assert.ok(Math.max(...widths) - Math.min(...widths) <= 1, widths.join());
  }));

  test('the footer navigations have different names', () => open('blocks.html', {}, async (page) => {
    const names = await page.$$eval('footer nav', (all) => all.map((nav) => document.getElementById(nav.getAttribute('aria-labelledby')).textContent));
    assert.equal(new Set(names).size, names.length);
    assert.ok(names.length >= 2);
  }));

  test('the offcuts row tells there is more: its end fades until it is scrolled to the end', () => open('blocks.html', {}, async (page) => {
    assert.match(await page.$eval('.rl-scroll-row', (el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage || 'none'), /gradient/);
  }));

  test('the pictures are made by code with grain, wood or light, and none is a flat shape on a flat color', () => open('blocks.html', {}, async (page) => {
    for (const src of await page.$$eval('main img', (all) => [...new Set(all.map((img) => decodeURIComponent(img.getAttribute('src'))))])) {
      assert.match(src, /feTurbulence/, 'every picture has noise in it');
      assert.match(src, /Gradient/, 'and a light');
    }
  }));

  test('a price never breaks over two lines, at 320, 390, 768 and 1280', () => open('blocks.html', {}, async (page) => {
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const price of await page.$$('data')) {
        const lines = await price.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
        assert.equal(lines, 1, `${await price.innerText()} at ${width}`);
      }
    }
  }));

  test('no picture is used twice on the page', () => open('blocks.html', {}, async (page) => {
    const sources = await page.$$eval('main img', (all) => all.map((img) => img.getAttribute('src')));
    assert.equal(new Set(sources).size, sources.length, 'two pictures are the same drawing');
  }));

  test('on a phone a product picture is under half of the screen height and two cards share a row', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const heights = await rects(page, '#timber-title ~ ul .rl-ratio', 'height');
    for (const h of heights) assert.ok(h < 844 / 2, String(h));
    const tops = await top(page, '#timber-title ~ ul > li');
    assert.equal(tops.filter((v) => v === tops[0]).length, 2);
  }));

  test('the gallery spans the window with no gap, and keeps two columns on a phone', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const box = await page.$eval('main > .rl-grid', (el) => { const r = el.getBoundingClientRect(); return [r.left, r.width]; });
    assert.deepEqual(box, [0, 1280]);
    assert.equal(new Set(await top(page, 'main > .rl-grid > *')).size, 1);
    await page.setViewportSize({ width: 390, height: 900 });
    assert.equal(new Set(await top(page, 'main > .rl-grid > *')).size, 2);
  }));

  test('the editorial list has no card: its rows have no background, and an hr sits between them', () => open('blocks.html', {}, async (page) => {
    for (const row of await page.$$('#terms-title ~ div > article')) assert.equal(await row.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await page.locator('#terms-title ~ div > hr').count(), 2);
    for (const rule of await page.$$('#terms-title ~ div > hr')) assert.notEqual(await rule.evaluate((el) => getComputedStyle(el).borderTopWidth), '0px', 'the rule is drawn');
  }));

  test('a quote with an avatar has its marks, and the avatar is a round box of the control size beside the name', () => open('blocks.html', {}, async (page) => {
    const control = await page.evaluate(() => { const probe = document.createElement('div'); probe.style.inlineSize = 'var(--rl-control-large)'; document.body.append(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return w; });
    for (const figure of await page.$$('#quotes-title ~ ul figure')) {
      assert.match(await figure.$eval('blockquote', (el) => el.textContent.trim()), /^\u201C.*\u201D$/s);
      const box = await figure.$eval('figcaption .rl-avatar', (el) => { const r = el.getBoundingClientRect(); return [r.width, r.height, getComputedStyle(el).borderTopLeftRadius]; });
      assert.deepEqual(box, [control, control, '50%']);
    }
  }));

  test('the avatar takes three sizes from the tokens, and an img in it is cropped round', () => open('blocks.html', {}, async (page) => {
    const sizes = await page.evaluate(() => {
      const make = (html) => { const host = document.createElement('div'); host.innerHTML = html; document.body.append(host); const el = host.firstElementChild; const r = el.getBoundingClientRect(); const out = [r.width, r.height, getComputedStyle(el).borderTopLeftRadius, getComputedStyle(el).objectFit]; host.remove(); return out; };
      const px = (v) => { const probe = document.createElement('div'); probe.style.inlineSize = v; document.body.append(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return w; };
      return { small: make('<span class="rl-avatar" data-rl-size="small">AB</span>'), medium: make('<span class="rl-avatar">AB</span>'), large: make('<span class="rl-avatar" data-rl-size="large">AB</span>'), img: make('<img class="rl-avatar" alt="" width="200" height="120" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">'), tokens: [px('var(--rl-control-small)'), px('var(--rl-control-large)'), px('calc(var(--rl-control-large) * 1.5)')] };
    });
    assert.deepEqual([sizes.small[0], sizes.medium[0], sizes.large[0]], sizes.tokens);
    for (const key of ['small', 'medium', 'large', 'img']) assert.equal(sizes[key][0], sizes[key][1], key + ' is square');
    assert.equal(sizes.img[2], '50%');
    assert.equal(sizes.img[3], 'cover');
  }));

  test('with three products and two columns, the card left alone takes both columns', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const [grid, last, first] = await page.$eval('#timber-title ~ ul', (el) => [el.getBoundingClientRect().width, el.lastElementChild.getBoundingClientRect().width, el.firstElementChild.getBoundingClientRect().width]);
    assert.ok(first < grid * 0.6, 'two columns at this width');
    assert.ok(Math.abs(last - grid) <= 1, `the last card is ${last}px of ${grid}px`);
    await page.setViewportSize({ width: 1280, height: 900 });
    const wide = await page.$eval('#timber-title ~ ul', (el) => [el.getBoundingClientRect().width, el.lastElementChild.getBoundingClientRect().width]);
    assert.ok(wide[1] < wide[0] / 2, 'three columns on a wide screen: the last card keeps its column');
  }));

  test('at every window width from 320 to 640 px, the product grid has no card alone in a row unless it spans the grid', () => open('blocks.html', {}, async (page) => {
    for (let width = 320; width <= 640; width += 8) {
      await page.setViewportSize({ width, height: 844 });
      const lonely = await page.$eval('#timber-title ~ ul', (el) => {
        const grid = el.getBoundingClientRect().width;
        const rows = new Map();
        for (const li of el.children) { const r = li.getBoundingClientRect(); rows.set(Math.round(r.top), [...(rows.get(Math.round(r.top)) ?? []), r.width]); }
        return [...rows.values()].filter((widths) => widths.length === 1 && Math.abs(widths[0] - grid) > 1).length;
      });
      assert.equal(lonely, 0, 'at ' + width + ' px');
    }
  }));

  test('a grid of any count of items has no card alone in a row at 390 px, for one to seven items', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (let n = 1; n <= 7; n++) {
      const lonely = await page.evaluate((count) => {
        const grid = document.createElement('ul');
        grid.className = 'rl-grid'; grid.dataset.rlColumns = '3'; grid.dataset.rlOrphan = 'span'; grid.style.cssText = '--rl-grid-column-min: 9rem; --rl-grid-column-gap: var(--rl-space-4)';
        grid.innerHTML = Array.from({ length: count }, (_, i) => '<li>' + i + '</li>').join('');
        document.querySelector('main').append(grid);
        const width = grid.getBoundingClientRect().width;
        const rows = new Map();
        for (const li of grid.children) { const r = li.getBoundingClientRect(); rows.set(Math.round(r.top), [...(rows.get(Math.round(r.top)) ?? []), r.width]); }
        grid.remove();
        // A row with one item is fine only when that item spans the grid, or when there is a single item.
        return [...rows.values()].some((widths) => widths.length === 1 && count > 1 && Math.abs(widths[0] - width) > 1);
      }, n);
      assert.equal(lonely, false, n + ' items');
    }
  }));

  test('the hero heading against the body text: the ratio is measured and is at least 2.25 wide', () => open('blocks.html', {}, async (page) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const wide = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.rl-media h1')).fontSize) / parseFloat(getComputedStyle(document.body).fontSize));
    assert.ok(wide >= 2.25, String(wide));
  }));

  test('the drawer menu opens from its button, closes with Escape and gives the focus back', () => open('blocks.html', {}, async (page) => {
    await page.focus('#menu-open');
    await page.keyboard.press('Enter');
    assert.equal(await page.$eval('#menu', (el) => el.open), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#menu', (el) => el.open), false);
    assert.equal(await focused(page), 'menu-open');
  }));
});

describe('optional overlay file: page column, accent in the layer and the edge hint', () => {
  const themes = JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/themes.json', import.meta.url), 'utf8'));
  const parse = (css) => css.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => (css.startsWith('color(') ? Math.round(v * 255) : v));
  const mixOver = (fg, alpha, bg) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
  const alphaOf = (css) => parseFloat(css.match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? '1');
  // The strongest part of a scrim: the flat color, or the last stop of the gradient.
  const strongest = async (page, id) => page.$eval(id, (el) => {
    const s = getComputedStyle(el, '::after');
    const last = s.backgroundImage.includes('gradient') ? [...s.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].at(-1)[0] : s.backgroundColor;
    return last;
  });
  const worst = (scrim) => [[0, 0, 0], [255, 255, 255]].map((behind) => mixOver(parse(scrim), alphaOf(scrim), behind));

  test('the text of a full-width layer starts where the page column starts', () => open('overlay.html', {}, async (page) => {
    await page.evaluate(() => {
      document.body.insertAdjacentHTML('afterbegin', '<div class="rl-media" id="wide" data-rl-scrim="dark"><img src="data:," alt=""><div class="rl-overlay"><h2 id="wide-h">Wide</h2></div></div>');
    });
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const left = await page.$eval('#wide-h', (el) => Math.round(el.getBoundingClientRect().left));
      const column = await page.$eval('main h1', (el) => Math.round(el.getBoundingClientRect().left));
      assert.equal(left, column, `at ${width}`);
    }
  }));

  test('the fade scrim ends in the color of the card, and the text of its lower part passes 4.5:1 over the worst picture, in every look and mode', () => open('overlay.html', {}, async (page) => {
    await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<div class="rl-card" id="card"><div class="rl-ratio rl-media" id="fade" data-rl-ratio="3x2" data-rl-scrim="fade"><img src="data:," alt=""><div class="rl-overlay"><h2>Hedge Maze</h2><a href="#x">Open</a></div></div></div>'));
    for (const look of [null, ...Object.keys(themes)]) for (const mode of ['light', 'dark']) {
      await page.$eval('#card', (el, [slug, theme]) => { slug ? el.setAttribute('data-rl-look', slug) : el.removeAttribute('data-rl-look'); el.dataset.rlTheme = theme; }, [look, mode]);
      const image = (await page.$eval('#fade', (el) => getComputedStyle(el, '::after').backgroundImage));
      const stops = [...image.matchAll(/((?:rgba?|color)\([^)]*\))(?: ([\d.]+)%)?/g)].map((m) => ({ color: m[1], at: m[2] ? Number(m[2]) : 100 }));
      const raised = await page.evaluate(() => { const probe = document.createElement('i'); probe.style.color = 'var(--rl-raised)'; document.querySelector('#card').append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; });
      assert.deepEqual(parse(stops.at(-1).color), parse(raised), `${look} ${mode}: it ends in the color of the card`);
      assert.equal(stops.at(-1).color.match(/[\d.]+/g).length, 3, 'with no transparency');
      assert.equal(alphaOf(stops[0].color), 0);
      // From the second stop down the veil only gets stronger: that is where the layer puts its text.
      const veil = stops[1];
      assert.ok(veil.at <= 60, `${veil.at}`);
      for (const part of ['h2', 'a']) {
        const text = parse(await style(page, `#fade .rl-overlay ${part}`, 'color'));
        for (const under of worst(veil.color)) assert.ok(contrast(`rgb(${text.join(',')})`, `rgb(${under.map(Math.round).join(',')})`) >= 4.5, `${look} ${mode} ${part} over ${under}`);
      }
    }
  }));

  for (const id of ['#dark', '#light', '#bottom']) {
    test(`a link and a solid button in the layer keep their contrast over the worst picture, in every theme (${id})`, () => open('overlay.html', {}, async (page) => {
      for (const look of [null, ...Object.keys(themes)]) {
        await page.$eval(id, (el, slug) => (slug ? el.setAttribute('data-rl-look', slug) : el.removeAttribute('data-rl-look')), look);
        const scrim = await strongest(page, id);
        const link = parse(await style(page, `${id} .rl-overlay a:not([class])`, 'color'));
        for (const under of worst(scrim)) assert.ok(contrast(`rgb(${link.join(',')})`, `rgb(${under.map(Math.round).join(',')})`) >= 4.5, `${look} link over ${under}`);
        const fill = await style(page, `${id} .rl-button`, 'backgroundColor');
        const label = await style(page, `${id} .rl-button`, 'color');
        assert.ok(contrast(label, fill) >= 4.5, `${look} button label on its fill`);
        for (const under of worst(scrim)) assert.ok(contrast(fill, `rgb(${under.map(Math.round).join(',')})`) >= 3, `${look} button fill against the picture ${under}`);
      }
    }));
  }

  test('--rl-on-media-accent sets the accent inside the layer', () => open('overlay.html', {}, async (page) => {
    await page.$eval('#dark', (el) => el.style.setProperty('--rl-on-media-accent', 'rgb(255, 0, 0)'));
    assert.equal(await style(page, '#dark .rl-overlay a:not([class])', 'color'), 'rgb(255, 0, 0)');
  }));

  test('an edge hint fades the end of a scroll row, and only when asked for', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    const mask = (selector) => page.$eval(selector, (el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage || 'none');
    assert.match(await mask('#hinted'), /gradient/);
    assert.equal(await mask('.rl-scroll-row:not([data-rl-hint])'), 'none');
  }));

  test('the fade goes away on focus, so the focus ring is not cut', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await page.focus('#hinted');
    assert.equal(await page.$eval('#hinted', (el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage || 'none'), 'none');
  }));

  test('where scroll timelines exist, the fade ends when the row is scrolled to its end', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    if (!(await page.evaluate(() => CSS.supports('animation-timeline: scroll()')))) return;
    const end = () => page.$eval('#hinted', (el) => getComputedStyle(el).getPropertyValue('--_fade'));
    await page.$eval('#hinted', (el) => { el.scrollLeft = 0; });
    const atStart = await end();
    await page.$eval('#hinted', (el) => { el.scrollLeft = el.scrollWidth; });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#hinted')).getPropertyValue('--_fade').trim() === '0px');
    assert.notEqual(atStart.trim(), '0px');
  }));

  test('where scroll timelines do not exist, the fade stays and the last item scrolls clear of it', () => open('overlay.html', {}, async (page) => {
    await page.setViewportSize({ width: 600, height: 900 });
    if (await page.evaluate(() => CSS.supports('animation-timeline: scroll()'))) return;
    await page.$eval('#hinted', (el) => { el.scrollLeft = el.scrollWidth; });
    assert.match(await page.$eval('#hinted', (el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage), /gradient/, 'the static fade is still there at the end');
    const gap = await page.$eval('#hinted', (el) => {
      const row = el.getBoundingClientRect();
      const last = el.lastElementChild.getBoundingClientRect();
      return [row.right - last.right, parseFloat(getComputedStyle(el).getPropertyValue('--_fade')) || parseFloat(getComputedStyle(el).paddingInlineEnd)];
    });
    assert.ok(gap[0] >= gap[1] - 1, `the last item ends ${gap[0]}px from the edge, the fade is ${gap[1]}px`);
  }));
});
