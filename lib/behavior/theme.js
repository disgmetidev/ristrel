// A button with data-rl-theme-toggle changes the page between light and dark, and the choice is kept for the pages of the same site.
// The state is in aria-checked, so the button needs role="switch". rl:change on it, with { theme }.
import { emit, expose } from './emit.js';

const KEY = 'ristrel-theme';

export function initTheme(root = globalThis.document) {
  const buttons = root ? [...root.querySelectorAll('[data-rl-theme-toggle]')] : [];
  if (!buttons.length) return () => {};
  const undo = [];
  const controller = new AbortController();
  const { signal } = controller;
  const page = buttons[0].ownerDocument.documentElement;
  const view = page.ownerDocument.defaultView;
  const system = view.matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return view.localStorage.getItem(KEY); } catch { return null; } };
  const dark = () => (page.dataset.rlTheme ? page.dataset.rlTheme === 'dark' : system.matches);
  const paint = () => buttons.forEach((button) => button.setAttribute('aria-checked', String(dark())));
  // The other tabs of the site, and a page that comes back from the history, follow the last choice.
  const read = () => { const theme = saved(); if (theme === 'light' || theme === 'dark') page.dataset.rlTheme = theme; paint(); };
  for (const button of buttons) {
    const select = (theme) => {
      page.dataset.rlTheme = theme;
      try { view.localStorage.setItem(KEY, theme); } catch { /* private mode: the choice lasts as long as the page */ }
      paint();
      emit(button, 'change', { theme });
    };
    const toggle = () => select(dark() ? 'light' : 'dark');
    button.addEventListener('click', toggle, { signal });
    undo.push(expose(button, { select, toggle }));
  }
  for (const name of ['storage', 'pageshow']) view.addEventListener(name, read, { signal });
  system.addEventListener('change', paint, { signal });
  read();
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
