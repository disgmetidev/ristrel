// The components of behavior/apps.js, used with the keyboard and the mouse as their documentation says, and read by axe in light and dark.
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
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://localhost:${server.address().port}/docs/examples/${name}.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.heard = []; for (const n of ['rl:select', 'rl:change', 'rl:move']) document.addEventListener(n, (e) => window.heard.push({ name: n, ...e.detail })); });
  try { await use(page); } finally { await context.close(); }
  assert.deepEqual(errors, []);
}
const last = (page) => page.evaluate(() => window.heard.at(-1));
const focused = (page) => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent.trim());
const press = async (page, ...keys) => { for (const key of keys) await page.keyboard.press(key); };
const axe = async (page) => {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target).join(' ')}`));
};

const NAMES = ['command', 'combobox', 'datepicker', 'data-table', 'kanban', 'tree', 'split-pane', 'stepper', 'toast-queue', 'tabs-overflow'];
for (const name of NAMES) {
  for (const colorScheme of ['light', 'dark']) {
    test(`${name}, ${colorScheme}: axe finds nothing and the page does not scroll sideways at 360`, () => open(name, async (page) => {
      assert.deepEqual(await axe(page), []);
      await page.setViewportSize({ width: 360, height: 700 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }, { colorScheme }));
  }
  test(`${name}: without scripts the content is on the page and can be used`, () => open(name, async (page) => {
    assert.ok(await page.locator('main').isVisible());
    if (name === 'data-table') assert.equal(await page.locator('tbody tr:visible').count(), 9, 'every row');
    if (name === 'stepper') { assert.equal(await page.locator('.rl-step:visible').count(), 3); assert.equal(await page.locator('[data-rl-go]:visible').count(), 0); }
    if (name === 'combobox') assert.equal(await page.locator('select:visible').count(), 2);
    if (name === 'tree') { await page.locator('summary', { hasText: 'Templates' }).click(); assert.ok(await page.getByText('Invoice').isVisible()); }
    if (name === 'kanban') assert.equal(await page.locator('.rl-kanban li:visible').count(), 5);
    if (name === 'datepicker') assert.equal(await page.locator('input[type="date"]:visible').count(), 4);
  }, { javaScriptEnabled: false }).catch((error) => { if (!/JavaScript|evaluate/i.test(error.message)) throw error; }));
}

describe('command palette', () => {
  test('the shortcut opens it, words filter without accents, the arrows move, Enter chooses and the focus goes back', () => open('command', async (page) => {
    await page.focus('button[command]');
    await press(page, 'Control+k');
    assert.ok(await page.locator('#commands').evaluate((d) => d.matches(':modal')));
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('role')), 'combobox');
    await page.keyboard.type('PERSÓN');
    assert.equal(await page.locator('.rl-options li:visible').count(), 1);
    assert.equal((await page.locator('#commands [role="status"]').textContent()).trim(), '1 result');
    await press(page, 'Enter');
    assert.equal((await last(page)).value, 'client');
    assert.equal(await page.locator('#commands').evaluate((d) => d.open), false);
    assert.equal(await focused(page), 'Open the palette');
  }));
  test('the arrows go around, the pointer moves the mark, and nothing found is said', () => open('command', async (page) => {
    await press(page, 'Control+k', 'ArrowUp');
    const active = () => page.evaluate(() => document.getElementById(document.activeElement.getAttribute('aria-activedescendant'))?.textContent);
    assert.equal(await active(), 'Open the help');
    await press(page, 'ArrowDown');
    assert.equal(await active(), 'New invoice');
    await page.keyboard.type('zzz');
    assert.ok(await page.locator('[data-rl-when="empty"]').isVisible());
    await press(page, 'Escape');
    assert.equal(await page.locator('#commands').evaluate((d) => d.open), false);
  }));
  test('hide() and toggle() are on the dialog, and an event that is cancelled leaves it open', () => open('command', async (page) => {
    assert.deepEqual(await page.evaluate(() => {
      const d = document.getElementById('commands');
      const out = [];
      d.toggle(); out.push(d.open);
      d.addEventListener('rl:select', (e) => e.preventDefault(), { once: true });
      d.querySelector('[role="option"]').click(); out.push(d.open);
      d.hide(); out.push(d.open);
      return out;
    }), [true, true, false]);
  }));
});

describe('combobox', () => {
  test('typing filters without accents and says how many, Enter chooses and the select has the value', () => open('combobox', async (page) => {
    const field = page.getByRole('combobox', { name: 'City' });
    await field.click();
    await field.fill('medel');
    assert.equal(await page.locator('.rl-combobox [role="option"]:visible').count(), 1);
    assert.equal(await page.locator('.rl-combobox [role="status"]').textContent().then((t) => t.trim()), '1 result');
    await press(page, 'Enter');
    assert.equal(await field.inputValue(), 'Medellín');
    assert.equal(await page.locator('#city').evaluate((s) => s.value), 'medellin');
    assert.equal((await last(page)).value, 'medellin');
    assert.equal(await field.getAttribute('aria-expanded'), 'false');
  }));
  test('Escape closes it and leaves the value, a disabled option is not reached and an empty field clears', () => open('combobox', async (page) => {
    const field = page.getByRole('combobox', { name: 'City' });
    await field.fill('lima');
    await press(page, 'Enter');
    await field.fill('qui');
    await press(page, 'Escape');
    assert.equal(await field.inputValue(), 'Lima');
    await field.fill('santiago');
    await press(page, 'Enter');
    assert.equal(await page.locator('#city').evaluate((s) => s.value), 'Lima');
    await field.fill('');
    await press(page, 'Tab');
    assert.equal(await page.locator('#city').evaluate((s) => s.value), '');
  }));
  test('several values: a choice adds a chip, the chip and Backspace take it out', () => open('combobox', async (page) => {
    const field = page.getByRole('combobox', { name: 'Team' });
    const values = () => page.locator('#team').evaluate((s) => [...s.selectedOptions].map((o) => o.value));
    await field.fill('elena');
    await press(page, 'Enter');
    assert.deepEqual(await values(), ['Ada Ruiz', 'Carla Vega', 'Elena Mora']);
    assert.equal(await field.getAttribute('aria-expanded'), 'true', 'it stays open for the next one');
    await press(page, 'Backspace');
    assert.deepEqual(await values(), ['Ada Ruiz', 'Carla Vega']);
    await page.getByRole('button', { name: 'Remove Ada Ruiz' }).click();
    assert.deepEqual(await values(), ['Carla Vega']);
  }));
  test('open(), close(), toggle() and select(); and a change made by the page on the select is seen in the field', () => open('combobox', async (page) => {
    const field = page.getByRole('combobox', { name: 'City' });
    const call = (name, ...values) => page.locator('.rl-combobox').evaluate((el, [method, args]) => { el[method](...args); }, [name, values]);
    const expanded = () => field.getAttribute('aria-expanded');
    await call('open'); assert.equal(await expanded(), 'true');
    await call('close'); assert.equal(await expanded(), 'false');
    await call('toggle'); assert.equal(await expanded(), 'true');
    await call('select', 'Lima'); assert.equal(await field.inputValue(), 'Lima');
    await page.locator('#city').evaluate((s) => { s.value = 'Quito'; s.dispatchEvent(new Event('change', { bubbles: true })); });
    assert.equal(await field.inputValue(), 'Quito');
    await page.locator('.rl-multiselect').evaluate((el) => el.select(['Diego Sosa']));
    assert.deepEqual(await page.locator('.rl-combobox-chips button').allTextContents(), ['Diego Sosa']);
  }));
});

// Firefox 132 has no week data in Intl.Locale: the week starts on Monday there, as the page of the date picker says.
const hasWeek = (page) => page.evaluate(() => { const locale = new Intl.Locale('en-US'); return 'getWeekInfo' in locale || 'weekInfo' in locale; });
describe('date picker', () => {
  test('the calendar opens on the date, the keys of the grid move it, Enter writes it and the focus goes back to the button', () => open('datepicker', async (page) => {
    await page.getByRole('button', { name: 'Calendar: Delivery' }).click();
    const date = () => page.evaluate(() => document.activeElement.dataset.date);
    await page.waitForFunction(() => document.activeElement.dataset.date);
    assert.equal(await date(), '2026-03-12');
    const week = await hasWeek(page) ? [['Home', '2026-03-15'], ['End', '2026-03-21']] : [['Home', '2026-03-16'], ['End', '2026-03-22'], ['ArrowLeft', '2026-03-21']];
    for (const [key, to] of [['ArrowRight', '2026-03-13'], ['ArrowDown', '2026-03-20'], ...week, ['PageDown', '2026-04-21'], ['Shift+PageUp', '2025-04-21'], ['Shift+PageDown', '2026-04-21'], ['ArrowUp', '2026-04-14'], ['ArrowLeft', '2026-04-13']]) {
      await press(page, key);
      assert.equal(await date(), to, key);
    }
    await press(page, 'Enter');
    assert.equal(await page.inputValue('#day'), '2026-04-13');
    assert.equal(await focused(page), 'Calendar: Delivery');
  }));
  test('a day outside min and max is not chosen', () => open('datepicker', async (page) => {
    await page.getByRole('button', { name: 'Calendar: Delivery' }).click();
    await page.locator('.rl-calendar:popover-open td[data-date="2026-03-04"]').click({ force: true });
    assert.equal(await page.inputValue('#day'), '2026-03-12');
  }));
  test('a range takes two days in any order and marks what is between', () => open('datepicker', async (page) => {
    await page.getByRole('button', { name: 'Calendar: Stay' }).click();
    const day = (text) => page.locator(`.rl-calendar:popover-open td[data-date="${text}"]`);
    await day('2026-06-20').click();
    await day('2026-06-17').click();
    assert.equal(await page.inputValue('[name="from"]'), '2026-06-17');
    assert.equal(await page.inputValue('[name="to"]'), '2026-06-20');
    await page.locator('fieldset .rl-datepicker').evaluate((el) => el.open());
    assert.equal(await page.locator('.rl-calendar:popover-open [data-rl-day="between"]').count(), 2);
  }));
  test('the months and the first day of the week are those of the language of the page', () => open('datepicker', async (page) => {
    const text = await page.evaluate(async () => {
      const box = document.createElement('div');
      box.lang = 'es-UY';
      box.innerHTML = '<div class="rl-datepicker" data-rl-mode="inline"><input type="date" aria-label="Dia" value="2026-02-10"></div>';
      document.querySelector('main').append(box);
      const { initDatepicker, firstDayOf } = await import('/packages/ristrel/behavior/datepicker.js');
      initDatepicker(box);
      return [box.querySelector('.rl-calendar-title').textContent, firstDayOf('de'), firstDayOf('en-US') % 7];
    });
    assert.match(text[0], /febrero/);
    assert.deepEqual(text.slice(1), [1, await hasWeek(page) ? 0 : 1]);
  }));
  test('open(), close(), toggle() and select()', () => open('datepicker', async (page) => {
    assert.deepEqual(await page.locator('.rl-datepicker').first().evaluate((el) => {
      const shown = () => el.querySelector('.rl-calendar').matches(':popover-open');
      const out = [];
      el.open(); out.push(shown()); el.close(); out.push(shown()); el.toggle(); out.push(shown());
      el.select('2026-04-02'); out.push(el.querySelector('input').value);
      return out;
    }), [true, false, true, '2026-04-02']);
  }));
});

describe('data table', () => {
  const names = (page) => page.locator('tbody tr:visible th').allTextContents();
  test('a header sorts, says its direction and turns it around; numbers and dates sort as such', () => open('data-table', async (page) => {
    const head = page.getByRole('columnheader', { name: 'Amount' });
    await head.getByRole('button').click();
    assert.equal(await head.getAttribute('aria-sort'), 'ascending');
    assert.deepEqual(await names(page), ['Galería Sol', 'Delta Print', 'Bistro Norte', 'Estudio Faro', 'Casa Lumen']);
    // Safari gives no focus to a button that is clicked: the keyboard path starts with the focus on it.
    await head.getByRole('button').focus();
    await press(page, 'Enter');
    assert.equal(await head.getAttribute('aria-sort'), 'descending');
    assert.equal((await names(page))[0], 'Fern Books');
    await page.getByRole('columnheader', { name: 'Date' }).getByRole('button').click();
    assert.equal(await page.locator('[aria-sort]').count(), 1);
    assert.equal((await names(page))[0], 'Galería Sol');
  }));
  test('search and buttons filter together, what is found is said and nothing found has its own text', () => open('data-table', async (page) => {
    await page.fill('#search', 'galeria');
    assert.deepEqual(await names(page), ['Galería Sol']);
    await page.fill('#search', '');
    await page.getByRole('button', { name: 'Late' }).click();
    assert.deepEqual(await names(page), ['Casa Lumen', 'Galería Sol']);
    await page.fill('#search', 'riva');
    assert.ok(await page.getByText('No invoice has those words.').isVisible());
    assert.equal(await page.locator('.rl-grid-data > [role="status"]').textContent(), '0 results');
  }));
  test('the box of the header chooses the rows of the page and is half full with some of them', () => open('data-table', async (page) => {
    const all = page.getByLabel('Choose every row of this page');
    await all.check();
    assert.equal((await last(page)).selected.length, 5);
    await page.getByLabel('Choose Casa Lumen').uncheck();
    assert.equal(await all.evaluate((box) => box.indeterminate), true);
    await page.getByRole('button', { name: 'Next' }).click();
    assert.equal(await all.isChecked(), false, 'the second page has none');
    assert.deepEqual(await page.locator('.rl-grid-data').evaluate((el) => el.selected()), ['1', '2', '4', '5']);
  }));
  test('the pages keep the focus on their button at the end', () => open('data-table', async (page) => {
    await page.getByRole('button', { name: 'Next' }).focus();
    await press(page, 'Enter');
    assert.equal((await names(page)).length, 4);
    assert.equal(await page.getByRole('button', { name: 'Next' }).getAttribute('aria-disabled'), 'true');
    assert.equal(await focused(page), 'Next');
    assert.equal(await page.locator('.rl-grid-pages > span').textContent(), '6 to 9 of 9');
  }));
  test('the width of a column changes with the arrows', () => open('data-table', async (page) => {
    const line = page.getByRole('separator', { name: 'Width of Client' });
    const before = (await page.getByRole('columnheader', { name: 'Client' }).boundingBox()).width;
    await line.focus();
    await press(page, 'ArrowRight', 'ArrowRight');
    const after = (await page.getByRole('columnheader', { name: 'Client' }).boundingBox()).width;
    assert.ok(Math.abs(after - before - 32) <= 2, `${before} to ${after}`);
    assert.equal(Number(await line.getAttribute('aria-valuenow')), Math.round(after));
  }));
  test('the header stays while the rows scroll', () => open('data-table', async (page) => {
    const top = await page.evaluate(() => {
      const region = document.querySelector('.rl-grid-data > [role="region"]');
      region.style.maxBlockSize = '200px';
      region.scrollTop = 150;
      return document.querySelector('thead th').getBoundingClientRect().top - region.getBoundingClientRect().top;
    });
    assert.ok(Math.abs(top) < 1.5, `${top}`);
  }));
  test('sort(), page(), state() and refresh()', () => open('data-table', async (page) => {
    const out = await page.locator('.rl-grid-data').evaluate((el) => {
      const region = el.querySelector('[role="region"]');
      const result = [];
      el.sort(1, 'descending'); result.push(el.querySelector('tbody th').textContent);
      el.page(1); result.push(el.querySelectorAll('tbody tr:not([hidden])').length);
      el.state('loading'); result.push(region.getAttribute('aria-busy'), getComputedStyle(el.querySelector('[data-rl-when="loading"]')).display);
      el.state('error'); result.push(getComputedStyle(el.querySelector('[data-rl-when="error"]')).display);
      el.state(); result.push(region.getAttribute('aria-busy'));
      el.querySelector('tbody').replaceChildren(); el.refresh(); result.push(el.dataset.rlState);
      return result;
    });
    assert.deepEqual(out, ['Iris Labs', 4, 'true', 'block', 'block', null, 'empty']);
  }));
});

describe('board', () => {
  const where = (page, id) => page.evaluate((card) => { const el = document.getElementById(card); return [el.closest('.rl-kanban-column').id, [...el.parentElement.children].indexOf(el)]; }, id);
  test('the arrows on the Move button take the card up, down and to the next column, with the focus on it', () => open('kanban', async (page) => {
    await page.getByRole('button', { name: 'Move Order the paper' }).focus();
    await press(page, 'ArrowUp');
    assert.deepEqual(await where(page, 't2'), ['todo', 0]);
    await press(page, 'ArrowRight');
    assert.deepEqual(await where(page, 't2'), ['doing', 0]);
    assert.equal(await focused(page), 'Move Order the paper');
    assert.equal(await page.locator('.rl-kanban > [role="status"]').textContent(), 'Order the paper is in Doing, 1 of 2');
    assert.deepEqual(await page.locator('.rl-kanban-count').allTextContents(), ['2', '2', '1']);
  }));
  test('the menu of the button moves it to any column', () => open('kanban', async (page) => {
    await page.getByRole('button', { name: 'Move Write the brief' }).click();
    await page.getByRole('button', { name: 'To Done' }).click();
    assert.deepEqual(await where(page, 't1'), ['done', 1]);
    assert.equal(await focused(page), 'Move Write the brief');
  }));
  test('a card is dragged to another column', { skip: engine === 'webkit' && 'Playwright does not drive native dragging in WebKit on Windows' }, () => open('kanban', async (page) => {
    await page.dragAndDrop('#t4', '#t5', { targetPosition: { x: 60, y: 6 } });
    assert.deepEqual(await where(page, 't4'), ['done', 0]);
  }));
  test('move() moves, the event has the two columns and cancelling it leaves the card', () => open('kanban', async (page) => {
    assert.equal(await page.locator('.rl-kanban').evaluate((el) => el.move('t3', 'done', 0)), true);
    assert.deepEqual(await last(page), { name: 'rl:move', id: 't3', from: 'todo', to: 'done', index: 0 });
    assert.equal(await page.locator('.rl-kanban').evaluate((el) => { el.addEventListener('rl:move', (e) => e.preventDefault()); return el.move('t3', 'todo'); }), false);
    assert.deepEqual(await where(page, 't3'), ['done', 0]);
  }));
  test('refresh() prepares a card that the page adds', () => open('kanban', async (page) => {
    await page.evaluate(() => { document.querySelector('#todo ul').insertAdjacentHTML('beforeend', '<li><strong>New one</strong></li>'); document.querySelector('.rl-kanban').refresh(); });
    assert.ok(await page.getByRole('button', { name: 'Move New one' }).isVisible());
  }));
});

describe('tree', () => {
  test('one stop with Tab; the arrows open, close and walk; a letter finds', () => open('tree', async (page) => {
    const at = () => page.evaluate(() => document.activeElement.textContent.trim());
    await press(page, 'Tab');
    assert.equal(await at(), 'Notes', 'the current one');
    await press(page, 'Home');
    assert.equal(await at(), 'Clients');
    await press(page, 'ArrowRight');
    assert.equal(await at(), 'Bakery');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-expanded')), 'false');
    await press(page, 'ArrowRight', 'ArrowDown');
    assert.equal(await at(), 'Brief');
    await press(page, 'ArrowLeft', 'ArrowLeft', 'ArrowLeft');
    assert.equal(await at(), 'Clients');
    await press(page, 'ArrowLeft', 't');
    assert.equal(await at(), 'Templates');
    await press(page, 'End', 'Enter');
    assert.equal((await last(page)).value, 'Notes');
    assert.equal(await page.locator('[role="treeitem"][tabindex="0"]').count(), 1);
  }));
  test('open(), close(), toggle() and select()', () => open('tree', async (page) => {
    assert.deepEqual(await page.locator('.rl-tree').evaluate((tree) => {
      const item = [...tree.children].find((li) => li.textContent.trim().startsWith('Templates'));
      const leaf = item.querySelector('li');
      const isOpen = () => item.firstElementChild.getAttribute('aria-expanded') === 'true';
      const out = [];
      tree.open(item.id); out.push(isOpen()); tree.close(item.id); out.push(isOpen()); tree.toggle(item.id); out.push(isOpen()); tree.close(item.id);
      tree.select(leaf.id); out.push(isOpen(), leaf.firstElementChild.getAttribute('aria-selected'));
      return out;
    }), [true, false, true, true, 'true']);
  }));
});

describe('split pane', () => {
  test('the arrows, Home and End move the line, Enter closes the first pane and brings it back', () => open('split-pane', async (page) => {
    const line = page.getByRole('separator', { name: 'Width of the list' });
    await line.focus();
    const now = async () => Number(await line.getAttribute('aria-valuenow'));
    await press(page, 'ArrowRight'); assert.equal(await now(), 35);
    await press(page, 'Home'); assert.equal(await now(), 20);
    await press(page, 'End'); assert.equal(await now(), 70);
    await press(page, 'Enter'); assert.equal(await now(), 0);
    assert.equal(await page.getByRole('heading', { name: 'List' }).isVisible(), false);
    await press(page, 'Enter'); assert.equal(await now(), 70);
    const [host, pane] = await page.evaluate(() => [document.querySelector('.rl-split-pane'), document.querySelector('.rl-split-pane').firstElementChild].map((el) => el.getBoundingClientRect().width));
    assert.ok(Math.abs(pane / host - 0.7) < 0.02);
  }));
  test('it is dragged, and resize(), hide(), show() and toggle() do the same', () => open('split-pane', async (page) => {
    const line = await page.locator('[role="separator"]').boundingBox();
    const host = await page.locator('.rl-split-pane').boundingBox();
    await page.mouse.move(line.x + 5, line.y + 50);
    await page.mouse.down();
    await page.mouse.move(host.x + host.width / 2, line.y + 60, { steps: 4 });
    await page.mouse.up();
    assert.equal((await last(page)).value, 50);
    assert.deepEqual(await page.locator('.rl-split-pane').evaluate((el) => {
      const now = () => Number(el.querySelector('[role="separator"]').getAttribute('aria-valuenow'));
      const out = [];
      el.resize(40); out.push(now()); el.hide(); out.push(now()); el.show(); out.push(now()); el.toggle(); out.push(now());
      return out;
    }), [40, 0, 40, 0]);
  }));
});

describe('form in steps', () => {
  test('a step with an error does not go on, says it and takes the focus; going back never asks', () => open('stepper', async (page) => {
    await page.click('[data-rl-go="next"]');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'name');
    assert.notEqual(await page.locator('#name-error').textContent(), '');
    await page.fill('#name', 'Ana');
    await page.fill('#mail', 'ana@example.com');
    await press(page, 'Enter');
    assert.equal(await focused(page), 'Delivery');
    assert.equal(await page.locator('.rl-steps [aria-current="step"]').textContent(), 'Delivery');
    await page.click('[data-rl-go="prev"]');
    assert.equal(await focused(page), 'Contact');
    await page.click('[data-rl-go="next"]');
    assert.equal(await focused(page), 'Delivery', 'with the button too');
    await page.click('[data-rl-go="prev"]');
    assert.equal(await page.inputValue('#name'), 'Ana');
    assert.equal(await page.locator('button:has-text("Place the order")').isVisible(), false);
  }));
  test('next(), previous() and select()', () => open('stepper', async (page) => {
    const call = (name, ...args) => page.locator('form').evaluate((el, [m, a]) => el[m](...a), [name, args]);
    assert.equal(await call('next'), false);
    await page.fill('#name', 'Ana');
    await page.fill('#mail', 'ana@example.com');
    assert.equal(await call('select', 2), false, 'the street is missing');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'street');
    await page.fill('#street', 'Main 1');
    assert.equal(await call('next'), true);
    assert.ok(await page.locator('button:has-text("Place the order")').isVisible());
    assert.equal(await call('previous'), true);
  }));
});

describe('message queue', () => {
  test('three at most, the next one comes when one goes, and the text is in a status region', () => open('toast-queue', async (page) => {
    await page.click('#burst');
    assert.deepEqual(await page.locator('.rl-toast-queue li').allTextContents(), ['Message 1', 'Message 2', 'Message 3']);
    await page.getByRole('button', { name: 'Close' }).first().click();
    await page.waitForFunction(() => document.querySelector('.rl-toast-queue li:last-child [role="status"]').textContent === 'Message 4');
    assert.equal(await page.locator('.rl-toast-queue li').count(), 3);
  }));
  test('the time stops under the pointer, a message with ms 0 stays and its action runs', () => open('toast-queue', async (page) => {
    await page.evaluate(async () => {
      const { toastQueue } = await import('/packages/ristrel/behavior/toastqueue.js');
      window.q = toastQueue({ ms: 400 });
      window.q.element.id = 'q';
      window.q.add('Short');
    });
    await page.hover('#q li');
    await page.waitForTimeout(700);
    assert.equal(await page.locator('#q li').count(), 1);
    await page.mouse.move(5, 5);
    await page.waitForFunction(() => !document.querySelector('#q li'));
    await page.click('#archive');
    await page.getByRole('button', { name: 'Undo' }).click();
    await page.waitForFunction(() => /Brought back/.test(document.querySelector('.rl-toast-queue li')?.textContent));
  }));
  test('closing a message with the keyboard does not leave the others waiting', () => open('toast-queue', async (page) => {
    await page.evaluate(async () => {
      const { toastQueue } = await import('/packages/ristrel/behavior/toastqueue.js');
      window.q = toastQueue({ ms: 600 });
      window.q.element.id = 'q';
      window.q.add('One');
      window.q.add('Two');
    });
    await page.locator('#q .rl-close').first().focus();
    await page.waitForTimeout(900);
    assert.equal(await page.locator('#q li').count(), 2, 'the time stops with the focus inside');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('#q li'), null, { timeout: 5000 });
  }));
});

describe('tabs in one line', () => {
  test('the chosen tab is scrolled into view with the arrows, and select() takes an index or an id', () => open('tabs-overflow', async (page) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.getByRole('tab', { name: 'January' }).focus();
    await press(page, 'End');
    const box = await page.getByRole('tab', { name: 'December' }).boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 391, JSON.stringify(box));
    await page.locator('[data-rl-tabs]').evaluate((list) => list.select('m4'));
    assert.ok(await page.getByRole('heading', { name: 'May' }).isVisible());
    await page.locator('[data-rl-tabs]').evaluate((list) => list.select(0));
    assert.ok(await page.getByRole('heading', { name: 'January' }).isVisible());
  }));
});

test('initApps() is undone: nothing it added is left, and the select, the rows and the steps are as written', async () => {
  for (const name of ['combobox', 'command', 'datepicker', 'data-table', 'kanban', 'tree', 'split-pane', 'stepper']) {
    await open(name, async (page) => {
      const left = await page.evaluate(async (file) => {
        const main = new DOMParser().parseFromString(await (await fetch(`${file}.html`)).text(), 'text/html').querySelector('main');
        const box = document.createElement('div');
        box.append(...main.childNodes);
        document.querySelector('main').replaceChildren(box);
        const text = () => box.innerHTML.replace(/ (id|style|for|aria-labelledby|aria-controls|aria-orientation|aria-valuemin|tabindex|novalidate|class|autocomplete)="[^"]*"/g, '');
        const before = text();
        const { initApps } = await import('/packages/ristrel/behavior/apps.js');
        initApps(box)();
        const after = text();
        return before === after ? '' : `${before}\n---\n${after}`;
      }, name);
      assert.equal(left, '', name);
    });
  }
});

test('the methods of init(): details, popover, dialog, carousel and theme button', async () => {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/examples/tabs-overflow.html`);
  assert.deepEqual(await page.evaluate(async () => {
    document.querySelector('main').innerHTML = `<details id="d"><summary>a</summary></details><div id="p" popover>b</div><dialog class="rl-dialog" id="g">c</dialog>
      <button class="rl-button" data-rl-toggle aria-controls="r" aria-expanded="false">t</button><div id="r" hidden>r</div>
      <button class="rl-button rl-theme-button" role="switch" aria-checked="false" aria-label="Dark" data-rl-theme-toggle></button>`;
    const { init, toast } = await import('/packages/ristrel/behavior/index.js');
    const undo = init(document);
    const [d, p, g, r] = ['d', 'p', 'g', 'r'].map((id) => document.getElementById(id));
    const theme = document.querySelector('[data-rl-theme-toggle]');
    const out = [];
    d.show(); out.push(d.open); d.toggle(); out.push(d.open);
    p.show(); out.push(p.matches(':popover-open')); p.hide(); out.push(p.matches(':popover-open'));
    g.toggle(); out.push(g.matches(':modal')); g.hide(); out.push(g.open);
    r.show(); out.push(r.hidden); r.toggle(); out.push(r.hidden);
    theme.select('dark'); out.push(document.documentElement.dataset.rlTheme); theme.toggle(); out.push(document.documentElement.dataset.rlTheme);
    const message = toast('x', { ms: 0 }); message.close(); out.push(message.isConnected && message.matches(':popover-open'));
    undo(); out.push('show' in d);
    return out;
  }), [true, false, true, false, true, false, false, true, 'dark', 'light', false, false]);
  await page.close();
});
