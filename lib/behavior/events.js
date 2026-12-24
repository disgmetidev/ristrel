// One pair of events for everything that opens: rl:open and rl:close on a dialog, a popover or a details, bubbling to the document.
// The native events differ (toggle does not bubble, a dialog has no event for opening in every browser), so this listens to them once.
import { emit } from './emit.js';

export function initEvents(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const known = new WeakMap([...root.querySelectorAll('details[open], dialog[open]')].map((el) => [el, true]));
  const report = (el, open, detail) => {
    if (Boolean(known.get(el)) === open) return;
    known.set(el, open);
    emit(el, open ? 'open' : 'close', detail);
  };
  root.addEventListener('toggle', ({ target, newState }) => {
    if (target.tagName === 'DETAILS') report(target, target.open, { kind: 'details' });
    else if (target.tagName !== 'DIALOG' && target.hasAttribute('popover')) report(target, newState === 'open', { kind: 'popover' });
  }, { capture: true, signal: controller.signal });
  const watcher = new MutationObserver((changes) => {
    for (const { target } of changes) if (target.tagName === 'DIALOG') report(target, target.open, { kind: 'dialog', returnValue: target.returnValue });
  });
  watcher.observe(root, { subtree: true, attributes: true, attributeFilter: ['open'] });
  return () => { controller.abort(); watcher.disconnect(); };
}
