// Theme, sample descriptions, copy buttons, search and contents marker.
import { init } from '../lib/behavior/index.js';

const root = document.documentElement;
const base = root.dataset.base;
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
init(document);

const isDark = () => (root.dataset.rlTheme ? root.dataset.rlTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
const hex = (color) => `#${color.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
function describeSamples() {
  for (const sample of all('.sample')) {
    const button = getComputedStyle(sample.querySelector('[data-rl-emphasis="solid"]'));
    const input = getComputedStyle(sample.querySelector('input'));
    sample.querySelector('.spec').textContent = `accent ${hex(button.backgroundColor)}, radius ${button.borderTopLeftRadius}, field edge ${input.borderBlockEndWidth}`;
  }
}
// Live theming on the home page: the same markup in each look, one shown at a time.
for (const chip of all('.live-chips [data-look]')) {
  chip.addEventListener('click', () => {
    for (const other of all('.live-chips [data-look]')) other.setAttribute('aria-pressed', String(other === chip));
    for (const sample of all('.looks .sample')) sample.classList.toggle('is-on', sample.id === `look-${chip.dataset.look}`);
    one('#said').textContent = `${chip.textContent} theme shown`;
    describeSamples();
  });
}
// The examples in frames are separate pages, so they get the chosen mode too.
const frames = all('iframe.demo');
function paintFrames() {
  for (const frame of frames) {
    try { frame.contentDocument.documentElement.dataset.rlTheme = isDark() ? 'dark' : 'light'; } catch {}
  }
}
for (const frame of frames) frame.addEventListener('load', paintFrames);
function paint() {
  const dark = isDark();
  paintFrames();
  one('#theme').textContent = dark ? 'Light' : 'Dark';
  one('#theme').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  describeSamples();
}
one('#theme').addEventListener('click', () => {
  root.dataset.rlTheme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('ristrel-theme', root.dataset.rlTheme); } catch {}
  paint();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
// The fill of a solid button is animated, so read it again when it arrives.
addEventListener('transitionend', describeSamples);
paint();

for (const button of all('[data-copy]')) {
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    let said = 'Copied';
    try { await navigator.clipboard.writeText(button.closest('.rl-code, .install').querySelector('code').textContent); } catch { said = 'Copy failed'; }
    button.textContent = said;
    one('#said').textContent = said;
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  });
}

// The install tab is remembered: the package manager a person picked is the one shown the next time.
const tabs = all('[data-rl-tabs] a[id^="tab-"]');
if (tabs.length) {
  const chosen = () => { try { return localStorage.getItem('ristrel-pm'); } catch { return null; } };
  const asked = /^#(pm|tab)-/.test(location.hash);
  const saved = tabs.find((tab) => tab.id === chosen());
  if (saved && !asked) saved.click();
  for (const tab of tabs) tab.addEventListener('click', () => { try { localStorage.setItem('ristrel-pm', tab.id); } catch {} });
}

// Contents: the last heading above the upper quarter of the window is the current one.
const links = all('.toc a');
const headings = links.map((a) => document.getElementById(a.hash.slice(1)));
function mark() {
  const end = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2;
  const current = end ? headings.length - 1 : Math.max(0, headings.findLastIndex((h) => h.getBoundingClientRect().top < innerHeight / 4));
  links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
}
if (links.length) { addEventListener('scroll', mark, { passive: true }); mark(); }

// Search: a modal dialog holding an ARIA combobox. The dialog returns focus on close.
const find = one('#find');
const input = one('#query');
const list = one('#results');
let index;
let options = [];
let active = 0;
const select = (next) => {
  active = next;
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
  options[active]?.scrollIntoView({ block: 'nearest' });
  if (options[active]) input.setAttribute('aria-activedescendant', options[active].id);
  else input.removeAttribute('aria-activedescendant');
};
const marked = (text, term) => {
  const at = text.toLowerCase().indexOf(term);
  if (at < 0) return [text];
  const mark = Object.assign(document.createElement('mark'), { textContent: text.slice(at, at + term.length) });
  return [text.slice(0, at), mark, text.slice(at + term.length)];
};
const item = (attributes, ...children) => {
  const node = document.createElement('li');
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
};
async function render() {
  index ??= await (await fetch(`${base}assets/search.json`)).json();
  const term = input.value.trim().toLowerCase();
  const found = term ? index.filter((e) => `${e.title} ${e.page} ${e.keywords ?? ''}`.toLowerCase().includes(term)).slice(0, 12) : [];
  options = [];
  const nodes = [];
  for (const section of new Set(found.map((e) => e.section))) {
    nodes.push(item({ role: 'presentation' }, section));
    for (const entry of found.filter((e) => e.section === section)) {
      const option = item({ role: 'option', id: `r${options.length}` }, ...marked(entry.title === entry.page ? entry.page : `${entry.page}: ${entry.title}`, term));
      option.addEventListener('click', () => { find.close(); location.assign(entry.url); });
      options.push(option);
      nodes.push(option);
    }
  }
  list.replaceChildren(...nodes);
  input.setAttribute('aria-expanded', String(options.length > 0));
  one('#count').textContent = term ? `${options.length} results` : '';
  select(0);
}
const openSearch = () => { if (!find.open) { find.showModal(); input.select(); render(); } };
one('#open-search').addEventListener('click', openSearch);
addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
});
input.addEventListener('input', render);
input.addEventListener('keydown', (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (event.key === 'Escape') find.close();
  else if (step && options.length) select((active + step + options.length) % options.length);
  else if (event.key === 'Enter') options[active]?.click();
  else return;
  event.preventDefault();
});
