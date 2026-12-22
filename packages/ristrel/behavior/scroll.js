// Previous and next buttons for a scroll row: <button data-rl-scroll="next" data-rl-scroll-for="id">. They move by nearly one width.
export function initScroll(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rl-scroll][data-rl-scroll-for]');
    const row = button && button.ownerDocument.getElementById(button.dataset.rlScrollFor);
    if (!row) return;
    const sign = (button.dataset.rlScroll === 'prev' ? -1 : 1) * (getComputedStyle(row).direction === 'rtl' ? -1 : 1);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: sign * row.clientWidth * 0.9, behavior: calm ? 'auto' : 'smooth' });
  }, { signal: controller.signal });
  return () => controller.abort();
}
