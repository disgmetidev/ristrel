// The pages that lead to others: the documentation, the components and the address that does not exist.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { icon } from './blocks.js';
import { AREAS, front, groupHead } from './front.js';
import { GROUPS, mini, span } from './minis.js';
import { thumbnail } from './home.js';
import { recipeList } from '../../scripts/recipes.js';

const pageLinks = (pages) => `<ul class="rl-version-list">${pages.map((p) => `<li><a href="${BASE}${p.file}">${escape(p.label)}</a></li>`).join('')}</ul>`;
// What each group of the documentation is for, in the words of a person who looks for something.
const ABOUT = {
  'Getting started': ['rocket', 'Install it, build a page and check it.'],
  Customize: ['palette', 'The looks, the colors and the modes.'],
  Layout: ['columns', 'Bands, grids and columns, and where the widths change.'],
  Content: ['text', 'What plain elements look like, and figures.'],
  Forms: ['list-check', 'Each field, its label and its message.'],
  Helpers: ['wrench', 'Small classes that solve one thing.'],
  Utilities: ['braces', 'The classes that the command writes.'],
  Reference: ['book-open', 'What it does not do, and how it is made.'],
};
const START = [
  ['docs/installation.html', 'Install it', 'One link, or a package from npm.'],
  ['docs/first-page.html', 'Build a page', 'From an empty file, step by step.'],
  ['docs/theming.html', 'Choose its look', 'One attribute, or your own colors.'],
  ['docs/ai.html', 'Check it', 'By hand, or with an AI agent.'],
];

export function docsIndex(pages) {
  const groups = Object.entries(ABOUT).map(([name, [drawing, text]]) => `<nav class="rl-surface rl-stack rl-gap-3" aria-labelledby="group-${name.toLowerCase().replace(' ', '-')}">
<h2 class="rl-row rl-gap-3 rl-text-lg" id="group-${name.toLowerCase().replace(' ', '-')}">${icon(drawing, 24)}${name}</h2><p class="rl-muted rl-text-sm">${text}</p>${pageLinks(pages.filter((p) => p.group === name))}</nav>`);
  const components = pages.filter((p) => p.group === 'Components');
  return `${front('docs', {
    title: 'Documentation',
    lead: `${pages.length} pages, from the first link to each custom property. Every piece of HTML in them is shown running.`,
    more: `<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}docs/installation.html">${icon('rocket')}Start with Installation</a><a class="rl-button" href="${BASE}docs/whats-new.html">${icon('sparkles')}What is new</a></div>`,
    aside: `<div class="rl-stage" data-rl-cols="12" aria-hidden="true">${[['circle', 4, 6, 1, 1], ['arch', 1, 5, 5, 3], ['blob', 2, 4, 9, 2]].map(([shape, tint, span, start, layer]) => `<div class="rl-mask" data-rl-mask="${shape}" data-rl-tint="${tint}" data-rl-span="${span}" data-rl-start="${start}" data-rl-row="1" data-rl-layer="${layer}"></div>`).join('')}</div>`,
  })}
<section class="rl-band" aria-labelledby="start"><h2 id="start">The first hour</h2>
<ol class="rl-grid" data-rl-cols="1 sm:2 lg:4">${START.map(([file, name, text], i) => `<li class="rl-card rl-stretch" data-rl-tint="${i + 1}" data-rl-hover="lift"><span class="rl-display" aria-hidden="true">${i + 1}</span><h3><a class="rl-stretched" href="${BASE}${file}">${name}</a></h3><p>${text}</p></li>`).join('')}</ol></section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="every"><h2 id="every">Every page</h2>
<div class="rl-masonry" data-rl-cols="1 sm:2 lg:4">${groups.join('\n')}</div></section>
<section class="rl-band" aria-labelledby="by-name"><div class="rl-row" data-rl-justify="between"><h2 id="by-name">The ${components.length} components</h2><a class="rl-button" href="${BASE}components/">${icon('boxes')}See them drawn</a></div>
<nav class="rl-row rl-gap-2" aria-labelledby="by-name">${components.map((p) => `<a class="rl-pill" href="${BASE}${p.file}">${escape(p.label)}</a>`).join('')}</nav></section>`;
}

// One card for each component, with a small drawing made with the component itself.
export function componentsIndex(pages) {
  const of = (name) => pages.find((p) => p.file === `components/${name}.html`);
  const card = (name, i, { length }) => { const p = of(name); return `<li class="rl-example rl-stretch" data-rl-hover="lift" ${span(i, length)}>${mini(name)}<div><div class="rl-stack rl-gap-2"><h3 class="rl-text-lg"><a class="rl-stretched" href="${BASE}${p.file}">${escape(p.label)}</a></h3><p class="rl-muted rl-text-sm">${escape(p.summary)}</p></div></div></li>`; };
  return `${front('components', {
    title: `${pages.length} components`,
    lead: 'Each one is a native element with a class. Its page has the markup, the keys it answers to, its states and its custom properties.',
    more: `<nav class="rl-row rl-gap-2" aria-label="Kinds of component">${GROUPS.map(([id, name, , list]) => `<a class="rl-pill" href="#${id}">${name} ${list.length}</a>`).join('')}</nav>`,
  })}
${GROUPS.map(([id, name, text, list], i) => `<section class="rl-band" data-rl-size="small" aria-labelledby="${id}">${groupHead(id, name, text, list.length, i)}
<ul class="rl-grid" data-rl-cols="12">${list.map(card).join('\n')}</ul></section>`).join('\n')}`;
}
export const componentsContents = GROUPS.map(([id, text]) => ({ id, text }));

// The page of an address that does not exist.
export const notFound = () => `<section class="rl-band" ${AREAS.components.ground} data-rl-cut="diagonal" aria-labelledby="lost">
<p class="rl-mega" data-rl-fit="4" aria-hidden="true">404</p>
<h1 id="lost">Page not found</h1>
<p class="rl-lead">This address has no page. The ones people look for are below, and Ctrl K searches all of them.</p>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}">${icon('home')}Go to the home page</a><a class="rl-button" href="${BASE}docs/">${icon('file-text')}Documentation</a><a class="rl-button" href="${BASE}components/">${icon('boxes')}Components</a></div>
</section>
<section class="rl-band" aria-labelledby="instead"><h2 id="instead">Or open a whole page</h2>
<div class="rl-grid" data-rl-cols="1 sm:2 lg:3">${recipeList().filter((r) => ['agency.html', 'restaurant.html', 'dashboard.html'].includes(r.name)).map((r) => thumbnail(r)).join('')}</div></section>`;
