// What the last versions brought, for the home page and for docs/whats-new.html. Each name takes its text from the vocabulary of the
// package, and web/tests/renewal.test.js asks that it is in the section of its version in CHANGELOG.md.
import { BASE } from '../config.js';
import { escape, table } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { icon } from './blocks.js';
import { SITE } from './gallery-data.js';

export const NEWS = [
  {
    version: '0.12', title: 'Pages that an AI writes right', link: 'docs/ai.html', drawing: 'robot',
    text: 'llms-full.txt has whole patterns to copy, and ristrel check warns about the mistakes that a page hides.',
    names: ['data-rl-cols', 'rl-masonry', 'rl-mask', 'rl-bento', 'rl-grid-data'], examples: ['masks', 'bento'],
  },
  {
    version: '0.11', title: 'Studios, motion and applications', link: 'components/#stage', drawing: 'layers',
    text: 'Blocks in any cell, very large type, effects that follow the scroll, a command palette, a calendar, a board and five looks.',
    names: ['rl-stage', 'rl-mega', 'data-rl-cut', 'data-rl-tint', 'rl-marquee', 'rl-stack-cards', 'rl-hscroll', 'rl-case', 'data-rl-motion', 'data-rl-stagger', 'rl-scene', 'rl-sequence', 'rl-command', 'rl-combobox', 'rl-multiselect', 'rl-datepicker', 'rl-kanban', 'rl-tree', 'rl-split-pane', 'rl-stepper'],
    examples: ['mega-type', 'kanban', 'date-range', 'command-palette', 'new-looks'],
  },
  {
    version: '0.10', title: 'One way to draw an icon', link: 'docs/icons.html', drawing: 'grid',
    text: 'Four sizes and three strokes by attribute, the same from the sprite and written in the page.',
    names: ['rl-icon', 'data-rl-stroke', 'rl-inspector', 'rl-rating'], examples: ['icon-sizes', 'icon-inspector'],
  },
  {
    version: '0.9', title: 'Light and dark with one button', link: 'docs/color-modes.html', drawing: 'contrast',
    text: 'A button that keeps the choice, effects under the pointer and blocks that enter in order.',
    names: ['rl-theme-button', 'rl-menu-button', 'rl-icon-button', 'data-rl-hover', 'data-rl-transition', 'data-rl-enter', 'data-rl-reveal'], examples: ['icon-navigation', 'motion-stagger'],
  },
];

const anchor = (version) => `${BASE}changelog.html#core-${version.replace('.', '-')}-0`;
export const newsCards = () => `<ul class="rl-grid" data-rl-cols="1 sm:2 lg:4">${NEWS.map(({ version, title, link, text, drawing }) => `<li class="rl-card"><div class="rl-row" data-rl-justify="between"><p class="rl-display">${version}</p>${icon(drawing, 32)}</div><h3>${title}</h3><p>${text}</p><div class="rl-row rl-gap-4" data-rl-anchor="end"><a href="${BASE}${link}">See it<span class="rl-visually-hidden">: ${title}</span></a><a href="${BASE}docs/whats-new.html#v${version.replace('.', '-')}">Its names<span class="rl-visually-hidden"> in ${version}</span></a></div></li>`).join('')}</ul>`;

// The documentation page: the same four versions, each with what it does, its names and a few examples running.
const VOCABULARY = JSON.parse(read('packages/ristrel/tokens/vocabulary.json'));
const about = (name) => (VOCABULARY.classes[name] ?? VOCABULARY.attributes[name]).replace(/`/g, '');
const running = (name) => {
  const { height, opens, text } = SITE[name];
  const title = SITE[name].title ?? read(`web/gallery/${name}.html`).match(/<title>(.*?)<\/title>/)[1];
  return `<h3 id="example-${name}">${escape(title)}</h3><p>${escape(text)} <a href="${BASE}examples/#${name}">See its code<span class="rl-visually-hidden">: ${escape(title)}</span></a>.</p>
<iframe class="demo" title="${escape(title)}, running" src="${BASE}examples/${name}.html" loading="lazy" ${height ? `data-height="${height}"` : `data-fit${opens ? `="${opens}"` : ''}`}></iframe>`;
};
export function whatsNew(page, file, group, area) {
  const id = (version) => `v${version.replace('.', '-')}`;
  const headings = [{ level: 1, text: 'What is new', id: 'what-is-new' }, ...NEWS.map(({ version, title }) => ({ level: 2, id: id(version), text: `${version}: ${title}` }))];
  const html = `<h1>What is new</h1><p>What the last four versions added, with the names to write and the parts running. No class or attribute was renamed or removed in any of them, so a page made with an older one still works.</p>
${NEWS.map(({ version, title, link, text, names, examples }) => `<h2 id="${id(version)}">${version}: ${escape(title)}</h2>
<p>${escape(text)} <a href="${BASE}${link}">Read more<span class="rl-visually-hidden">: ${escape(title)}</span></a>, or see <a href="${anchor(version)}">every change of ${version}</a>.</p>
${table(['Name', 'What it does'], names.map((name) => [`<code>${name}</code>`, escape(about(name))]), `Names of ${version}`)}
${examples.map(running).join('\n')}`).join('\n')}`;
  return page(file, group, area, 'What is new', 'packages/ristrel/CHANGELOG.md', { html, headings });
}
