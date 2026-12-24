// Marks the link of the section that is being read, in a nav with data-rl-spy: aria-current="true", which rl-toc and rl-nav already style.
// rl:change on the nav, with { id }, when the section changes.
import { emit } from './emit.js';

export function initSpy(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const navs = [...root.querySelectorAll('[data-rl-spy]')].map((nav) => {
    const pairs = [...nav.querySelectorAll('a[href^="#"]')].map((link) => [link, nav.ownerDocument.getElementById(decodeURIComponent(link.hash.slice(1)))]).filter(([, section]) => section);
    return { nav, pairs, current: null };
  }).filter(({ pairs }) => pairs.length);
  if (!navs.length) return () => {};
  const view = navs[0].nav.ownerDocument.defaultView;

  const read = () => {
    const page = view.document.documentElement;
    const end = view.innerHeight + view.scrollY >= page.scrollHeight - 2 && view.scrollY > 0;
    for (const spy of navs) {
      const passed = view.scrollY <= 0 ? [] : spy.pairs.filter(([, section]) => section.getBoundingClientRect().top <= view.innerHeight * 0.3);
      const found = (end ? spy.pairs.at(-1) : passed.at(-1) ?? spy.pairs[0])[0];
      if (found === spy.current) continue;
      for (const [link] of spy.pairs) link.toggleAttribute('aria-current', false);
      found.setAttribute('aria-current', 'true');
      const first = spy.current === null;
      spy.current = found;
      if (!first) emit(spy.nav, 'change', { id: found.hash.slice(1) });
    }
  };
  let frame = 0;
  const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
  for (const name of ['scroll', 'resize']) view.addEventListener(name, later, { signal: controller.signal, passive: true });
  read();
  return () => { controller.abort(); cancelAnimationFrame(frame); for (const { pairs } of navs) for (const [link] of pairs) link.removeAttribute('aria-current'); };
}
