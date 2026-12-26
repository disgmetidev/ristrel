// Scaffolding of the demonstration, not part of Ristrel: it makes the recipes feel alive and says that nothing is real.
// A page of your own does not need this file, the data-sim-* attributes or the notice at the top of the recipes.
// The motion is in motion.js. This file is what answers a click, a key or a form.
import { toast } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/behavior/toast.js';
import { move } from './motion.js';

const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();

// The message: the toast of the behavior module, with the same words for everything that would be real.
const say = (text) => toast(text, { ms: 2800 });
const simulated = () => say('Simulation: nothing was sent.');

// Controls with a job of their own are left alone; every other link to nowhere, button and form says it is a simulation.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href="#"]');
  if (link) { event.preventDefault(); simulated(); return; }
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  // Clear the filters: what the button of an empty list does.
  if (button.dataset.sim === 'clear') {
    const section = button.closest('section, main');
    const search = section.querySelector('input[type="search"]');
    if (search) search.value = '';
    section.querySelector('.rl-pill[data-all]')?.click();
    refilter(section);
    search?.focus();
    return;
  }
  // In an application the page has a script of its own, and its buttons do something.
  const own = button.closest('[data-sim="app"], .rl-toast-queue') || button.matches('[data-rl-theme-toggle], [data-rl-scroll], [data-rl-dismiss], [data-rl-toggle], .rl-carousel-dots > button') || button.hasAttribute('command') || button.hasAttribute('popovertarget') || button.hasAttribute('aria-pressed') || button.dataset.sim || button.type === 'submit' || button.closest('form[method="dialog"]') || button.closest('[data-rl-validate]');
  if (!own) simulated();
});
document.addEventListener('submit', (event) => {
  if (event.defaultPrevented || event.target.method === 'dialog') return;
  event.preventDefault();
  simulated();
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
  const empty = section.querySelector('[data-sim="empty"]');
  if (empty) empty.hidden = all('[data-group]', section).some((item) => !item.hidden);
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
  simulated();
});
