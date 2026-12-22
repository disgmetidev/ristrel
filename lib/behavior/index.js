import { initTabs } from './tabs.js';
import { initValidation } from './validation.js';
import { initInvokers } from './invokers.js';

export { initTabs, initValidation, initInvokers };

// Every init returns a function that undoes it, for frameworks that mount and unmount.
export function init(root, options) {
  const cleanups = [initTabs(root), initValidation(root, options), initInvokers(root)];
  return () => cleanups.forEach((cleanup) => cleanup());
}
