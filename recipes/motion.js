// Motion of the recipes (transform and opacity, Web Animations API), off under reduced motion. Not part of Ristrel.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
export const move = (el, keyframes, options) => (calm ? null : el.animate(keyframes, { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards', ...options }));

// Entrances: the first section at once, the rest when they come into view, cards in a short sequence. Nothing waits for them.
const enter = [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }];
// A page with motion of its own, or an application, does not need the entrances.
const own = document.querySelector('[data-rl-motion], [data-rl-split], [data-sim="app"]');
const first = document.querySelector('main > section, main > article');
if (first && !own) move(first, enter, { duration: 600 });
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const index = [...target.parentElement.children].indexOf(target);
      move(target, enter, { delay: target.matches('li') ? (index % 4) * 70 : 0 });
      if (target.dataset.simCountup !== undefined) countUp(target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  if (!own) for (const el of all('main > section:not(:first-child), main > article:not(:first-child), footer, .rl-catalog > li, .rl-grid > li, .rl-features > li, .rl-tiles > li')) if (el.getBoundingClientRect().top > innerHeight) seen.observe(el);
  for (const el of all('[data-sim-countup]')) seen.observe(el);
}
function countUp(el) {
  const end = +el.dataset.simCountup;
  const text = el.textContent;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 900);
    el.textContent = text.replace(/[\d,.]+/, (+(end * (1 - (1 - t) ** 3)).toFixed(+el.dataset.simDecimals || 0)).toLocaleString('en-US', { minimumFractionDigits: +el.dataset.simDecimals || 0 }));
    if (t < 1) requestAnimationFrame(step); else el.textContent = text;
  };
  requestAnimationFrame(step);
}

// Live figures: every two seconds a number moves a little, while the window is visible and the figure is in view.
const live = all('[data-sim="live"]');
if (live.length && !calm) {
  const visible = new Set();
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
  live.forEach((el) => watch.observe(el));
  setInterval(() => {
    if (document.hidden) return;
    for (const el of visible) {
      if (el.matches('meter')) { el.value = Math.min(+el.max, Math.max(+el.min, +el.value + (Math.random() - 0.5) * 6)); continue; }
      const min = +el.dataset.simMin;
      const max = +el.dataset.simMax;
      const next = Math.min(max, Math.max(min, +(el.dataset.simNow ?? el.dataset.simStart) + (Math.random() - 0.5) * (max - min) * 0.12));
      el.dataset.simNow = next;
      el.textContent = `${next.toFixed(+el.dataset.simDecimals || 0)}${el.dataset.simUnit ?? ''}`;
    }
  }, 2000);
}
