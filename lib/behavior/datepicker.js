// A calendar for one date input, or for two that are the ends of a range (WAI-ARIA APG, date picker dialog). The inputs are native: a date
// can be typed, min, max and required work, and without this module the browser has its own picker.
// The names of the months and the days come from Intl, in the language of the page. rl:change with { value, start, end }.
import { emit, expose } from './emit.js';
import { WORDS, idOf, make } from './parts.js';

const DAY = 86400000;
// Dates are counted in UTC, so no time zone or change of hour can move a day.
const parse = (text) => (/^\d{4}-\d\d-\d\d$/.test(text) ? new Date(`${text}T00:00Z`) : null);
const iso = (date) => date.toISOString().slice(0, 10);
const add = (date, days) => new Date(date.getTime() + days * DAY);
function addMonths(date, months) {
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(date.getUTCDate(), last)));
}

// 1 is Monday and 7 is Sunday. A browser without week data starts on Monday.
export function firstDayOf(language) {
  try {
    const locale = new Intl.Locale(language);
    return (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1;
  } catch { return 1; }
}

function enhance(wrapper, words, signal) {
  const inputs = [...wrapper.querySelectorAll('input[type="date"]')].slice(0, 2);
  if (!inputs.length) return () => {};
  const range = inputs.length === 2;
  const name = (range && wrapper.closest('fieldset')?.querySelector('legend') || inputs[0].labels?.[0])?.textContent.trim();
  const inline = wrapper.dataset.rlMode === 'inline';
  const language = wrapper.closest('[lang]')?.lang || 'en';
  const format = (options) => new Intl.DateTimeFormat(language, { timeZone: 'UTC', ...options });
  const long = format({ dateStyle: 'full' });
  const title = format({ month: 'long', year: 'numeric' });
  const start = firstDayOf(language) % 7;
  const today = parse(iso(new Date(Date.now() - new Date().getTimezoneOffset() * 60000)));
  let shown = parse(inputs[0].value) ?? today;

  const heading = make(wrapper, 'p', { class: 'rl-calendar-title', 'aria-live': 'polite' });
  const arrow = (name, sign, by) => {
    const button = make(wrapper, 'button', { class: 'rl-calendar-arrow', type: 'button', 'aria-label': name }, sign);
    button.addEventListener('click', () => { shown = addMonths(shown, by); draw(); }, { signal });
    return button;
  };
  const body = make(wrapper, 'tbody');
  const head = make(wrapper, 'tr');
  for (let i = 0; i < 7; i += 1) {
    // The 4th of January 1970 was a Sunday.
    const day = new Date((3 + start + i) * DAY);
    head.append(make(wrapper, 'th', { scope: 'col', abbr: format({ weekday: 'long' }).format(day) }, format({ weekday: 'short' }).format(day)));
  }
  const grid = make(wrapper, 'table', { role: 'grid', 'aria-labelledby': idOf(heading, 'month') }, make(wrapper, 'thead', {}, head), body);
  const panel = make(wrapper, 'div', { class: 'rl-calendar' }, make(wrapper, 'div', { class: 'rl-calendar-head' }, arrow(words.previousMonth, '\u2039', -1), heading, arrow(words.nextMonth, '\u203a', 1)), grid);
  let button = null;
  if (!inline) {
    panel.classList.add('rl-popover');
    panel.setAttribute('popover', '');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', words.chooseDate);
    button = make(wrapper, 'button', { class: 'rl-button', type: 'button', popovertarget: idOf(panel, 'calendar'), 'aria-label': name ? `${words.calendar}: ${name}` : undefined }, words.calendar);
    wrapper.append(button);
  }
  wrapper.append(panel);
  wrapper.setAttribute('data-rl-ready', '');

  const ends = () => inputs.map((input) => parse(input.value));
  const outside = (date) => inputs.some(({ min, max }) => (min && iso(date) < min) || (max && iso(date) > max));
  function draw(focus) {
    heading.textContent = title.format(shown);
    const [from, to] = ends();
    const first = new Date(Date.UTC(shown.getUTCFullYear(), shown.getUTCMonth(), 1));
    let day = add(first, -((first.getUTCDay() - start + 7) % 7));
    const rows = [];
    do {
      const row = make(wrapper, 'tr');
      for (let i = 0; i < 7; i += 1, day = add(day, 1)) {
        const text = iso(day);
        const own = day.getUTCMonth() === shown.getUTCMonth();
        const end = [from, to].some((date) => date && iso(date) === text);
        const cell = make(wrapper, 'td', {
          role: 'gridcell', 'aria-label': long.format(day), 'aria-selected': String(end), 'aria-current': text === iso(today) && 'date',
          'aria-disabled': outside(day) && 'true', tabindex: text === iso(shown) ? '0' : '-1',
          'data-rl-day': !own ? 'other' : from && to && day > from && day < to ? 'between' : false,
        }, String(day.getUTCDate()));
        cell.dataset.date = text;
        row.append(cell);
      }
      rows.push(row);
    } while (day.getUTCMonth() === shown.getUTCMonth());
    body.replaceChildren(...rows);
    if (focus) body.querySelector('[tabindex="0"]').focus();
  }
  const isOpen = () => inline || panel.matches(':popover-open');
  const close = () => { if (!inline && isOpen()) panel.hidePopover(); };
  const write = (values) => {
    inputs.forEach((input, i) => { input.value = values[i] ?? ''; });
    for (const input of inputs) for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true }));
    emit(wrapper, 'change', { value: inputs[0].value, start: inputs[0].value, end: inputs.at(-1).value });
  };
  const choose = (date) => {
    if (outside(date)) return;
    shown = date;
    const [from, to] = ends();
    const half = range && from && !to;
    if (half) write([from, date].sort((a, b) => a - b).map(iso)); else write([iso(date)]);
    draw(true);
    if (!range || half) { if (!inline) { close(); button.focus(); } }
  };

  panel.addEventListener('beforetoggle', ({ newState }) => { if (newState === 'open') { shown = ends().find(Boolean) ?? today; draw(); } }, { signal });
  panel.addEventListener('toggle', ({ newState }) => { if (newState === 'open') body.querySelector('[tabindex="0"]').focus(); }, { signal });
  body.addEventListener('click', ({ target }) => { const cell = target.closest('td'); if (cell) choose(parse(cell.dataset.date)); }, { signal });
  body.addEventListener('keydown', (event) => {
    const forward = getComputedStyle(grid).direction === 'rtl' ? -1 : 1;
    const column = (shown.getUTCDay() - start + 7) % 7;
    const next = {
      ArrowRight: () => add(shown, forward), ArrowLeft: () => add(shown, -forward), ArrowDown: () => add(shown, 7), ArrowUp: () => add(shown, -7),
      Home: () => add(shown, -column), End: () => add(shown, 6 - column),
      PageDown: () => addMonths(shown, event.shiftKey ? 12 : 1), PageUp: () => addMonths(shown, event.shiftKey ? -12 : -1),
    }[event.key];
    if (next) { event.preventDefault(); shown = next(); draw(true); }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(shown); }
  }, { signal });
  for (const input of inputs) {
    input.addEventListener('change', () => { const date = parse(input.value); if (date && isOpen()) { shown = date; draw(); } }, { signal });
    input.form?.addEventListener('reset', () => setTimeout(draw), { signal });
  }
  draw();
  const undo = expose(wrapper, {
    open: () => { if (!isOpen()) panel.showPopover(); },
    close,
    toggle: () => { if (!inline) panel.togglePopover(); },
    select: (value) => { const values = [value].flat(); write(values); shown = parse(values[0]) ?? shown; draw(); },
  });
  return () => { undo(); panel.remove(); button?.remove(); wrapper.removeAttribute('data-rl-ready'); };
}

export function initDatepicker(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-datepicker')].map((wrapper) => enhance(wrapper, { ...WORDS, ...messages }, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
