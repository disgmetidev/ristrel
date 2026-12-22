// "Your first page": the starter, then one step at a time. The code of each step is the markup of a page in web/examples (first-page-N.html),
// and the picture is the capture of that page, taken from the built package by web/scripts/screenshots.js. Nothing is typed twice.
import { BASE } from '../config.js';
import { escape, slug } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { codeBlock } from './blocks.js';
import { starter } from '../../scripts/starter.js';

// The part of an example between <main> and </main>, or the header and dialog before it, without the indent of the page.
const part = (n, from, to) => {
  const html = read(`web/examples/first-page-${n}.html`);
  const start = html.indexOf(from);
  return html.slice(start, html.indexOf(to, start) + to.length).replace(/^ {4}/gm, '');
};

export function firstPage(page, { version, shots, size }) {
  const headings = [{ level: 1, text: 'Your first page', id: 'first-page' }];
  const step = (text, body) => { headings.push({ level: 2, text, id: slug(text) }); return `<h2 id="${slug(text)}">${escape(text)}</h2>\n${body}`; };
  const figure = (n) => {
    const mine = (theme) => shots.find((s) => s.example === `first-page-${n}.html` && s.width === 1280 && s.state === 'default' && s.theme === theme);
    const [light, dark] = [mine('light'), mine('dark')];
    if (!light || !dark) return '';
    const img = (s, theme) => `<img class="shot-${theme}" loading="lazy" src="${BASE}assets/screenshots/${s.file}" width="${s.width}" height="${s.height}" alt="Step ${n} at 1280 px, ${theme}">`;
    return `<figure class="capture">${img(light, 'light')}${img(dark, 'dark')}<figcaption>The page after this step, at 1280 px. <a href="${BASE}examples/first-page-${n}.html">Run it</a>.</figcaption></figure>`;
  };
  const code = (source, label, language = 'html wrap') => codeBlock(source, label, language);
  const body = [
    '<h1>Your first page</h1>',
    `<p>From an empty file to a page with a band, a grid, a form, a menu, a look and a dark mode, in the order you would write it. Each step adds markup and shows the page. Every page here has no CSS of its own, and the last step checks it.</p>`,
    step('The template', `<p>Save this as <code>index.html</code>. It loads Ristrel ${escape(version)} from a CDN, so there is nothing to install, and it is already a valid page.</p>${code(starter(version), 'The template')}<p>The <code>data-rl-look</code> on <code>html</code> chooses the look. The commented script is the optional behavior module: tabs, form messages and the <code>command</code> attribute in older browsers.</p>`),
    step('A band with content', `<p>A band is a full-width section with a centered column of its own. Put the content straight in it: it needs no wrapper.</p>${code(part(1, '<main id="top">', '</main>'), 'A band')}${figure(1)}`),
    step('A grid', `<p>A grid wraps its items by their own width. <code>data-rl-columns</code> caps how many columns there are on a wide page; there is no breakpoint to write. A band with <code>data-rl-fill="plane"</code> has its own background.</p>${code(part(2, '<main id="top">', '</main>'), 'A band and a grid')}${figure(2)}`),
    step('A form', `<p>A form is a list of fields. Each field is a label and a control; the label is the field's name for everyone.</p>${code(part(3, '<main id="top">', '</main>'), 'A page with a form')}${figure(3)}`),
    step('A menu', `<p>A header holds the brand, the navigation and a menu button. Under 48rem the navigation gives way to the button, which opens a panel with the same links. The panel is a <code>dialog</code>: the browser handles focus and Escape.</p>${code(part(4, '<header class="rl-header">', '</main>'), 'A header, its menu and the page')}<p>The button uses the <code>command</code> attribute. Where the browser does not know it, the behavior module does the same.</p>${figure(4)}`),
    step('A look', `<p>A look is a set of values for color, shape and density. Change it with one attribute on <code>html</code>.</p>${code('<html lang="en" data-rl-look="warm-craft">', 'A look', 'text')}<p>The looks are listed in the <a href="${BASE}docs/theming.html">theming guide</a>. Nothing else in the page changes.</p>${figure(5)}`),
    step('Dark mode', `<p>The page follows the system setting. To force a mode on the page or on one part of it, set <code>data-rl-theme</code>.</p>${code('<html lang="en" data-rl-look="warm-craft" data-rl-theme="dark">', 'Dark mode', 'text')}${figure(6)}`),
    step('Check the page', `<p>One command reads the file and reports a link to a file that does not exist, an unknown class or attribute, a value that is not valid and a navigation that is hidden with nothing to replace it. It only reads.</p>${code('npx @disgmetidev/ristrel check index.html', 'Check', 'sh wrap')}<p>Fix every error and every warning, or know why one stays. The editor extension reports the same things as you type.</p>`),
  ].join('\n');
  return page('docs/first-page.html', 'Getting started', 'docs', 'Your first page', 'web/src/first-page.js', { html: body, headings });
}
