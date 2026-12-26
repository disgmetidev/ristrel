// A data table that sorts, filters, selects rows, changes the width of its columns and splits in pages. It stays a native table, so a screen
// reader reads it with its own table commands, and without this module every row is on the page.
// rl:change on the rl-grid-data, with { sort, direction, matches, page, selected }.
import { emit, expose } from './emit.js';
import { WORDS, announcer, idOf, make, plain } from './parts.js';

// What a cell is sorted by: the value of a <data>, the datetime of a <time>, or its text.
const valueOf = (cell) => {
  const typed = cell?.querySelector('data[value], time[datetime]');
  return typed?.getAttribute(typed.localName === 'data' ? 'value' : 'datetime') ?? cell?.textContent.trim() ?? '';
};
const number = (text) => (text === '' ? NaN : Number(text));

function enhance(host, words, signal) {
  const table = host.querySelector('table');
  const body = table?.tBodies[0];
  if (!body) return () => {};
  const page = host.ownerDocument;
  const region = table.closest('[role="region"]') ?? table;
  const heads = [...table.tHead.rows[0].cells];
  const controls = [...page.querySelectorAll(`[data-rl-filter-for="${CSS.escape(idOf(host, 'grid'))}"]`)];
  const all = table.tHead.querySelector('input[type="checkbox"]');
  const size = Number(host.dataset.rlPageSize) || Infinity;
  const added = [];
  const live = announcer(host);
  let rows = [];
  let matches = [];
  let shown = [];
  let at = 0;
  const collator = new Intl.Collator(host.closest('[lang]')?.lang || undefined, { numeric: true, sensitivity: 'base' });

  const sorted = () => heads.find((head) => /ending$/.test(head.getAttribute('aria-sort') ?? ''));
  const box = (row) => row.querySelector('input[type="checkbox"]');
  const picked = () => rows.filter((row) => box(row)?.checked);
  const report = () => {
    const head = sorted();
    emit(host, 'change', { sort: head ? heads.indexOf(head) : -1, direction: head?.getAttribute('aria-sort') ?? 'none', matches: matches.length, page: at, selected: picked().map((row) => box(row).value) });
  };

  const order = () => {
    const head = sorted();
    if (!head) return;
    const column = heads.indexOf(head);
    const sign = head.getAttribute('aria-sort') === 'descending' ? -1 : 1;
    // Each value is read once: reading the page inside the comparison is what makes a long table slow.
    const keyed = rows.map((row) => { const text = valueOf(row.cells[column]); return { row, text, amount: number(text) }; });
    const numeric = keyed.every(({ text, amount }) => text === '' || !Number.isNaN(amount));
    keyed.sort((a, b) => sign * (numeric ? (a.amount || 0) - (b.amount || 0) : collator.compare(a.text, b.text)));
    rows = keyed.map(({ row }) => row);
    body.append(...rows);
  };
  const filter = () => {
    const texts = controls.filter((control) => control.matches('input')).flatMap((control) => plain(control.value).split(' ')).filter(Boolean);
    const exact = controls.filter((control) => control.matches('select') || control.getAttribute('aria-pressed') === 'true').map((control) => plain(control.value)).filter(Boolean);
    matches = rows.filter((row) => {
      if (!texts.length && !exact.length) return true;
      const cells = [...row.cells].map((cell) => plain(cell.textContent));
      const line = cells.join(' ');
      return texts.every((text) => line.includes(text)) && exact.every((text) => cells.includes(text));
    });
  };
  const pages = () => Math.max(1, Math.ceil(matches.length / size));
  let pager = null;
  const draw = () => {
    at = Math.min(at, pages() - 1);
    shown = size === Infinity ? matches : matches.slice(at * size, (at + 1) * size);
    const visible = new Set(shown);
    for (const row of rows) if (row.hidden === visible.has(row)) row.hidden = !row.hidden;
    if (!['loading', 'error'].includes(host.dataset.rlState)) { if (matches.length) delete host.dataset.rlState; else host.dataset.rlState = 'empty'; }
    if (pager) {
      pager.text.textContent = words.rows(matches.length ? at * size + 1 : 0, at * size + shown.length, matches.length);
      pager.back.setAttribute('aria-disabled', String(at === 0));
      pager.next.setAttribute('aria-disabled', String(at >= pages() - 1));
    }
    mark();
  };
  const mark = () => {
    if (!all) return;
    const boxes = shown.map(box).filter(Boolean);
    const on = boxes.filter((input) => input.checked).length;
    all.checked = on > 0 && on === boxes.length;
    all.indeterminate = on > 0 && on < boxes.length;
  };
  const update = (say) => { filter(); draw(); if (say) live.say(words.results(matches.length)); };

  for (const head of heads.filter((cell) => cell.hasAttribute('data-rl-sort'))) {
    const button = make(host, 'button', { class: 'rl-sort', type: 'button' }, ...head.childNodes);
    head.append(button);
    added.push(() => button.replaceWith(...button.childNodes));
    button.addEventListener('click', () => sort(heads.indexOf(head)), { signal });
  }
  const sort = (column, direction) => {
    const head = heads[column];
    const next = direction ?? (head.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending');
    for (const other of heads) other.removeAttribute('aria-sort');
    head.setAttribute('aria-sort', next);
    order();
    update();
    report();
  };

  if (host.hasAttribute('data-rl-resizable')) {
    const freeze = () => {
      if (table.style.tableLayout === 'fixed') return;
      const widths = heads.map((head) => head.offsetWidth);
      heads.forEach((head, i) => { head.style.inlineSize = `${widths[i]}px`; });
      table.style.inlineSize = 'max-content';
      table.style.tableLayout = 'fixed';
    };
    for (const head of heads.filter((cell) => cell.textContent.trim())) {
      const handle = make(host, 'span', { class: 'rl-resizer', role: 'separator', tabindex: '0', 'aria-orientation': 'vertical', 'aria-label': words.resize(head.textContent.trim()), 'aria-valuemin': '48', 'aria-valuemax': '800', 'aria-valuenow': head.offsetWidth });
      const set = (width) => {
        freeze();
        const value = Math.round(Math.min(800, Math.max(48, width)));
        head.style.inlineSize = `${value}px`;
        handle.setAttribute('aria-valuenow', value);
      };
      const forward = () => (getComputedStyle(table).direction === 'rtl' ? -1 : 1);
      handle.addEventListener('keydown', (event) => {
        const by = { ArrowRight: 16, ArrowLeft: -16 }[event.key];
        if (by) { event.preventDefault(); set(head.offsetWidth + by * forward()); }
      }, { signal });
      handle.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        handle.focus();
        handle.setPointerCapture(event.pointerId);
        const from = event.clientX;
        const width = head.offsetWidth;
        const drag = (now) => set(width + (now.clientX - from) * forward());
        handle.addEventListener('pointermove', drag, { signal });
        handle.addEventListener('lostpointercapture', () => handle.removeEventListener('pointermove', drag), { once: true, signal });
      }, { signal });
      head.append(handle);
      added.push(() => { handle.remove(); head.style.inlineSize = ''; });
    }
    added.push(() => { table.style.tableLayout = ''; table.style.inlineSize = ''; });
  }

  const turn = (to) => { const next = Math.min(Math.max(to, 0), pages() - 1); if (next === at) return; at = next; draw(); live.say(pager.text.textContent); region.scrollTop = 0; report(); };
  if (size !== Infinity) {
    const button = (text, by) => { const element = make(host, 'button', { class: 'rl-button', type: 'button', 'data-rl-size': 'small' }, text); element.addEventListener('click', () => turn(at + by), { signal }); return element; };
    pager = { text: make(host, 'span'), back: button(words.previousPage, -1), next: button(words.nextPage, 1) };
    const nav = make(host, 'nav', { class: 'rl-grid-pages', 'aria-label': words.pages }, pager.text, pager.back, pager.next);
    host.append(nav);
    added.push(() => nav.remove());
  }

  for (const control of controls) {
    control.addEventListener(control.matches('button') ? 'click' : 'input', () => {
      if (control.matches('button')) for (const other of controls) if (other.matches('button')) other.setAttribute('aria-pressed', String(other === control));
      at = 0;
      update(true);
      report();
    }, { signal });
  }
  table.addEventListener('change', ({ target }) => {
    if (target.type !== 'checkbox') return;
    if (target === all) for (const input of shown.map(box)) if (input && !input.disabled) input.checked = all.checked;
    mark();
    report();
  }, { signal });

  const refresh = () => { rows = [...body.rows]; order(); update(); };
  refresh();
  const undo = expose(host, {
    refresh,
    sort,
    page: turn,
    selected: () => picked().map((row) => box(row).value),
    // Says that the rows are on their way, that they did not come, or that they are there: 'loading', 'error' or nothing.
    state(name) {
      if (name) host.dataset.rlState = name; else delete host.dataset.rlState;
      if (name === 'loading') region.setAttribute('aria-busy', 'true'); else region.removeAttribute('aria-busy');
      if (!name) refresh();
    },
  });
  return () => { undo(); live.remove(); added.forEach((remove) => remove()); for (const row of rows) row.hidden = false; delete host.dataset.rlState; };
}

export function initDatagrid(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-grid-data')].map((host) => enhance(host, { ...WORDS, ...messages }, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
