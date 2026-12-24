// Arrow keys in the list of an rl-popover, and a menu that closes when something in it is chosen.
// The items stay links and buttons: no menu role, so Tab still works and nothing is announced that is not there.
const items = (menu) => [...menu.querySelectorAll('li > a[href], li > button:not(:disabled)')].filter((el) => el.getClientRects().length);
const opened = (el) => { try { return el.matches(':popover-open'); } catch { return false; } };

export function initMenu(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  root.addEventListener('keydown', (event) => {
    const { key, target } = event;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key) || target.matches('input, textarea, select')) return;
    const opener = target.closest('[popovertarget]');
    const menu = target.closest('.rl-popover') ?? (opener && target.ownerDocument.getElementById(opener.getAttribute('popovertarget')));
    if (!menu?.matches('.rl-popover')) return;
    if (!opened(menu)) {
      if (key !== 'ArrowDown' || !menu.showPopover) return;
      opener.click();
    }
    const list = items(menu);
    if (!list.length) return;
    event.preventDefault();
    const at = list.indexOf(target);
    const next = { ArrowDown: at + 1, ArrowUp: at < 0 ? list.length - 1 : at - 1, Home: 0, End: list.length - 1 }[key];
    list[(next + list.length) % list.length].focus();
  }, { signal });
  root.addEventListener('click', ({ target }) => {
    const item = target.closest('.rl-popover li > a[href], .rl-popover li > button, .rl-header > nav[popover] a[href]');
    const menu = item?.closest('[popover]');
    if (menu && opened(menu) && !item.hasAttribute('aria-pressed') && !item.hasAttribute('popovertarget')) menu.hidePopover();
  }, { signal });
  return () => controller.abort();
}
