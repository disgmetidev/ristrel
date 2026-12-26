// What the app components share: ids, text without accents, a live region, a list of options, and the words they write.

// Every text these components write, in English. Pass others in `messages` for another language.
export const WORDS = {
  results: (count) => (count === 1 ? '1 result' : `${count} results`),
  remove: (name) => `Remove ${name}`,
  calendar: 'Calendar', previousMonth: 'Previous month', nextMonth: 'Next month', chooseDate: 'Choose a date',
  previousPage: 'Previous', nextPage: 'Next', pages: 'Pages', rows: (from, to, total) => `${from} to ${to} of ${total}`,
  resize: (name) => `Width of ${name}`,
  move: 'Move', moveCard: (name) => `Move ${name}`, to: (column) => `To ${column}`, up: 'Up', down: 'Down',
  moved: (name, column, at, total) => `${name} is in ${column}, ${at} of ${total}`,
  close: 'Close', messages: 'Messages',
};

let count = 0;
export function idOf(element, kind) {
  element.id ||= `rl-${kind}-${++count}`;
  return element.id;
}

export function plain(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function make(owner, tag, attributes = {}, ...children) {
  const element = owner.ownerDocument.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) if (value !== undefined && value !== false) element.setAttribute(name, value === true ? '' : value);
  element.append(...children);
  return element;
}

// A region that is read when its text changes. The text of the same words twice differs by a space, or the second is not read.
export function announcer(host) {
  const region = make(host, 'p', { class: 'rl-visually-hidden', role: 'status' });
  host.append(region);
  return {
    say(text) { region.textContent = region.textContent === text ? `${text}\u00a0` : text; },
    remove() { region.remove(); },
  };
}

// The options of a listbox that a text field moves through: the focus stays in the field, aria-activedescendant says where it is.
export function listbox(field, list, options) {
  // A list that scrolls is a stop for Tab in Chromium; the focus belongs in the field.
  list.tabIndex = -1;
  let active = null;
  const visible = () => options().filter((option) => !option.closest('[hidden]') && option.getAttribute('aria-disabled') !== 'true');
  const go = (option) => {
    active?.removeAttribute('data-rl-active');
    active = option ?? null;
    if (!active) { field.removeAttribute('aria-activedescendant'); return; }
    active.setAttribute('data-rl-active', '');
    field.setAttribute('aria-activedescendant', idOf(active, 'option'));
    active.scrollIntoView({ block: 'nearest' });
  };
  return {
    go,
    active: () => active,
    first: () => go(visible()[0]),
    step(by) {
      const all = visible();
      if (all.length) go(all[(all.indexOf(active) + (active || by > 0 ? by : 0) + all.length) % all.length]);
    },
  };
}
