// The CSS shows an rl-tooltip. This closes it with Escape, moves it when it would leave the window and names its trigger with it.
let count = 0;

export function initTooltips(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const tipOf = (event) => event.target.closest?.('.rl-tip')?.querySelector('.rl-tooltip');
  const named = [];
  for (const tip of root.querySelectorAll('.rl-tip > .rl-tooltip')) {
    const trigger = tip.parentElement.querySelector('a, button, input, [tabindex]');
    if (!trigger || trigger.hasAttribute('aria-describedby') || trigger.getAttribute('aria-labelledby') === tip.id) continue;
    tip.id ||= `rl-tooltip-${++count}`;
    trigger.setAttribute('aria-describedby', tip.id);
    named.push(trigger);
  }
  const place = (event) => {
    const tip = tipOf(event);
    if (!tip) return;
    tip.style.translate = '';
    const { left, right } = tip.getBoundingClientRect();
    const width = tip.ownerDocument.documentElement.clientWidth;
    const shift = left < 8 ? 8 - left : Math.min(0, width - 8 - right);
    if (right > left && shift) tip.style.translate = `${shift}px`;
  };
  const reset = (event) => {
    const tip = tipOf(event);
    if (tip && !tip.parentElement.contains(event.relatedTarget)) tip.hidden = false;
  };
  for (const name of ['pointerover', 'focusin']) root.addEventListener(name, place, { signal });
  for (const name of ['pointerout', 'focusout']) root.addEventListener(name, reset, { signal });
  root.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') for (const tip of root.querySelectorAll('.rl-tip:is(:hover, :focus-within) > .rl-tooltip')) tip.hidden = true;
  }, { signal });
  return () => { controller.abort(); for (const trigger of named) trigger.removeAttribute('aria-describedby'); };
}
