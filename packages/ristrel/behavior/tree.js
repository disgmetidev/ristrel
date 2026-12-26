// A tree of folders or pages, from nested lists and details (WAI-ARIA APG, navigation tree view). Without this module it is a list of links
// and native details. The module writes an element in the place of each details, because a details cannot be an item of a tree.
// rl:select on the tree, with { id, value }; rl:open and rl:close with { kind: 'tree', id }. The id is that of the li.
import { emit, expose } from './emit.js';
import { idOf, make, plain } from './parts.js';

function enhance(tree, signal) {
  const undo = [];
  const items = [...tree.querySelectorAll('li')].map((item) => {
    const details = item.querySelector(':scope > details');
    const summary = details?.querySelector(':scope > summary');
    const list = details?.querySelector(':scope > :is(ul, ol)');
    const node = summary ? make(tree, 'span', {}, ...summary.childNodes) : item.querySelector(':scope > :is(a, button, span)');
    return { item, details, summary, list, node, open: Boolean(details?.open) };
  }).filter(({ node }) => node);
  const by = (id) => items.find(({ item }) => item.id === id);
  const parent = ({ item }) => items.find(({ list }) => list && list === item.parentElement);
  const visible = () => items.filter((entry) => { for (let up = parent(entry); up; up = parent(up)) if (!up.open) return false; return true; });
  const stop = (entry) => { for (const { node } of items) node.tabIndex = node === entry.node ? 0 : -1; };
  const focus = (entry) => { stop(entry); entry.node.focus(); };
  const valueOf = ({ item, node }) => item.dataset.value ?? node.textContent.trim();
  const mark = (entry) => { for (const { node } of items) node.setAttribute('aria-selected', String(node === entry.node)); };
  const select = (entry) => { mark(entry); emit(tree, 'select', { id: entry.item.id, value: valueOf(entry) }); };
  const set = (entry, open) => {
    if (!entry?.list || entry.open === open) return;
    entry.open = open;
    entry.list.hidden = !open;
    entry.node.setAttribute('aria-expanded', String(open));
    emit(tree, open ? 'open' : 'close', { kind: 'tree', id: entry.item.id });
  };

  tree.setAttribute('role', 'tree');
  undo.push(() => tree.removeAttribute('role'));
  for (const { item, details, summary, list, node, open } of items) {
    idOf(item, 'item');
    item.setAttribute('role', 'none');
    node.setAttribute('role', 'treeitem');
    node.setAttribute('aria-selected', String(node.matches('[aria-current]:not([aria-current="false"])')));
    node.tabIndex = -1;
    if (summary) {
      if (summary.matches('[aria-current]')) node.setAttribute('aria-current', summary.getAttribute('aria-current'));
      list.hidden = !open;
      list.setAttribute('role', 'group');
      node.setAttribute('aria-expanded', String(open));
      node.setAttribute('aria-owns', idOf(list, 'branch'));
      details.replaceWith(node, list);
      undo.push(() => { summary.append(...node.childNodes); list.hidden = false; list.removeAttribute('role'); node.replaceWith(details); details.append(list); });
    } else undo.push(() => { for (const name of ['role', 'aria-selected', 'tabindex']) node.removeAttribute(name); });
    undo.push(() => item.removeAttribute('role'));
  }
  const all = visible();
  const first = all.find(({ node }) => node.getAttribute('aria-selected') === 'true') ?? all[0];
  if (first) stop(first);

  tree.addEventListener('click', ({ target }) => {
    const entry = items.find(({ node }) => node.contains(target));
    if (!entry) return;
    focus(entry);
    set(entry, !entry.open);
    select(entry);
  }, { signal });
  let typed = '';
  let clock;
  tree.addEventListener('keydown', (event) => {
    const entry = items.find(({ node }) => node === event.target);
    if (!entry || event.ctrlKey || event.metaKey || event.altKey) return;
    const list = visible();
    const at = list.indexOf(entry);
    const rtl = getComputedStyle(tree).direction === 'rtl';
    const key = rtl ? { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight' }[event.key] ?? event.key : event.key;
    const to = { ArrowDown: list[at + 1], ArrowUp: list[at - 1], Home: list[0], End: list.at(-1) };
    if (key in to) { if (to[key]) focus(to[key]); } else if (key === 'ArrowRight') {
      if (entry.list && !entry.open) set(entry, true); else if (entry.list) focus(list[at + 1]);
    } else if (key === 'ArrowLeft') {
      if (entry.open) set(entry, false); else if (parent(entry)) focus(parent(entry));
    } else if (key === 'Enter' || key === ' ') entry.node.click();
    else if (key.length === 1) {
      typed += key;
      clearTimeout(clock);
      clock = setTimeout(() => { typed = ''; }, 500);
      const from = typed.length > 1 ? at : at + 1;
      const found = [...list.slice(from), ...list.slice(0, from)].find(({ node }) => plain(node.textContent).startsWith(plain(typed)));
      if (found) focus(found);
    } else return;
    event.preventDefault();
  }, { signal });

  undo.push(expose(tree, {
    open: (id) => set(by(id), true),
    close: (id) => set(by(id), false),
    toggle: (id) => { const entry = by(id); set(entry, !entry?.open); },
    select(id) {
      const entry = by(id);
      if (!entry) return;
      for (let up = parent(entry); up; up = parent(up)) set(up, true);
      stop(entry);
      select(entry);
    },
  }));
  return () => { clearTimeout(clock); undo.reverse().forEach((remove) => remove()); };
}

export function initTree(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-tree')].map((tree) => enhance(tree, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
