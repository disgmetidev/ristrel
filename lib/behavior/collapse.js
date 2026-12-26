// A button that shows and hides a region somewhere else in the page: <button data-rl-toggle aria-controls="id">.
// For a title with its content under it, details is better and needs no script. rl:open and rl:close on the region; preventDefault stops them.
import { emit, expose } from './emit.js';

export function initCollapse(root = globalThis.document) {
  if (!root) return () => {};
  const undo = [];
  const controller = new AbortController();
  const regionOf = (button) => button.ownerDocument.getElementById(button.getAttribute('aria-controls'));
  const buttons = [...root.querySelectorAll('[data-rl-toggle][aria-controls]')];
  const draw = (region) => { for (const button of buttons) if (regionOf(button) === region) button.setAttribute('aria-expanded', String(!region.hidden)); };
  for (const button of buttons) {
    const region = regionOf(button);
    if (!region) continue;
    draw(region);
    const toggle = () => {
      if (!emit(region, region.hidden ? 'open' : 'close', { kind: 'collapse' }, true)) return;
      region.hidden = !region.hidden;
      draw(region);
    };
    button.addEventListener('click', toggle, { signal: controller.signal });
    undo.push(expose(region, { toggle, show: () => { if (region.hidden) toggle(); }, hide: () => { if (!region.hidden) toggle(); } }));
  }
  return () => { controller.abort(); undo.forEach((remove) => remove()); for (const button of buttons) button.removeAttribute('aria-expanded'); };
}
