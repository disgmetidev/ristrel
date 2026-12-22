import { initTabs } from './tabs.js';
import { initValidation } from './validation.js';
import { initInvokers } from './invokers.js';
import { initScroll } from './scroll.js';
import { toast } from './toast.js';

export { initTabs, initValidation, initInvokers, initScroll, toast };

// Every init returns a function that undoes it, for frameworks that mount and unmount.
export function init(root, options) {
  const cleanups = [initTabs(root), initValidation(root, options), initInvokers(root), initScroll(root)];
  return () => cleanups.forEach((cleanup) => cleanup());
}
