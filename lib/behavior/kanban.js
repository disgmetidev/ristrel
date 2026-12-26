// A board of columns and cards. A card is moved by dragging it, with the arrow keys on its Move button, or from the menu of that button:
// native dragging does not work with a finger or a keyboard, so the button is always there.
// rl:move on the board before the move, with { id, from, to, index }. Cancel it to leave the card where it is.
import { emit, expose } from './emit.js';
import { WORDS, announcer, idOf, make } from './parts.js';

function enhance(board, words, signal) {
  const columns = [...board.querySelectorAll('.rl-kanban-column')];
  const listOf = (column) => column.querySelector('ul, ol');
  const cards = () => columns.flatMap((column) => [...listOf(column).children]);
  const nameOf = (element) => (element.querySelector('h2, h3, h4, strong') ?? element).firstChild.textContent.trim();
  const columnOf = (card) => columns.find((column) => column.contains(card));
  if (!columns.length || columns.some((column) => !listOf(column))) return () => {};
  const live = announcer(board);
  const menu = make(board, 'div', { class: 'rl-popover', popover: '' }, make(board, 'ul', { class: 'rl-stack' }));
  idOf(menu, 'move');
  board.append(menu);
  let current = null;
  let dragged = null;

  const counts = [...board.querySelectorAll('.rl-kanban-count')].map((badge) => [badge, badge.textContent]);
  const count = () => { for (const column of columns) { const badge = column.querySelector('.rl-kanban-count'); if (badge) badge.textContent = listOf(column).children.length; } };
  const move = (card, column, index = listOf(column).children.length) => {
    const others = [...listOf(column).children].filter((other) => other !== card);
    const place = Math.min(Math.max(index, 0), others.length);
    const from = columnOf(card);
    if (from === column && [...listOf(column).children].indexOf(card) === place) return false;
    if (!emit(board, 'move', { id: card.id, from: idOf(from, 'column'), to: idOf(column, 'column'), index: place }, true)) return false;
    const focused = card.contains(board.ownerDocument.activeElement) ? board.ownerDocument.activeElement : null;
    listOf(column).insertBefore(card, others[place] ?? null);
    focused?.focus();
    count();
    live.say(words.moved(nameOf(card), nameOf(column), place + 1, others.length + 1));
    return true;
  };
  // One step in a direction, from the button of the card.
  const step = (card, key) => {
    const column = columnOf(card);
    const index = [...listOf(column).children].indexOf(card);
    if (key === 'ArrowUp' || key === 'ArrowDown') return move(card, column, index + (key === 'ArrowUp' ? -1 : 1));
    const forward = getComputedStyle(board).direction === 'rtl' ? -1 : 1;
    const next = columns[columns.indexOf(column) + (key === 'ArrowRight' ? forward : -forward)];
    return next && move(card, next, index);
  };

  const prepare = (card) => {
    if (card.querySelector(':scope > .rl-kanban-move')) return;
    idOf(card, 'card');
    card.draggable = true;
    card.append(make(board, 'button', { class: 'rl-kanban-move', type: 'button', popovertarget: menu.id, 'aria-label': words.moveCard(nameOf(card)), 'aria-keyshortcuts': 'ArrowUp ArrowDown ArrowLeft ArrowRight' }, words.move));
  };
  const refresh = () => { cards().forEach(prepare); count(); };

  board.addEventListener('click', ({ target }) => {
    const button = target.closest('.rl-kanban-move');
    if (!button) return;
    current = button.parentElement;
    const own = columnOf(current);
    const item = (text, run) => {
      const choice = make(board, 'button', { class: 'rl-button', type: 'button' }, text);
      choice.addEventListener('click', () => { menu.hidePopover(); run(); button.focus(); });
      return make(board, 'li', {}, choice);
    };
    menu.firstElementChild.replaceChildren(
      ...columns.filter((column) => column !== own).map((column) => item(words.to(nameOf(column)), () => move(current, column))),
      item(words.up, () => step(current, 'ArrowUp')), item(words.down, () => step(current, 'ArrowDown')),
    );
  }, { signal, capture: true });
  board.addEventListener('keydown', (event) => {
    const button = event.target.closest('.rl-kanban-move');
    if (!button || !/^Arrow/.test(event.key) || menu.matches(':popover-open')) return;
    event.preventDefault();
    // initMenu opens a menu with the down arrow.
    event.stopPropagation();
    step(button.parentElement, event.key);
  }, { signal });

  board.addEventListener('dragstart', (event) => {
    dragged = cards().find((card) => card === event.target) ?? null;
    if (!dragged) return;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', dragged.id);
    dragged.setAttribute('data-rl-dragging', '');
  }, { signal });
  const place = (event) => {
    const column = dragged && event.target.closest('.rl-kanban-column');
    if (!column || !columns.includes(column)) return null;
    const others = [...listOf(column).children].filter((card) => card !== dragged);
    const after = others.findIndex((card) => { const { top, height } = card.getBoundingClientRect(); return event.clientY < top + height / 2; });
    return { column, index: after < 0 ? others.length : after };
  };
  const over = (column) => { for (const other of columns) other.toggleAttribute('data-rl-over', other === column); };
  board.addEventListener('dragover', (event) => { const to = place(event); if (to) { event.preventDefault(); over(to.column); } }, { signal });
  board.addEventListener('drop', (event) => { const to = place(event); if (to) { event.preventDefault(); move(dragged, to.column, to.index); } }, { signal });
  board.addEventListener('dragend', () => { dragged?.removeAttribute('data-rl-dragging'); dragged = null; over(null); }, { signal });

  refresh();
  const find = (id) => board.querySelector(`#${CSS.escape(id)}`);
  const undo = expose(board, { refresh, move: (card, column, index) => move(find(card), find(column), index) });
  return () => {
    undo();
    live.remove();
    menu.remove();
    for (const [badge, text] of counts) badge.textContent = text;
    for (const card of cards()) { card.removeAttribute('draggable'); card.querySelector(':scope > .rl-kanban-move')?.remove(); }
  };
}

export function initKanban(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-kanban')].map((board) => enhance(board, { ...WORDS, ...messages }, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
