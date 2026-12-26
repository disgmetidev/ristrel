// Theme, sample descriptions, copy buttons, search and contents marker.
import { init } from '../lib/behavior/index.js';

const root = document.documentElement;
const base = root.dataset.base;
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
init(document);

const system = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.rlTheme ? root.dataset.rlTheme === 'dark' : system.matches);
// The looks of the home page: every panel is in the page; with script one is shown at a time.
const chips = all('.live-chips [data-look]');
function showLook(chip, announce = true) {
  for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
  for (const panel of all('.looks .look')) panel.hidden = panel.id !== `look-${chip.dataset.look}`;
  if (announce) one('#said').textContent = `${chip.textContent} look shown`;
}
for (const chip of chips) chip.addEventListener('click', () => showLook(chip));
if (chips.length) showLook(chips[0], false);

// The film: the player takes the place of its cover, so nothing is asked of YouTube before that. A modified click follows the link.
let stop = () => {};
for (const cover of all('a[data-film]')) {
  cover.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const player = Object.assign(document.createElement('iframe'), {
      src: `https://www.youtube-nocookie.com/embed/${cover.dataset.film}?autoplay=1&rel=0&playsinline=1`,
      title: 'The Ristrel film', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin',
    });
    player.dataset.film = cover.dataset.film;
    const box = document.createElement('div');
    // The player stays when the window crosses 64rem, for instance when a tablet is turned.
    box.className = cover.className.replace(/ rl-hide-\S+/, '');
    for (const name of ['data-rl-ratio', 'data-rl-span']) box.setAttribute(name, cover.getAttribute(name));
    box.append(player);
    cover.replaceWith(box);
    // One film at a time: the cover of the other one comes back.
    stop();
    stop = () => box.replaceWith(cover);
    player.focus();
  });
}

// The filters of the galleries.
for (const group of all('[data-filters]')) {
  group.addEventListener('click', (event) => {
    const chosen = event.target.closest('[data-filter]');
    if (!chosen) return;
    for (const button of group.querySelectorAll('[data-filter]')) button.setAttribute('aria-pressed', String(button === chosen));
    for (const card of all('[data-kind]')) card.hidden = chosen.dataset.filter !== 'All' && card.dataset.kind !== chosen.dataset.filter;
    one('#said').textContent = `${chosen.dataset.filter}: ${all('[data-kind]:not([hidden])').length} shown`;
  });
}

// The examples in frames are separate pages, so they get the chosen mode too.
const frames = all('iframe.demo');
function paintFrames() {
  for (const frame of frames) {
    try { frame.contentDocument.documentElement.dataset.rlTheme = isDark() ? 'dark' : 'light'; } catch {}
  }
}
// On the Examples page a frame takes the height of what it holds, within limits, or the one its card gives in rem.
const rem = parseFloat(getComputedStyle(root).fontSize);
function fit(frame) {
  try { frame.style.blockSize = `${Math.min(48, Math.max(14, frame.contentDocument.documentElement.scrollHeight / rem + 0.25))}rem`; } catch {}
}
for (const frame of frames) {
  if (frame.dataset.height) frame.style.blockSize = `${frame.dataset.height}rem`;
  frame.addEventListener('load', () => { paintFrames(); if ('fit' in frame.dataset) fit(frame); });
}
// The button is data-rl-theme-toggle of the behavior module, which keeps the choice. The frames follow it.
new MutationObserver(paintFrames).observe(root, { attributeFilter: ['data-rl-theme'] });
system.addEventListener('change', paintFrames);
paintFrames();

for (const button of all('[data-copy]')) {
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    let said = 'Copied';
    try { await navigator.clipboard.writeText(button.closest('.rl-code').querySelector('code').textContent); } catch { said = 'Copy failed'; }
    const [text, drawing] = [button.querySelector('span'), button.querySelector('use')];
    const show = (word, icon) => { text.textContent = word; drawing.setAttribute('href', drawing.getAttribute('href').replace(/#.*/, `#${icon}`)); };
    show(said, said === 'Copied' ? 'check' : 'error');
    one('#said').textContent = said;
    setTimeout(() => show('Copy', 'copy'), 2000);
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
const links = all('.rl-toc a');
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
