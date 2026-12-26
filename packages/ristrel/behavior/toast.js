// A short message that leaves by itself, or when it is pressed. One at a time. The text is set after the element is in the page,
// so a screen reader that watches role="status" has a region to announce it from.
export function toast(text, { ms = 4000, tone, root = globalThis.document } = {}) {
  root.querySelector('.rl-toast')?.remove();
  const element = root.createElement('p');
  element.className = 'rl-toast';
  if (tone) element.dataset.rlTone = tone;
  element.setAttribute('role', 'status');
  element.setAttribute('popover', 'manual');
  root.body.append(element);
  element.showPopover?.();
  requestAnimationFrame(() => { element.textContent = text; });
  const close = () => { clearTimeout(timer); element.remove(); };
  const timer = setTimeout(close, ms);
  element.addEventListener('click', close);
  element.close = close;
  return element;
}
