// The home page. Its figures come from the build, its pictures from the recipes and its drawings from the components.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { codeBlock, icon } from './blocks.js';
import { AREAS } from './front.js';
import { MINIS } from './minis.js';
import { newsCards } from './news.js';
import { recipeList } from '../../scripts/recipes.js';
import { starter } from '../../scripts/starter.js';

const REPO = 'https://github.com/disgmetidev/ristrel';

// A picture taken in the light and in the dark: site.css shows the one of the mode the visitor has chosen.
export const picture = (name, width, height, alt) => [['light', ''], ['dark', '-dark']].map(([mode, end]) => `<img class="shot-${mode}" src="${BASE}assets/thumbs/${name}${end}.webp" width="${width}" height="${height}" loading="lazy" alt="${alt}">`).join('');
export const recipeTitle = (recipe) => escape(recipe.title.split(':')[0]);

export function thumbnail(recipe, about = '', attributes = '') {
  const title = recipeTitle(recipe);
  const name = `<strong><a class="rl-stretched" href="${BASE}recipes/${recipe.name}">${title}</a></strong>`;
  return `<article class="rl-example rl-stretch" data-rl-hover="lift"${attributes}>
<div>${picture(recipe.name.replace('.html', ''), 640, 400, `The ${title} recipe`)}</div>
<div>${about.startsWith('<div') ? `<div class="rl-stack rl-gap-2">${name}${about}</div>` : name + about}</div>
</article>`;
}

// The tiles that change the look of this page. Each one is drawn in its own look: the name in its heading face, the bar in its accent.
const swatch = '<svg class="logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h16v16H4z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M2.5 14h19v7.5h-19z"/></svg>';
const tile = ([slug, name]) => `<button type="button" class="rl-icon-tile"${slug && ` data-rl-look="${slug}"`} data-look="${slug}" aria-pressed="${!slug}">${swatch}<span class="rl-brand">${escape(name)}</span></button>`;

// The film is on YouTube in two cuts: the wide one is for a window of 64rem or more and the vertical one for a tablet and a phone.
// The page keeps only their covers: site.js puts the player in the place of a cover when it is pressed.
const FILM = [
  { href: 'https://www.youtube.com/watch?v=3YhAvLH-lv8', show: 'rl-hide-lg-down', ratio: '16x9', span: '12 lg:8', image: 'film', width: 1280, height: 720 },
  { href: 'https://www.youtube.com/shorts/EG4Uo2DW5uQ', show: 'rl-hide-lg-up', ratio: '9x16', span: '12 sm:6', image: 'film-short', width: 720, height: 1280 },
];
const cover = ({ href, show, ratio, span, image, width, height }) => `<a class="rl-ratio rl-media film ${show}" data-rl-ratio="${ratio}" data-rl-span="${span}" data-rl-hover="zoom" data-film="${href.split(/[=/]/).pop()}" href="${href}">
<img src="${BASE}assets/thumbs/${image}.webp" width="${width}" height="${height}" loading="lazy" alt=""><span class="rl-overlay"><span class="rl-button" data-rl-emphasis="solid" data-rl-size="large">${icon('play')}Play the film</span></span></a>`;

// What the library brings, one cell for each part. A cell of an area of the site has the ground of that area.
const cells = ({ components, icons, examples }) => [
  ['large', AREAS.components.ground, 'Components', `${components} of them, on native elements, each with its keyboard and its states.`, 'components/', `<div class="rl-stack rl-gap-4">${MINIS.labels}${MINIS.tabs}${MINIS.form}${MINIS.progress}</div>`],
  ['wide', '', 'Parts of an application', 'A board, a data table, a calendar, a tree and a command palette.', 'components/#apps', MINIS.kanban],
  ['small', AREAS.icons.ground, `${icons} icons`, 'They take the color of the text.', 'icons/', `<div class="rl-row">${['truck', 'heart', 'calendar', 'bell', 'camera'].map((name) => icon(name, 32)).join('')}</div>`],
  ['small', AREAS.examples.ground, `${examples} examples`, 'Running, with the code to copy.', 'examples/', `<div class="rl-row">${MINIS['button-group']}</div>`],
  ['wide', '', 'A look of your own', 'Pick one color. The theme builder writes both modes and measures every pair.', 'theme-builder/', `<div class="rl-grid rl-gap-2" data-rl-cols="4">${[1, 2, 3, 4].map((n) => `<div class="rl-surface" data-rl-tint="${n}"></div>`).join('')}</div>`],
  ['wide', '', 'Layout by size', 'Bands, grids and columns, from a phone to a wide window.', 'docs/layout-guide.html', `<div class="rl-grid rl-gap-2" data-rl-cols="12">${[5, 7, 4, 4, 4].map((n) => `<div class="rl-surface rl-p-2 rl-text-sm" data-rl-span="${n}">${n}</div>`).join('')}</div>`],
  ['wide', '', 'Motion that can be turned off', 'Hover, entry and scroll effects by attribute, all off with reduced motion.', 'components/motion.html', MINIS['scroll-motion']],
  ['wide', '', 'In your editor', 'The extension completes each class, shows what it does and corrects a wrong name.', 'docs/editor.html', `<div class="rl-surface rl-stack rl-gap-2 rl-p-3" data-rl-level="2"><code>rl-ca</code><hr class="rl-rule"><strong>rl-card</strong><span class="rl-muted">rl-carousel</span></div>`],
];
const cell = ([size, ground, name, text, href, drawing]) => `<li class="rl-stretch" data-rl-cell="${size}"${ground && ` ${ground}`} data-rl-hover="lift"><div class="rl-mbe-3" inert aria-hidden="true">${drawing}</div><h3><a class="rl-stretched" href="${BASE}${href}">${name}</a></h3><p>${text}</p></li>`;

export function home({ version, looks, figures, components, icons, examples }) {
  const choices = [['', 'Default'], ...looks];
  const metric = ([value, label, drawing]) => `<div class="rl-metric">${icon(drawing, 24)}<span class="rl-metric-label">${escape(label)}</span><span class="rl-metric-value">${escape(value)}</span></div>`;
  // The page shown is a recipe as it is in the repository: its own numbers are counted here, not written.
  const shown = read('docs/recipes/store.html');
  const link = shown.match(/<link rel="stylesheet"[^>]*>/)[0];
  const recipes = recipeList();
  const recipe = (name) => recipes.find((r) => r.name === `${name}.html`);
  return `<section class="rl-band" data-rl-size="small" aria-labelledby="top">
<h1 class="rl-mega" id="top" data-rl-fit="13">Whole pages, <br>in plain HTML.</h1>
<div class="rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="center">
<div class="rl-stack" data-rl-span="12 lg:7">
<p class="rl-lead">One stylesheet for a complete page: header, hero, catalog, prices, forms and footer. You write HTML and no CSS of your own, with no dependencies and no build step.</p>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" data-rl-size="large" href="${BASE}docs/installation.html">${icon('file-text')}Read the documentation</a><a class="rl-button" data-rl-size="large" href="${BASE}recipes/">${icon('layout')}See whole pages</a></div>
</div>
<div data-rl-span="12 lg:5">${codeBlock('npm install @disgmetidev/ristrel', 'install', 'sh wrap')}</div>
</div>
<div class="live-chips rl-stack rl-gap-3" role="group" aria-labelledby="looks">
<div class="rl-row" data-rl-justify="between"><h2 class="rl-text-lg" id="looks">Change this page: ${choices.length} looks, one attribute</h2><code id="look-code">&lt;html&gt;</code></div>
<div class="rl-row rl-gap-2" data-rl-enter="stagger">${choices.map(tile).join('')}</div>
</div>
</section>
<section class="rl-band" ${AREAS.recipes.ground} data-rl-cut="diagonal" aria-labelledby="recipes">
<div class="rl-row" data-rl-justify="between"><h2 id="recipes">Start from a page like yours</h2><a class="rl-button" href="${BASE}recipes/">${icon('gallery')}All ${recipes.length} recipes</a></div>
<div data-rl-bleed="end"><div class="rl-hscroll" role="region" aria-label="Some of the recipes" tabindex="0">${['agency', 'restaurant', 'saas', 'conference', 'news', 'dashboard', 'shop', 'cooking'].map((name) => thumbnail(recipe(name), `<span>${escape(recipe(name).kind.split(':')[0])}</span>`)).join('')}</div></div>
</section>
<section class="rl-band" aria-labelledby="proof">
<div class="rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="center">
<a class="rl-surface rl-p-1" data-rl-level="3" data-rl-span="12 lg:7" href="${BASE}recipes/store.html">${picture('page', 960, 840, 'The store recipe: a header, a winter photo with the title over it and the departments cut as arches')}</a>
<div class="rl-stack" data-rl-span="12 lg:5">
<h2 id="proof">This page is one link and HTML.</h2>
<p class="rl-lead">A store with a bag in a side panel, a catalog that filters and a product with sizes.</p>
${codeBlock(link, 'The only stylesheet of the page', 'html wrap')}
<div class="rl-stat-band"><div class="rl-metric"><span class="rl-metric-label">Lines of HTML</span><span class="rl-metric-value">${shown.trim().split('\n').length}</span></div><div class="rl-metric"><span class="rl-metric-label">Lines of its own CSS</span><span class="rl-metric-value">${(shown.match(/<style[\s>]|\sstyle="/g) ?? []).length}</span></div></div>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}recipes/store.html">${icon('external-link')}Open the page</a><a class="rl-button" href="${REPO}/blob/main/docs/recipes/store.html">${icon('code')}Read its HTML</a></div>
</div>
</div>
</section>
<section class="rl-band" data-rl-theme="dark" data-rl-cut="diagonal" aria-labelledby="film">
<div class="rl-grid rl-gap-6" data-rl-cols="12" data-rl-align="center">
<div class="rl-stack" data-rl-span="12 sm:6 lg:4">
<h2 id="film">See it in a minute</h2>
<p>An empty file becomes a page, changes its look with one attribute and passes its check. Then come the recipes, the components and the icons.</p>
<p class="rl-muted rl-text-sm">The player is loaded from YouTube when you press play, not before.</p>
<div class="rl-row">${FILM.map(({ href, show }) => `<a class="rl-button ${show}" href="${href}">${icon('external-link')}Watch on YouTube</a>`).join('')}</div>
</div>
${FILM.map(cover).join('\n')}
</div>
</section>
<section class="rl-band" aria-labelledby="parts">
<h2 id="parts">What is in it</h2>
<ul class="rl-bento">${cells({ components, icons, examples }).map(cell).join('')}</ul>
</section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="new">
<div class="rl-row" data-rl-justify="between"><h2 id="new">New in the last four versions</h2><a class="rl-button" href="${BASE}docs/whats-new.html">${icon('sparkles')}What is new</a></div>
${newsCards()}
</section>
<section class="rl-band" aria-labelledby="quick">
<div class="rl-grid rl-gap-8" data-rl-cols="12">
<div class="rl-stack" data-rl-span="12 md:5"><h2 id="quick">Start a page</h2>
<p class="rl-lead">A complete page that needs nothing installed.</p>
<ol class="rl-list-group">
<li><a href="${BASE}docs/first-page.html">Build your first page on it, step by step</a></li>
<li><a href="${BASE}docs/theming.html">Choose its look with one attribute</a></li>
<li><a href="${BASE}docs/ai.html">Check it, or give llms.txt to an AI agent</a></li>
</ol></div>
<div data-rl-span="12 md:7">${codeBlock(starter(version), 'A complete page', 'html')}</div>
</div>
</section>
<section class="rl-band" ${AREAS.docs.ground} data-rl-size="small" aria-labelledby="figures"><h2 id="figures">Measured in this build</h2><div class="rl-stat-band">${figures.map(metric).join('')}</div></section>`;
}
