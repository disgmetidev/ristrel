// Buttons and dots for an rl-carousel. The row itself is native scrolling, so touch, wheel and keys work without this.
// rl:change on the carousel, with { index }, when another slide is first in view.
import { emit, expose } from './emit.js';

function enhance(carousel, signal) {
  const track = carousel.querySelector('.rl-carousel-track');
  const slides = [...(track?.children ?? [])];
  if (slides.length < 2) return () => {};
  const dots = carousel.querySelector('.rl-carousel-dots');
  const buttons = [...carousel.querySelectorAll('[data-rl-scroll]:not([data-rl-scroll-for])')];
  const start = (el) => { const box = el.getBoundingClientRect(); return getComputedStyle(track).direction === 'rtl' ? -box.right : box.left; };
  const stops = () => slides.length - Math.max(1, Math.round(track.clientWidth / slides[0].offsetWidth)) + 1;
  let index = 0;

  const go = (to) => {
    const next = Math.min(Math.max(to, 0), stops() - 1);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: (start(slides[next]) - start(track)) * (getComputedStyle(track).direction === 'rtl' ? -1 : 1), behavior: calm ? 'auto' : 'smooth' });
  };
  const draw = () => {
    const count = stops();
    if (dots && dots.children.length !== count) {
      dots.replaceChildren(...Array.from({ length: count }, (_, i) => {
        const dot = track.ownerDocument.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `${i + 1} / ${count}`);
        dot.addEventListener('click', () => go(i), { signal });
        return dot;
      }));
    }
    [...(dots?.children ?? [])].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    // aria-disabled and not disabled: a button that takes the focus away when it reaches the end loses the person.
    for (const button of buttons) button.setAttribute('aria-disabled', String(button.dataset.rlScroll === 'prev' ? index === 0 : index >= count - 1));
  };
  const read = () => {
    const from = start(track);
    const distances = slides.map((slide) => Math.abs(start(slide) - from));
    const now = Math.min(distances.indexOf(Math.min(...distances)), stops() - 1);
    const moved = now !== index;
    index = now;
    draw();
    if (moved) emit(carousel, 'change', { index });
  };
  let frame = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); }, { signal, passive: true });
  for (const button of buttons) button.addEventListener('click', () => go(index + (button.dataset.rlScroll === 'prev' ? -1 : 1)), { signal });
  const resize = new ResizeObserver(draw);
  resize.observe(track);
  draw();
  const undo = expose(carousel, { select: go, next: () => go(index + 1), previous: () => go(index - 1) });
  return () => { undo(); resize.disconnect(); cancelAnimationFrame(frame); dots?.replaceChildren(); for (const button of buttons) button.removeAttribute('aria-disabled'); };
}

export function initCarousel(root = globalThis.document) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('.rl-carousel')].map((carousel) => enhance(carousel, controller.signal));
  return () => { controller.abort(); undo.forEach((f) => f()); };
}
