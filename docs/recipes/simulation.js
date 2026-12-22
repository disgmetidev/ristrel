// Scaffolding of the demonstration, not part of Ristrel: it makes the recipes feel alive and says that nothing is real.
// A page of your own does not need this file, the data-sim-* attributes or the notice at the top of the recipes.
// It adds no CSS: it moves things with the Web Animations API, only when the window is visible and motion is allowed,
// and everything it touches is already complete in the markup when the script does not run.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
const move = (el, keyframes, options) => (calm ? null : el.animate(keyframes, { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards', ...options }));

// The message: one notice in the top layer, at the end of the window, gone after a moment.
const toast = document.createElement('p');
toast.className = 'rl-notice';
toast.setAttribute('popover', 'manual');
toast.setAttribute('role', 'status');
Object.assign(toast.style, { inset: 'auto 1rem 1rem auto', margin: '0', maxInlineSize: 'min(24rem, calc(100vw - 2rem))' });
document.body.append(toast);
let timer;
function say(text) {
  toast.textContent = text;
  if (!toast.matches(':popover-open')) toast.showPopover();
  move(toast, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
  clearTimeout(timer);
  timer = setTimeout(() => toast.matches(':popover-open') && toast.hidePopover(), 2800);
}
const simulated = (what) => say(`Simulation: ${what} does nothing in this demonstration.`);

// Controls with a job of their own are left alone; every other link to nowhere, button and form says it is a simulation.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href="#"]');
  if (link) { event.preventDefault(); simulated(`"${label(link)}"`); return; }
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const own = button.hasAttribute('command') || button.hasAttribute('popovertarget') || button.hasAttribute('aria-pressed') || button.dataset.sim || button.type === 'submit' || button.closest('form[method="dialog"]') || button.closest('[data-rl-validate]');
  if (!own) simulated(`"${label(button)}"`);
});
document.addEventListener('submit', (event) => {
  if (event.defaultPrevented || event.target.method === 'dialog') return;
  event.preventDefault();
  say('Simulation: nothing was sent or saved.');
});

// Filters: a group of pills and a search box show or hide the items of their section that carry data-group.
function refilter(section) {
  const pressed = section.querySelector('[role="group"] [aria-pressed="true"]');
  const group = pressed && !pressed.hasAttribute('data-all') ? label(pressed).toLowerCase() : '';
  const query = (section.querySelector('input[type="search"]')?.value ?? '').trim().toLowerCase();
  for (const item of all('[data-group]', section)) {
    const show = (!group || item.dataset.group.toLowerCase() === group) && (!query || (item.querySelector('h2, h3, th') ?? item).textContent.toLowerCase().includes(query));
    if (item.hidden === !show) continue;
    item.hidden = !show;
    if (show) move(item, [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
  }
}
document.addEventListener('click', (event) => {
  const pill = event.target.closest('.rl-pill[aria-pressed]');
  if (!pill) return;
  for (const other of all('.rl-pill[aria-pressed]', pill.closest('[role="group"]'))) other.setAttribute('aria-pressed', String(other === pill));
  const section = pill.closest('section, main');
  if (section && section.querySelector('[data-group]')) refilter(section);
  const kind = pill.closest('[data-sim]')?.dataset.sim;
  if (kind === 'billing') for (const el of all('[data-monthly]')) el.textContent = el.dataset[pill.dataset.value];
  if (kind === 'servings') for (const el of all('[data-qty]')) { const amount = +(el.dataset.qty * pill.dataset.value / 2).toFixed(1); el.textContent = `${amount} ${(amount !== 1 && el.dataset.plural) || el.dataset.unit || ''}`.trim(); }
});
document.addEventListener('input', (event) => {
  const input = event.target;
  if (input.matches('input[type="search"]')) refilter(input.closest('section, main'));
  if (input.matches('input[type="range"][data-sim-rate]')) {
    const value = +input.value;
    for (const el of all('[data-sim-players]')) el.textContent = value;
    for (const el of all('[data-sim-price]')) el.textContent = `$ ${(+input.dataset.simBase + value * input.dataset.simRate).toFixed(2)}`;
  }
});

// A button that adds something: the counter beside it goes up and answers with a small jump.
document.addEventListener('click', (event) => {
  const add = event.target.closest('[data-sim="add"]');
  if (!add) return;
  for (const count of all('[data-sim="count"]')) { count.textContent = +count.textContent + 1; move(count, [{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 320 }); }
  say(`Simulation: "${add.dataset.name ?? 'the item'}" was not really added.`);
});

// Entrances: the first section at once, the rest when they come into view, cards in a short sequence. Nothing waits for them.
const enter = [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }];
const first = document.querySelector('main > section, main > article');
if (first) move(first, enter, { duration: 600 });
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
  for (const el of all('main > section:not(:first-child), main > article:not(:first-child), footer, .rl-catalog > li, .rl-grid > li, .rl-features > li, .rl-tiles > li')) if (el.getBoundingClientRect().top > innerHeight) seen.observe(el);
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
