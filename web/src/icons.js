// The Icons page. Every icon, name, alias and tag comes from icons.json of @disgmetidev/ristrel-icons;
// the grid is plain HTML, so the page is complete without JavaScript. web/src/icons-page.js adds search,
// filters, the size and stroke controls and the detail dialog.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { copy } from './blocks.js';
import { highlight } from './highlight.js';

export const iconFiles = (from) => ({
  data: JSON.parse(readFileSync(fileURLToPath(from('@disgmetidev/ristrel-icons/icons.json')), 'utf8')),
  sprite: fileURLToPath(from('@disgmetidev/ristrel-icons/sprite.svg')),
  css: fileURLToPath(from('@disgmetidev/ristrel-icons/css')),
  json: fileURLToPath(from('@disgmetidev/ristrel-icons/icons.json')),
});

const use = (name, cls = 'rl-icon') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="${BASE}assets/icons.svg#${name}"/></svg>`;
export const iconUse = use;

export function iconsPage({ version, icons, categories }) {
  const sections = categories.map((category) => {
    const own = icons.filter((i) => i.category === category.id);
    return `<section class="icon-group" data-category="${category.id}" aria-labelledby="group-${category.id}">
<h2 id="group-${category.id}">${escape(category.label)} <span class="count">${own.length}</span></h2>
<ul class="icon-grid">${own.map((i) => `<li class="icon-cell" id="${i.name}" data-q="${escape([i.name, ...i.aliases, ...i.tags].join(' '))}"><a href="#${i.name}">${use(i.name)}<span>${i.name}</span></a></li>`).join('')}</ul>
</section>`;
  });
  const chips = [['', 'All', icons.length], ...categories.map((c) => [c.id, c.label, icons.filter((i) => i.category === c.id).length])];
  const tools = `<form class="icon-tools" id="icon-tools" role="search" aria-label="Filter icons">
<label class="icon-search"><span class="hidden-text">Search ${icons.length} icons</span><svg class="rl-icon" aria-hidden="true" focusable="false"><use href="${BASE}assets/icons.svg#search"/></svg><input class="rl-input" id="icon-query" type="search" autocomplete="off" placeholder="Search ${icons.length} icons"><kbd class="rl-kbd" aria-hidden="true">/</kbd></label>
<label class="icon-select"><span class="rl-label">Category</span><select class="rl-input" id="icon-category">${chips.map(([id, label, n]) => `<option value="${id}">${escape(label)} (${n})</option>`).join('')}</select></label>
<div class="icon-chips" role="group" aria-label="Category">${chips.map(([id, label, n]) => `<button type="button" class="rl-button" data-rl-size="small" data-category="${id}" aria-pressed="${id === ''}">${escape(label)} <span class="count">${n}</span></button>`).join('')}</div>
</form>`;
  const panel = `<aside class="icon-panel" id="icon-panel" aria-label="Selected icon" hidden>
<div class="icon-preview"><svg class="rl-icon" aria-hidden="true" focusable="false" id="icon-big"><use href=""/></svg></div>
<div class="icon-detail rl-stack">
<div class="rl-row icon-title"><h2 id="icon-name"></h2><button type="button" class="rl-button" data-rl-emphasis="quiet" data-rl-size="small" id="icon-close">Close</button></div>
<p class="meta" id="icon-meta"></p>
<div class="icon-sliders">
<label class="icon-slider"><span class="rl-label">Size <output id="icon-size-out" for="icon-size">48 px</output></span><input class="rl-input" id="icon-size" type="range" min="16" max="96" step="8" value="48"></label>
<label class="icon-slider"><span class="rl-label">Stroke <output id="icon-stroke-out" for="icon-stroke">2</output></span><input class="rl-input" id="icon-stroke" type="range" min="1" max="2.5" step="0.5" value="2"></label>
</div>
<div class="rl-row icon-actions">
<button type="button" class="rl-button" data-rl-emphasis="solid" data-rl-size="small" data-act="name">Copy name</button>
<button type="button" class="rl-button" data-rl-size="small" data-act="markup">Copy HTML</button>
<button type="button" class="rl-button" data-rl-size="small" data-act="svg">Copy SVG</button>
<button type="button" class="rl-button" data-rl-size="small" data-act="download">Download</button>
</div>
<div class="rl-code icon-markup"><div class="rl-code-head"><span>HTML</span></div><pre tabindex="0" role="region" aria-label="Markup of the icon"><code id="icon-markup"></code></pre></div>
</div>
</aside>`;
  return `<div class="icons-page">
<header class="icons-head">
<div class="rl-stack"><p class="crumb">Reference</p><h1 class="rl-display">Icons</h1>
<p class="lede">${icons.length} outline icons in ${categories.length} categories, on a 24 by 24 grid. Square caps, miter joins, one stroke weight you control from CSS.</p></div>
<div class="icons-install rl-stack"><h2>Install</h2><div class="install"><code>${highlight('npm install @disgmetidev/ristrel-icons', 'sh')}</code>${copy('install command')}</div><p class="meta">Version ${version}. <a href="${BASE}docs/icons.html">Using icons</a>. <a href="https://github.com/disgmetidev/ristrel/tree/main/packages/ristrel-icons">Source</a>.</p></div>
</header>
<div class="icons-body">
<div class="icons-main">
${tools}
<p class="meta" id="icon-count" role="status"></p>
<div id="icon-sections">${sections.join('\n')}
<p class="rl-notice" id="icon-empty" hidden>No icon matches. Try a shorter word, or choose All.</p></div>
</div>
${panel}
</div>
</div>`;
}
