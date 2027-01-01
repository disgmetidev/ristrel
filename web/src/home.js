// The home page. Its samples are the screens of docs/screens and its figures come from the build.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { codeBlock, icon } from './blocks.js';
import { snippet } from './snippets.js';
import { recipeList } from '../../scripts/recipes.js';
import { starter } from '../../scripts/starter.js';

// One screen for each look, so that the looks are compared on different work and not on one form.
const SCREENS = ['stat-band', 'pricing', 'schedule', 'status', 'release', 'component-page', 'icons', 'recipe-tile', 'docs-page'];

const REPO = 'https://github.com/disgmetidev/ristrel';

// A picture taken in the light and in the dark: site.css shows the one of the mode the visitor has chosen.
const picture = (name, width, height, alt) => [['light', ''], ['dark', '-dark']].map(([mode, end]) => `<img class="shot-${mode}" src="${BASE}assets/thumbs/${name}${end}.webp" width="${width}" height="${height}" loading="lazy" alt="${alt}">`).join('');

export function thumbnail(recipe, about = '') {
  const title = escape(recipe.title.split(':')[0]);
  return `<article class="rl-example rl-stretch" data-rl-hover="lift">
<div>${picture(recipe.name.replace('.html', ''), 640, 400, `The ${title} recipe`)}</div>
<div><strong><a class="rl-stretched" href="${BASE}recipes/${recipe.name}">${title}</a></strong>${about}</div>
</article>`;
}

// What the library brings, each with the page that explains it.
const parts = ({ components, icons, looks }) => [
  ['layout', 'Layout', 'Bands, grids and columns that change by size, from a phone to a wide window.', 'docs/layout-guide.html'],
  ['boxes', 'Components', `${components} pages of components on native elements, each with its keyboard and its states.`, 'components/'],
  ['contrast', 'Looks', `${looks} looks, in light and dark. One attribute changes the whole page.`, 'docs/theming.html'],
  ['grid', 'Icons', `${icons} outline icons that take the color of the text.`, 'icons/'],
  ['play', 'Motion', 'Hover, entry and scroll effects by attribute. All off with reduced motion.', 'components/motion.html'],
  ['check-double', 'A check for your page', 'One command reads your HTML and names each class that does not exist.', 'docs/ai.html'],
];

// The film is on YouTube in two cuts: the wide one is for a window of 64rem or more and the vertical one for a tablet and a phone.
// The page keeps only their covers: site.js puts the player in the place of a cover when it is pressed.
const FILM = [
  { href: 'https://www.youtube.com/watch?v=3YhAvLH-lv8', show: 'rl-hide-lg-down', ratio: '16x9', span: '12 lg:8', image: 'film', width: 1280, height: 720 },
  { href: 'https://www.youtube.com/shorts/EG4Uo2DW5uQ', show: 'rl-hide-lg-up', ratio: '9x16', span: '12 sm:6', image: 'film-short', width: 720, height: 1280 },
];
const cover = ({ href, show, ratio, span, image, width, height }) => `<a class="rl-ratio rl-media film ${show}" data-rl-ratio="${ratio}" data-rl-span="${span}" data-rl-hover="zoom" data-film="${href.split(/[=/]/).pop()}" href="${href}">
<img src="${BASE}assets/thumbs/${image}.webp" width="${width}" height="${height}" loading="lazy" alt=""><span class="rl-overlay"><span class="rl-button" data-rl-emphasis="solid" data-rl-size="large">${icon('play')}Play the film</span></span></a>`;

export function home({ version, looks, figures, components, icons }) {
  const hero = read('docs/screens/hero.html');
  const stack = hero.slice(hero.indexOf('<div class="rl-hero-stack"'), hero.indexOf('\n</div>\n</main>')).replace(' id="start"', '');
  const choices = [['', 'Default'], ...looks];
  const metric = ([value, label, drawing]) => `<div class="rl-surface"><div class="rl-metric">${icon(drawing, 24)}<span class="rl-metric-label">${escape(label)}</span><span class="rl-metric-value">${escape(value)}</span></div></div>`;
  const panel = ([slug, name], index) => {
    const screen = snippet('docs/screens', SCREENS[index % SCREENS.length], `look-${slug || 'default'}`);
    return `<section class="look rl-surface rl-stack" id="look-${slug || 'default'}"${slug ? ` data-rl-look="${slug}"` : ''} aria-label="${escape(name)} look">
<p class="rl-muted rl-text-sm">${escape(name)}: ${slug ? `<code>data-rl-look="${slug}"</code>` : 'no attribute'}. ${escape(screen.title)}.</p>
${screen.placed.replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>')}
</section>`;
  };
  // The page shown is a recipe as it is in the repository: its own numbers are counted here, not written.
  const shown = read('docs/recipes/store.html');
  const link = shown.match(/<link rel="stylesheet"[^>]*>/)[0];
  const recipes = recipeList();
  return `<section class="rl-band">
<div class="rl-grid" data-rl-weights="11-10">
<div class="rl-stack">
<h1 class="rl-display">Whole pages, in plain HTML.</h1>
<p class="rl-lead">One stylesheet for a complete page: header, hero, catalog, prices, forms and footer. You write HTML and no CSS of your own, with no dependencies and no build step.</p>
${codeBlock('npm install @disgmetidev/ristrel', 'install', 'sh wrap')}
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" data-rl-size="large" href="${BASE}docs/installation.html">${icon('file-text')}Read the documentation</a><a class="rl-button" data-rl-size="large" href="${BASE}recipes/">${icon('layout')}See whole pages</a></div>
</div>
${stack}
</div>
</section>
<section class="rl-band" aria-labelledby="film">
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
<section class="rl-band" data-rl-fill="plane" aria-labelledby="proof">
<div class="rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="center">
<a class="rl-surface rl-p-1" data-rl-elevation="3" data-rl-span="12 md:7" href="${BASE}recipes/store.html">${picture('page', 960, 840, 'The store recipe: a header, a winter photo with the title over it and the departments cut as arches')}</a>
<div class="rl-stack" data-rl-span="12 md:5">
<h2 id="proof">This page is one link and HTML.</h2>
<p class="rl-lead">A store with a bag in a side panel, a catalog that filters and a product with sizes.</p>
${codeBlock(link, 'The only stylesheet of the page', 'html wrap')}
<div class="rl-stat-band"><div class="rl-metric"><span class="rl-metric-label">Lines of HTML</span><span class="rl-metric-value">${shown.trim().split('\n').length}</span></div><div class="rl-metric"><span class="rl-metric-label">Lines of its own CSS</span><span class="rl-metric-value">${(shown.match(/<style[\s>]|\sstyle="/g) ?? []).length}</span></div></div>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}recipes/store.html">${icon('external-link')}Open the page</a><a class="rl-button" href="${REPO}/blob/main/docs/recipes/store.html">${icon('code')}Read its HTML</a></div>
</div>
</div>
</section>
<section class="rl-band" aria-labelledby="parts">
<h2 id="parts">What is in it</h2>
<ul class="rl-grid" data-rl-cols="1 sm:2 lg:3">${parts({ components, icons, looks: looks.length + 1 }).map(([drawing, name, text, href]) => `<li class="rl-surface rl-stack rl-gap-2 rl-stretch" data-rl-hover="lift">${icon(drawing, 32)}<h3><a class="rl-stretched" href="${BASE}${href}">${name}</a></h3><p>${text}</p></li>`).join('')}</ul>
</section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="recipes">
<div class="rl-row" data-rl-justify="between"><h2 id="recipes">Start from a page like yours</h2><a class="rl-icon-link" href="${BASE}recipes/">${icon('gallery')}All ${recipes.length} recipes</a></div>
<div class="rl-grid" data-rl-cols="1 sm:2 lg:3">${['agency', 'saas', 'restaurant', 'news', 'conference', 'dashboard'].map((name) => thumbnail(recipes.find((r) => r.name === `${name}.html`))).join('')}</div>
</section>
<section class="rl-band" aria-labelledby="themes"><div class="rl-stack rl-gap-2"><h2 id="themes">Same HTML, ${choices.length} looks</h2>
<p>Each look is one attribute on a container. Pick one; each shows a different screen.</p></div>
<div class="live-chips rl-toolbar" role="group" aria-label="Look"><div class="rl-row">${choices.map(([slug, name]) => `<button type="button" class="rl-pill" data-look="${slug || 'default'}" aria-pressed="${!slug}">${escape(name)}</button>`).join('')}</div></div>
<div class="looks rl-stack">${choices.map(panel).join('\n')}</div>
<div class="rl-row"><a class="rl-button" href="${BASE}theme-builder/">${icon('sliders')}Make your own look</a><a class="rl-button" data-rl-emphasis="quiet" href="${BASE}docs/theming.html">${icon('info')}How looks work</a></div>
</section>
<section class="rl-band" data-rl-fill="plane" data-rl-size="small" aria-labelledby="figures"><h2 id="figures">Measured in this build</h2><div class="rl-stat-band">${figures.map(metric).join('')}</div></section>
<section class="rl-band" aria-labelledby="quick"><div class="rl-stack rl-gap-2"><h2 id="quick">Start a page</h2>
<p>A complete page that needs nothing installed. <a href="${BASE}docs/first-page.html">Your first page</a> builds on it. An AI agent reads <a href="${BASE}llms.txt">llms.txt</a> and checks its page with <a href="${BASE}docs/ai.html">ristrel check</a>.</p></div>
${codeBlock(starter(version), 'A complete page', 'html wrap')}
</section>`;
}
