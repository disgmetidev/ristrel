// Methods on the native elements that open: toggle() and hide() on a dialog, show(), hide() and toggle() on a popover, a details and the
// region of a data-rl-toggle button. `open` is already a property of a dialog and a details, so no method takes that name there.

import { expose } from './emit.js';

export function initMethods(root = globalThis.document) {
  if (!root) return () => {};
  const undo = [];
  const add = (element, isOpen, show, hide) => undo.push(expose(element, { show, hide, toggle: () => (isOpen() ? hide() : show()) }));
  for (const dialog of root.querySelectorAll('dialog.rl-dialog')) {
    // show() and showModal() stay the native ones.
    undo.push(expose(dialog, { hide: (value) => dialog.close(value), toggle: () => (dialog.open ? dialog.close() : dialog.showModal()) }));
  }
  for (const details of root.querySelectorAll('details')) add(details, () => details.open, () => { details.open = true; }, () => { details.open = false; });
  for (const popover of root.querySelectorAll('[popover]')) {
    if (popover.showPopover) add(popover, () => popover.matches(':popover-open'), () => popover.showPopover(), () => popover.hidePopover());
  }
  return () => undo.forEach((remove) => remove());
}
