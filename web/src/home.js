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

export function thumbnail(recipe) {
  return `<article class="rl-example">
<div class="rl-p-1"><img src="${BASE}assets/thumbs/${recipe.name.replace('.html', '.webp')}" width="640" height="400" loading="lazy" alt="The ${escape(recipe.title.split(':')[0])} recipe"></div>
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
  return `<div class="rl-page rl-stack rl-gap-8">
<div class="rl-grid rl-mbe-8" data-rl-weights="11-10">
<div class="rl-stack">
<h1 class="rl-display">Whole pages, in plain HTML.</h1>
<p class="rl-lead">Cards, figures, prices, schedules and forms from one stylesheet, with no dependencies and no build step.</p>
${codeBlock('npm install @disgmetidev/ristrel', 'install', 'sh wrap')}
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" data-rl-size="large" href="${BASE}docs/installation.html">Read the documentation</a><a class="rl-button" data-rl-size="large" href="${BASE}examples/">Browse examples</a></div>
</div>
${stack}
</div>
<section class="rl-stack" aria-labelledby="figures"><h2 id="figures">Measured in this build</h2><div class="rl-stat-band">${figures.map(metric).join('')}</div></section>
<section class="rl-stack" aria-labelledby="themes"><h2 id="themes">Same HTML, nine looks</h2>
<p>Each look is one attribute on a container. Pick one; each shows a different screen.</p>
<div class="live-chips rl-toolbar" role="group" aria-label="Look"><div class="rl-row">${choices.map(([slug, name]) => `<button type="button" class="rl-pill" data-look="${slug || 'default'}" aria-pressed="${!slug}">${escape(name)}</button>`).join('')}</div></div>
<div class="looks rl-stack">${choices.map(panel).join('\n')}</div>
<p class="rl-text-sm"><a href="${BASE}docs/theming.html">How theming works</a>. <a href="${BASE}theme-builder/">Make your own in the Theme builder</a>.</p>
</section>
<section class="rl-stack" aria-labelledby="recipes"><h2 id="recipes">Recipes</h2><p>${recipeList().length} complete pages with no CSS of their own.</p>
<div class="rl-grid" data-rl-orphan="fill">${recipeList().slice(0, 6).map(thumbnail).join('')}</div>
<div class="rl-row"><a class="rl-button" href="${BASE}recipes/">All recipes</a></div>
</section>
<section class="rl-stack" aria-labelledby="calm"><h2 id="calm">A calmer default, when you want it</h2>
<p><code>data-rl-look="classic"</code> keeps the flat appearance of earlier releases: square corners, no shadows, smaller controls.</p>
<div class="rl-surface rl-stack" data-rl-look="classic"><div class="rl-field"><label class="rl-label" for="classic-field">Delivery contact</label><input class="rl-input" id="classic-field" type="email" placeholder="name@example.com"></div><div class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Save delivery</button><button class="rl-button" type="button">Clear</button></div></div>
</section>
<section class="rl-stack" aria-labelledby="quick"><h2 id="quick">Start a page</h2>
<p>A complete page that needs nothing installed. <a href="${BASE}docs/first-page.html">Your first page</a> builds on it. An AI agent reads <a href="${BASE}llms.txt">llms.txt</a> and checks its page with <a href="${BASE}docs/ai.html">ristrel check</a>.</p>
${codeBlock(starter(version), 'A complete page', 'html wrap')}
</section>
</div>`;
}
