// Turns a list of in-page links into a tab list (WAI-ARIA APG tabs, automatic activation).
import { emit, expose } from './emit.js';

let count = 0;

function enhance(list, signal) {
  const tabs = [...list.querySelectorAll('a[href^="#"]')];
  const panels = tabs.map((tab) => list.ownerDocument.getElementById(tab.hash.slice(1)));
  if (tabs.length === 0 || panels.includes(null)) return () => {};

  const items = [...list.children];
  list.setAttribute('role', 'tablist');
  for (const item of items) item.setAttribute('role', 'presentation');

  const generated = [];
  tabs.forEach((tab, i) => {
    if (!tab.id) {
      tab.id = `rl-tab-${++count}`;
      generated.push(tab);
    }
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
  });

  let selected = -1;
  function select(index, byPerson) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    const changed = byPerson && index !== selected;
    selected = index;
    // In a list that scrolls sideways the chosen tab is brought into view.
    if (byPerson) tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (changed) emit(list, 'change', { index, id: panels[index].id });
  }
  const fromHash = tabs.findIndex((tab) => tab.hash === list.ownerDocument.location.hash);
  select(Math.max(fromHash, 0));

  list.addEventListener('click', (event) => {
    const index = tabs.indexOf(event.target.closest('a'));
    if (index < 0) return;
    event.preventDefault();
    select(index, true);
  }, { signal });

  list.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(event.target);
    const forward = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
    const targets = {
      ArrowRight: current + forward, ArrowLeft: current - forward,
      Home: 0, End: tabs.length - 1, ' ': current,
    };
    if (current < 0 || !(event.key in targets)) return;
    event.preventDefault();
    const next = (targets[event.key] + tabs.length) % tabs.length;
    select(next, true);
    tabs[next].focus();
  }, { signal });

  // select(2) or select('panel-id').
  const undo = expose(list, { select: (which) => { const index = typeof which === 'number' ? which : panels.findIndex((panel) => panel.id === which); if (tabs[index]) select(index, true); } });

  return () => {
    undo();
    list.removeAttribute('role');
    for (const item of items) item.removeAttribute('role');
    for (const tab of tabs) for (const name of ['role', 'aria-controls', 'aria-selected', 'tabindex']) tab.removeAttribute(name);
    for (const panel of panels) for (const name of ['role', 'aria-labelledby', 'tabindex', 'hidden']) panel.removeAttribute(name);
    for (const tab of generated) tab.removeAttribute('id');
  };
}

export function initTabs(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const restores = [...root.querySelectorAll('[data-rl-tabs]')].map((list) => enhance(list, controller.signal));
  return () => {
    controller.abort();
    for (const restore of restores) restore();
  };
}
