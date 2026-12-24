// Marks the link of the section that is being read, in a nav with data-rl-spy: aria-current="true", which rl-toc and rl-nav already style.
// Before the first section is reached nothing is marked. A link that was followed stays marked until the reader scrolls: near the end
// of a page a short section cannot reach the top. rl:change on the nav, with { id }, when the section changes.
import { emit } from './emit.js';

export function initSpy(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const navs = [...root.querySelectorAll('[data-rl-spy]')].map((nav) => {
    const pairs = [...nav.querySelectorAll('a[href^="#"]')].map((link) => [link, nav.ownerDocument.getElementById(decodeURIComponent(link.hash.slice(1)))]).filter(([, section]) => section);
    return { nav, pairs, current: undefined, followed: null };
  }).filter(({ pairs }) => pairs.length);
  if (!navs.length) return () => {};
  const page = navs[0].nav.ownerDocument;
  const view = page.defaultView;

  const top = ([, section]) => section.getBoundingClientRect().top;
  const lowest = (pairs) => pairs.reduce((best, pair) => (best && top(best) > top(pair) ? best : pair), undefined);
  const read = () => {
    const end = view.scrollY > 0 && view.innerHeight + view.scrollY >= page.documentElement.scrollHeight - 2;
    for (const spy of navs) {
      const passed = spy.pairs.filter((pair) => top(pair) <= view.innerHeight * 0.3);
      // At the very top several short sections can be over the line: the first one is the one being read.
      const found = (spy.followed ?? (end ? lowest(spy.pairs) : view.scrollY <= 0 ? passed[0] : lowest(passed)))?.[0] ?? null;
      if (found === spy.current) continue;
      for (const [link] of spy.pairs) link.removeAttribute('aria-current');
      found?.setAttribute('aria-current', 'true');
      const first = spy.current === undefined;
      spy.current = found;
      if (!first) emit(spy.nav, 'change', { id: found ? found.hash.slice(1) : '' });
    }
  };
  let frame = 0;
  const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
  for (const spy of navs) {
    spy.nav.addEventListener('click', ({ target }) => {
      const pair = spy.pairs.find(([link]) => link.contains(target));
      if (pair) { spy.followed = pair; later(); }
    }, { signal });
  }
  const free = () => { for (const spy of navs) spy.followed = null; };
  for (const name of ['wheel', 'touchmove']) view.addEventListener(name, free, { signal, passive: true });
  view.addEventListener('keydown', ({ key }) => { if (/^(Arrow|Page|Home|End| )/.test(key)) free(); }, { signal });
  // A press outside a link, such as on the scroll bar.
  view.addEventListener('pointerdown', ({ target }) => { if (!target.closest?.('a')) free(); }, { signal });
  for (const name of ['scroll', 'resize']) view.addEventListener(name, later, { signal, passive: true });
  read();
  return () => { controller.abort(); cancelAnimationFrame(frame); for (const { pairs } of navs) for (const [link] of pairs) link.removeAttribute('aria-current'); };
}
