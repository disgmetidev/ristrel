// A button with data-rl-dismiss removes the notice, card or surface it is in. rl:close fires on it first; preventDefault keeps it.
// The focus goes to what comes next, so it is not lost with the element.
import { emit } from './emit.js';

export function initDismiss(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-rl-dismiss]');
    const box = button?.closest('.rl-notice, .rl-card, .rl-surface, .rl-toast');
    if (!box || !emit(box, 'close', { kind: 'dismiss' }, true)) return;
    const focusable = [...box.ownerDocument.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select, textarea, summary, [tabindex="0"]')];
    const next = focusable.slice(focusable.indexOf(button) + 1).find((el) => !box.contains(el) && el.getClientRects().length);
    box.remove();
    next?.focus({ preventScroll: true });
  }, { signal: controller.signal });
  return () => controller.abort();
}
