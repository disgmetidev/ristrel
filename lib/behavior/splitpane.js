// Two panes and the line between them (WAI-ARIA APG, window splitter). The arrows move the line, Home and End take it to its ends and Enter
// closes the first pane and brings it back. rl:change on the rl-split-pane, with { value }, a percentage.
import { emit, expose } from './emit.js';
import { idOf } from './parts.js';

function enhance(host, signal) {
  const line = host.querySelector(':scope > [role="separator"]');
  const pane = host.firstElementChild;
  if (!line || pane === line) return () => {};
  const stacked = line.getAttribute('aria-orientation') === 'horizontal';
  const min = Number(line.getAttribute('aria-valuemin') ?? 15);
  const max = Number(line.getAttribute('aria-valuemax') ?? 85);
  let last = null;
  const measure = () => { const box = host.getBoundingClientRect(); const own = pane.getBoundingClientRect(); return stacked ? own.height / box.height * 100 : own.width / box.width * 100; };
  const set = (value, closed) => {
    const next = Math.round(closed ? 0 : Math.min(max, Math.max(min, value)));
    host.style.setProperty('--_size', `${next}%`);
    pane.toggleAttribute('data-rl-closed', next === 0);
    line.setAttribute('aria-valuenow', next);
    emit(host, 'change', { value: next });
  };
  line.setAttribute('aria-controls', idOf(pane, 'pane'));
  line.tabIndex = 0;
  if (!line.hasAttribute('aria-orientation')) line.setAttribute('aria-orientation', 'vertical');
  line.setAttribute('aria-valuemin', 0);
  line.setAttribute('aria-valuemax', max);
  if (line.hasAttribute('aria-valuenow')) host.style.setProperty('--_size', `${line.getAttribute('aria-valuenow')}%`);
  else line.setAttribute('aria-valuenow', Math.round(measure()));

  const now = () => Number(line.getAttribute('aria-valuenow'));
  const toggle = () => { if (now()) { last = now(); set(0, true); } else set(last ?? 30); };
  const forward = () => (!stacked && getComputedStyle(host).direction === 'rtl' ? -1 : 1);
  line.addEventListener('keydown', (event) => {
    const step = (stacked ? { ArrowDown: 5, ArrowUp: -5 } : { ArrowRight: 5, ArrowLeft: -5 })[event.key];
    if (step) set(now() + step * forward());
    else if (event.key === 'Home') set(min);
    else if (event.key === 'End') set(max);
    else if (event.key === 'Enter') toggle();
    else return;
    event.preventDefault();
  }, { signal });
  line.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    line.focus();
    line.setPointerCapture(event.pointerId);
    const drag = ({ clientX, clientY }) => {
      const box = host.getBoundingClientRect();
      const share = stacked ? (clientY - box.top) / box.height : (clientX - box.left) / box.width;
      set((forward() < 0 ? 1 - share : share) * 100);
    };
    line.addEventListener('pointermove', drag, { signal });
    line.addEventListener('lostpointercapture', () => line.removeEventListener('pointermove', drag), { once: true, signal });
  }, { signal });
  const undo = expose(host, { resize: (value) => set(value), toggle, hide: () => { if (now()) toggle(); }, show: () => { if (!now()) toggle(); } });
  return () => { undo(); host.style.removeProperty('--_size'); pane.removeAttribute('data-rl-closed'); };
}

export function initSplitPane(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-split-pane')].map((host) => enhance(host, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
