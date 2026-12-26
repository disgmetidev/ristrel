// A select that can be searched, for one value or for several (WAI-ARIA APG, editable combobox with list autocomplete).
// The select stays in the page and holds the value, so a form sends it, a reset clears it and it works without this module.
// rl:change on the wrapper, with { value, values }; the select fires its own input and change.
import { emit, expose } from './emit.js';
import { WORDS, announcer, idOf, listbox, make, plain } from './parts.js';

function enhance(wrapper, words, signal) {
  const select = wrapper.querySelector('select');
  if (!select) return () => {};
  const many = select.multiple;
  const page = select.ownerDocument;
  const label = page.querySelector(`label[for="${CSS.escape(idOf(select, 'select'))}"]`);
  const field = make(select, 'input', { class: 'rl-input', type: 'text', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', autocomplete: 'off' });
  const list = make(select, 'ul', { class: 'rl-options', role: 'listbox', 'aria-multiselectable': many && 'true', hidden: true });
  const chips = many ? make(select, 'ul', { class: 'rl-combobox-chips' }) : null;
  field.setAttribute('aria-controls', idOf(list, 'options'));
  const name = select.getAttribute('aria-label') ?? label?.textContent.trim() ?? '';
  list.setAttribute('aria-label', name);
  if (label) label.htmlFor = idOf(field, 'field'); else field.setAttribute('aria-label', name);
  const before = { tabIndex: select.getAttribute('tabindex'), className: select.className };
  select.className = 'rl-visually-hidden';
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  wrapper.append(...(chips ? [chips] : []), field, list);
  wrapper.setAttribute('data-rl-ready', '');
  const live = announcer(wrapper);
  const items = () => [...list.children];
  const box = listbox(field, list, items);
  let typed = false;

  const chosen = () => [...select.selectedOptions].filter((option) => option.value !== '');
  const draw = () => {
    list.replaceChildren(...[...select.options].filter((option) => option.value !== '').map((option) => {
      const item = make(select, 'li', { role: 'option', 'aria-selected': String(option.selected), 'aria-disabled': option.disabled && 'true' }, option.text);
      item.dataset.index = option.index;
      idOf(item, 'option');
      return item;
    }));
    const placeholder = [...select.options].find((option) => option.value === '')?.text;
    if (placeholder) field.placeholder = placeholder;
    if (!many) field.value = chosen()[0]?.text ?? '';
    chips?.replaceChildren(...chosen().map((option) => {
      const button = make(select, 'button', { class: 'rl-pill', type: 'button', 'aria-label': words.remove(option.text) }, option.text);
      button.addEventListener('click', () => { set(option, false); field.focus(); });
      return make(select, 'li', {}, button);
    }));
    copy();
  };
  // What the validation and the page write on the select is said by the field.
  const copy = () => {
    field.disabled = select.disabled;
    for (const attribute of ['aria-invalid', 'aria-describedby']) {
      const value = select.getAttribute(attribute);
      if (value === null) field.removeAttribute(attribute); else field.setAttribute(attribute, value);
    }
    field.toggleAttribute('aria-required', false);
    if (select.required) field.setAttribute('aria-required', 'true');
  };
  const report = () => {
    for (const type of ['input', 'change']) select.dispatchEvent(new Event(type, { bubbles: true }));
    emit(wrapper, 'change', { value: select.value, values: chosen().map((option) => option.value) });
  };
  const set = (option, on) => {
    if (many) option.selected = on; else select.selectedIndex = option.index;
    draw();
    report();
  };
  const isOpen = () => !list.hidden;
  const filter = (say) => {
    const query = typed ? plain(field.value) : '';
    for (const item of items()) item.hidden = !plain(item.textContent).includes(query);
    if (say) live.say(words.results(items().filter((item) => !item.hidden).length));
  };
  const open = () => {
    if (isOpen() || field.disabled) return;
    list.hidden = false;
    field.setAttribute('aria-expanded', 'true');
    filter();
    box.go(items().find((item) => item.getAttribute('aria-selected') === 'true') ?? null);
  };
  const close = () => {
    if (!isOpen()) return;
    // An emptied field clears a value that may be empty.
    const blank = [...select.options].find((option) => option.value === '');
    if (!many && typed && field.value.trim() === '' && blank && !blank.selected) set(blank, true);
    list.hidden = true;
    typed = false;
    field.setAttribute('aria-expanded', 'false');
    box.go(null);
    field.value = many ? '' : chosen()[0]?.text ?? '';
  };
  const choose = (item) => {
    const option = select.options[item.dataset.index];
    if (option.disabled) return;
    set(option, !option.selected);
    typed = false;
    field.value = many ? '' : option.text;
    if (many) { filter(); box.go(items().find((other) => other.dataset.index === item.dataset.index)); } else close();
  };

  field.addEventListener('click', open, { signal });
  field.addEventListener('input', () => { typed = true; open(); filter(true); box.first(); }, { signal });
  field.addEventListener('keydown', (event) => {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const closed = !isOpen();
      open();
      if (!closed || !box.active()) box.step(key === 'ArrowDown' ? 1 : -1);
    } else if (key === 'Enter' && isOpen() && !event.isComposing) {
      event.preventDefault();
      if (box.active()) choose(box.active()); else close();
    } else if (key === 'Escape' && isOpen()) {
      // The Escape that closes the list must not close the dialog around it.
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (key === 'Backspace' && many && field.value === '' && chosen().length) set(chosen().at(-1), false);
  }, { signal });
  list.addEventListener('pointerdown', (event) => event.preventDefault(), { signal });
  list.addEventListener('click', ({ target }) => { const item = target.closest('[role="option"]'); if (item) choose(item); }, { signal });
  wrapper.addEventListener('focusout', ({ relatedTarget }) => { if (!wrapper.contains(relatedTarget)) close(); }, { signal });
  // The validation puts the focus on the control that failed.
  select.addEventListener('focus', () => field.focus(), { signal });
  // A page that changes the select and fires its event sees the field follow.
  select.addEventListener('change', draw, { signal });
  select.form?.addEventListener('reset', () => setTimeout(draw), { signal });
  const watcher = new MutationObserver((changes) => { if (changes.some(({ type }) => type === 'childList')) draw(); else copy(); });
  watcher.observe(select, { childList: true, attributes: true, attributeFilter: ['disabled', 'aria-invalid', 'aria-describedby', 'required'] });
  draw();

  const undo = expose(wrapper, {
    open: () => { field.focus(); open(); },
    close,
    toggle: () => (isOpen() ? close() : (field.focus(), open())),
    select(value) {
      const wanted = [value].flat().map(String);
      for (const option of select.options) if (many) option.selected = wanted.includes(option.value);
      if (!many) select.value = wanted[0] ?? '';
      draw();
      report();
    },
  });
  return () => {
    undo();
    watcher.disconnect();
    for (const element of [field, list, chips]) element?.remove();
    live.remove();
    if (label) label.htmlFor = select.id;
    select.className = before.className;
    select.removeAttribute('aria-hidden');
    if (before.tabIndex === null) select.removeAttribute('tabindex'); else select.setAttribute('tabindex', before.tabIndex);
    wrapper.removeAttribute('data-rl-ready');
  };
}

export function initCombobox(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-combobox, .rl-multiselect')].map((wrapper) => enhance(wrapper, { ...WORDS, ...messages }, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
