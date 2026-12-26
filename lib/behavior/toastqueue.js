// Messages that wait their turn: at most `limit` on the page, the rest in order. The time of a message stops while the pointer or the focus is
// on the queue. A message with ms: 0 stays until it is closed.
import { WORDS, make } from './parts.js';

export function toastQueue({ limit = 3, ms = 5000, messages, root = globalThis.document } = {}) {
  const words = { ...WORDS, ...messages };
  const host = { ownerDocument: root };
  const list = make(host, 'ol', { class: 'rl-toast-queue', 'aria-label': words.messages, popover: 'manual' });
  root.body.append(list);
  const waiting = [];
  const shown = new Set();
  let over = false;
  let inside = false;

  const start = (toast) => { if (!toast.ms || over || inside || toast.timer) return; toast.since = Date.now(); toast.timer = setTimeout(toast.close, toast.left); };
  const stop = (toast) => { if (!toast.timer) return; clearTimeout(toast.timer); toast.timer = 0; toast.left -= Date.now() - toast.since; };
  const hold = () => { for (const toast of shown) (over || inside ? stop : start)(toast); };
  const fill = () => {
    while (shown.size < limit && waiting.length) {
      const toast = waiting.shift();
      shown.add(toast);
      list.append(toast.item);
      if (!list.matches(':popover-open')) list.showPopover();
      // The text comes after the region is in the page, or it is not read.
      requestAnimationFrame(() => { toast.text.textContent = toast.words; });
      start(toast);
    }
    if (!shown.size) {
      over = inside = false;
      if (list.matches(':popover-open')) list.hidePopover();
    }
  };
  // Not with :hover: Firefox 132 still matches it during pointerleave.
  for (const type of ['pointerenter', 'pointerleave']) list.addEventListener(type, () => { over = type === 'pointerenter'; hold(); });
  for (const type of ['focusin', 'focusout']) list.addEventListener(type, (event) => { inside = type === 'focusin' || list.contains(event.relatedTarget); hold(); });

  return {
    element: list,
    add(text, { tone, ms: own = ms, action } = {}) {
      const toast = { words: text, ms: own, left: own, timer: 0 };
      toast.close = () => {
        stop(toast);
        const at = waiting.indexOf(toast);
        if (at >= 0) waiting.splice(at, 1);
        toast.item.remove();
        shown.delete(toast);
        // The button that had the focus may be gone, and not every browser sends focusout for it.
        inside = list.matches(':focus-within');
        over &&= list.matches(':hover');
        hold();
        fill();
      };
      toast.text = make(host, 'p', { role: 'status' });
      const close = make(host, 'button', { class: 'rl-close', type: 'button', 'aria-label': words.close });
      close.addEventListener('click', toast.close);
      toast.item = make(host, 'li', { 'data-rl-tone': tone }, toast.text);
      if (action) {
        const button = make(host, 'button', { class: 'rl-button', type: 'button', 'data-rl-size': 'small' }, action.label);
        button.addEventListener('click', () => { action.run(); toast.close(); });
        toast.item.append(button);
      }
      toast.item.append(close);
      waiting.push(toast);
      fill();
      return { close: toast.close };
    },
    clear() { waiting.length = 0; for (const toast of [...shown]) toast.close(); },
    remove() { this.clear(); list.remove(); },
  };
}
