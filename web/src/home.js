// The home page. Its samples are the screens of docs/screens and its figures come from the build.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { codeBlock } from './blocks.js';
import { snippet } from './snippets.js';
import { recipeList } from '../../scripts/recipes.js';
import { starter } from '../../scripts/starter.js';

// One screen for each look, so that the looks are compared on different work and not on one form.
const SCREENS = ['stat-band', 'pricing', 'schedule', 'status', 'release', 'component-page', 'icons', 'recipe-tile', 'docs-page'];

const REPO = 'https://github.com/disgmetidev/ristrel';

export function thumbnail(recipe) {
  return `<article class="rl-example">
<div><img src="${BASE}assets/thumbs/${recipe.name.replace('.html', '.webp')}" width="640" height="400" loading="lazy" alt="The ${escape(recipe.title.split(':')[0])} recipe"></div>
<div><strong>${escape(recipe.title.split(':')[0])}</strong><a href="${BASE}recipes/${recipe.name}">Open</a></div>
</article>`;
}

export function home({ version, looks, figures }) {
  const hero = read('docs/screens/hero.html');
  const stack = hero.slice(hero.indexOf('<div class="rl-hero-stack"'), hero.indexOf('\n</div>\n</main>')).replace(' id="start"', '');
  const choices = [['', 'Default'], ...looks];
  const metric = ([value, label]) => `<div class="rl-surface"><div class="rl-metric"><span class="rl-metric-label">${escape(label)}</span><span class="rl-metric-value">${escape(value)}</span></div></div>`;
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
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" data-rl-size="large" href="${BASE}docs/installation.html">Read the documentation</a><a class="rl-button" data-rl-size="large" href="${BASE}recipes/">See whole pages</a></div>
</div>
${stack}
</div>
</section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="proof">
<div class="rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="center">
<a class="rl-surface rl-p-1" data-rl-elevation="3" data-rl-span="12 md:7" href="${BASE}recipes/store.html"><img src="${BASE}assets/thumbs/page.webp" width="960" height="840" alt="The store recipe: a winter hero, a catalog with search and filters, and product cards"></a>
<div class="rl-stack" data-rl-span="12 md:5">
<h2 id="proof">This page is one link and HTML.</h2>
<p class="rl-lead">A store with a bag in a side panel, a catalog that filters and a product with sizes.</p>
${codeBlock(link, 'The only stylesheet of the page', 'html wrap')}
<div class="rl-stat-band"><div class="rl-metric"><span class="rl-metric-label">Lines of HTML</span><span class="rl-metric-value">${shown.trim().split('\n').length}</span></div><div class="rl-metric"><span class="rl-metric-label">Lines of its own CSS</span><span class="rl-metric-value">${(shown.match(/<style[\s>]|\sstyle="/g) ?? []).length}</span></div></div>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}recipes/store.html">Open the page</a><a class="rl-button" href="${REPO}/blob/main/docs/recipes/store.html">Read its HTML</a></div>
</div>
</div>
</section>
<section class="rl-band" aria-labelledby="recipes">
<div class="rl-row" data-rl-justify="between"><h2 id="recipes">Start from a page like yours</h2><a href="${BASE}recipes/">All ${recipes.length} recipes</a></div>
<div class="rl-grid" data-rl-cols="1 sm:2 lg:3">${['agency', 'saas', 'restaurant', 'news', 'conference', 'dashboard'].map((name) => thumbnail(recipes.find((r) => r.name === `${name}.html`))).join('')}</div>
</section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="themes"><div class="rl-stack rl-gap-2"><h2 id="themes">Same HTML, nine looks</h2>
<p>Each look is one attribute on a container. Pick one; each shows a different screen.</p></div>
<div class="live-chips rl-toolbar" role="group" aria-label="Look"><div class="rl-row">${choices.map(([slug, name]) => `<button type="button" class="rl-pill" data-look="${slug || 'default'}" aria-pressed="${!slug}">${escape(name)}</button>`).join('')}</div></div>
<div class="looks rl-stack">${choices.map(panel).join('\n')}</div>
<p class="rl-text-sm"><a href="${BASE}docs/theming.html">How theming works</a>. <a href="${BASE}theme-builder/">Make your own in the Theme builder</a>.</p>
</section>
<section class="rl-band" data-rl-size="small" aria-labelledby="figures"><h2 id="figures">Measured in this build</h2><div class="rl-stat-band">${figures.map(metric).join('')}</div></section>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="quick"><div class="rl-stack rl-gap-2"><h2 id="quick">Start a page</h2>
<p>A complete page that needs nothing installed. <a href="${BASE}docs/first-page.html">Your first page</a> builds on it. An AI agent reads <a href="${BASE}llms.txt">llms.txt</a> and checks its page with <a href="${BASE}docs/ai.html">ristrel check</a>.</p></div>
${codeBlock(starter(version), 'A complete page', 'html wrap')}
</section>`;
}
