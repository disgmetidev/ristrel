// Site behavior: search, theme, copy buttons and the current section of the table of contents.
import { initSearch } from './search.js';

const base = document.documentElement.dataset.base;
const root = document.documentElement;

initSearch(document.querySelector('#search'), document.querySelector('#search-results'), document.querySelector('#search-status'), `${base}assets/search.json`);

// Demos are documents of their own, so the chosen theme is applied to each of them.
const frames = [...document.querySelectorAll('iframe')];
const theme = () => localStorage.getItem('ristrel-theme');
function applyTheme() {
  for (const element of [root, ...frames.map((frame) => frame.contentDocument?.documentElement)]) {
    if (element && theme()) element.dataset.rlTheme = theme();
  }
}
for (const frame of frames) frame.addEventListener('load', applyTheme);
applyTheme();
document.querySelector('#theme').addEventListener('click', () => {
  const dark = theme() ? theme() === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  localStorage.setItem('ristrel-theme', dark ? 'light' : 'dark');
  applyTheme();
});

const announce = document.querySelector('#copy-status');
for (const block of document.querySelectorAll('.code')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rl-button';
  button.dataset.rlSize = 'small';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', `Copy: ${block.querySelector('pre').getAttribute('aria-label')}`);
  button.addEventListener('click', async () => {
    let message = 'Copied';
    try {
      await navigator.clipboard.writeText(block.querySelector('code').textContent);
    } catch {
      // Without clipboard permission the text is selected for the keyboard shortcut.
      getSelection().selectAllChildren(block.querySelector('code'));
      message = 'Selected, press Ctrl or Command and C';
    }
    announce.textContent = '';
    announce.textContent = message;
    button.textContent = message === 'Copied' ? 'Copied' : 'Selected';
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  });
  block.prepend(button);
}

const links = [...document.querySelectorAll('.toc a')];
if (links.length) {
  const sections = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  const mark = () => {
    // The current section is the last heading that has reached the top of the window.
    const current = sections.findLastIndex((heading) => heading.getBoundingClientRect().top < 80);
    links.forEach((link, i) => (i === Math.max(current, 0) ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current')));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}
