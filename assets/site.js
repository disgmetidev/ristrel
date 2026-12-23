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
const chips = all('.live-chips [data-look]');
function showLook(chip, announce = true) {
  for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
  for (const sample of all('.looks .sample')) {
    const on = sample.id === `look-${chip.dataset.look}`;
    sample.classList.toggle('is-on', on);
    if (on && !calm) sample.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  if (announce) one('#said').textContent = `${chip.textContent} theme shown`;
  describeSamples();
}
for (const chip of chips) chip.addEventListener('click', () => showLook(chip));
// Try it: the color mode of the samples, and the starter page written with the look that is shown.
const modes = all('[data-mode]');
for (const button of modes) button.addEventListener('click', () => {
  for (const other of modes) other.setAttribute('aria-pressed', String(other === button));
  const mode = button.dataset.mode;
  mode === 'auto' ? one('.looks').removeAttribute('data-rl-theme') : one('.looks').setAttribute('data-rl-theme', mode);
  one('#said').textContent = `${button.textContent} mode shown`;
});
one('#copy-page')?.addEventListener('click', async () => {
  const chip = chips.find((c) => c.getAttribute('aria-pressed') === 'true');
  const mode = modes.find((m) => m.getAttribute('aria-pressed') === 'true')?.dataset.mode;
  let page = one('#home-cdn code').textContent.replace(/ data-rl-look="[^"]*"/, '');
  page = page.replace('<html lang="en"', `<html lang="en"${chip.dataset.look === 'default' ? '' : ` data-rl-look="${chip.dataset.look}"`}${mode && mode !== 'auto' ? ` data-rl-theme="${mode}"` : ''}`);
  await navigator.clipboard.writeText(page);
  one('#said').textContent = `A page with the ${chip.textContent} look was copied`;
});

// Motion on the home page. It is all Web Animations, it starts only when the thing is in view and the window is visible, it is
// off when reduced motion is asked for, and everything it moves is complete in the HTML when it does not run.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm && chips.length) {
  const rise = [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }];
  const hero = one('.hero');
  hero?.animate(rise, { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
  // The looks take turns every few seconds while the section is on screen, until the reader touches anything.
  let turn;
  let visible = false;
  const stop = () => { clearInterval(turn); turn = null; stopped = true; };
  let stopped = false;
  const live = one('.live');
  for (const type of ['pointerdown', 'keydown', 'focusin']) live.addEventListener(type, stop, { once: true });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 }).observe(live);
  setTimeout(() => {
    if (stopped) return;
    turn = setInterval(() => {
      if (!visible || document.hidden) return;
      const at = chips.findIndex((chip) => chip.getAttribute('aria-pressed') === 'true');
      showLook(chips[(at + 1) % chips.length], false);
    }, 4000);
  }, 3000);
  // Bands rise into view once; the figures count up to the value that is already written.
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      if (target.matches('dd')) count(target); else target.animate(rise, { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const band of all('.figures-band, .icons-band, main > section:not(.live)')) if (band.getBoundingClientRect().top > innerHeight) seen.observe(band);
  for (const dd of all('.figures dd')) seen.observe(dd);
  function count(dd) {
    const text = dd.textContent;
    const match = text.match(/[\d,]+(\.\d+)?/);
    if (!match) return;
    const end = Number(match[0].replace(/,/g, ''));
    const places = (match[1] ?? '').length ? match[1].length - 1 : 0;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 800);
      dd.textContent = t < 1 ? text.replace(match[0], (end * (1 - (1 - t) ** 3)).toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places })) : text;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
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
