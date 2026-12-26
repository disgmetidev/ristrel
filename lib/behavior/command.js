// A command palette: a dialog with a text field and a list of buttons or links. The list is a listbox and the focus stays in the field
// (WAI-ARIA APG, combobox with a listbox). Without this module the dialog opens and the buttons work with Tab.
// rl:select on the dialog, with { value, id }. Cancel it to keep the dialog open.
import { emit } from './emit.js';
import { WORDS, announcer, idOf, listbox, plain } from './parts.js';

const isMac = () => /mac|iphone|ipad/i.test(globalThis.navigator?.platform ?? '');

// "mod+k" is Command on a Mac and Control in the others.
export function matchesShortcut(event, shortcut) {
  const keys = shortcut.toLowerCase().split('+');
  const key = keys.pop();
  const wants = (name) => keys.includes(name) || (keys.includes('mod') && name === (isMac() ? 'meta' : 'ctrl'));
  return event.key.toLowerCase() === key && event.ctrlKey === wants('ctrl') && event.metaKey === wants('meta') && event.shiftKey === wants('shift') && event.altKey === wants('alt');
}

function enhance(dialog, words, signal) {
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('.rl-options');
  if (!field || !list) return () => {};
  const items = [...list.children];
  const options = () => [...list.querySelectorAll('button, a[href]')];
  const empty = dialog.querySelector('[data-rl-when="empty"]');
  const live = announcer(dialog);
  const box = listbox(field, list, options);

  const attributes = { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'true', 'aria-controls': idOf(list, 'options'), autocomplete: 'off' };
  for (const [name, value] of Object.entries(attributes)) field.setAttribute(name, value);
  list.setAttribute('role', 'listbox');
  const named = list.hasAttribute('aria-label');
  if (!named) list.setAttribute('aria-label', dialog.getAttribute('aria-label') ?? field.getAttribute('aria-label') ?? words.results(options().length));
  for (const item of items) item.setAttribute('role', 'presentation');
  for (const option of options()) { option.setAttribute('role', 'option'); option.tabIndex = -1; }

  const filter = (say) => {
    const query = plain(field.value).split(' ');
    for (const item of items) item.hidden = !query.every((word) => plain(`${item.textContent} ${item.dataset.rlWords ?? ''}`).includes(word));
    const shown = items.filter((item) => !item.hidden).length;
    if (empty) empty.hidden = shown > 0;
    box.first();
    if (say) live.say(words.results(shown));
  };
  field.addEventListener('input', () => filter(true), { signal });
  field.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); box.step(event.key === 'ArrowDown' ? 1 : -1); }
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); box.active()?.click(); }
  }, { signal });
  list.addEventListener('pointermove', ({ target }) => { const option = target.closest('[role="option"]'); if (option && option !== box.active()) box.go(option); }, { signal });
  list.addEventListener('click', ({ target }) => {
    const option = target.closest('[role="option"]');
    if (option && emit(dialog, 'select', { value: option.value || option.textContent.trim(), id: option.id }, true)) dialog.close();
  }, { signal });
  dialog.addEventListener('close', () => { field.value = ''; filter(); }, { signal });
  if (dialog.dataset.rlShortcut) {
    dialog.ownerDocument.addEventListener('keydown', (event) => {
      if (!matchesShortcut(event, dialog.dataset.rlShortcut)) return;
      event.preventDefault();
      if (dialog.open) dialog.close(); else dialog.showModal();
    }, { signal });
  }
  filter();
  return () => {
    live.remove();
    for (const name of [...Object.keys(attributes), 'aria-activedescendant']) field.removeAttribute(name);
    list.removeAttribute('role');
    list.removeAttribute('tabindex');
    if (!named) list.removeAttribute('aria-label');
    for (const item of items) { item.removeAttribute('role'); item.hidden = false; }
    for (const option of options()) { option.removeAttribute('role'); option.removeAttribute('tabindex'); option.removeAttribute('data-rl-active'); }
  };
}

export function initCommand(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('dialog.rl-command')].map((dialog) => enhance(dialog, { ...WORDS, ...messages }, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
