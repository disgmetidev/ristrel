import { initTabs } from './tabs.js';
import { initValidation } from './validation.js';
import { initInvokers } from './invokers.js';
import { initScroll } from './scroll.js';
import { initEvents } from './events.js';
import { initMenu } from './menu.js';
import { initTooltips } from './tooltip.js';
import { initCarousel } from './carousel.js';
import { initSpy } from './spy.js';
import { initCollapse } from './collapse.js';
import { initDismiss } from './dismiss.js';
import { initTheme } from './theme.js';
import { initMethods } from './methods.js';
import { toast } from './toast.js';

export { initTabs, initValidation, initInvokers, initScroll, initEvents, initMenu, initTooltips, initCarousel, initSpy, initCollapse, initDismiss, initTheme, initMethods, toast };

// Every init returns a function that undoes it, for frameworks that mount and unmount.
export function init(root, options) {
  const cleanups = [initTabs, initInvokers, initScroll, initEvents, initMenu, initTooltips, initCarousel, initSpy, initCollapse, initDismiss, initTheme, initMethods].map((start) => start(root));
  cleanups.push(initValidation(root, options));
  return () => cleanups.forEach((cleanup) => cleanup());
}
