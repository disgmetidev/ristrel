// The Icons page. Every icon, name, alias and tag comes from icons.json of @disgmetidev/ristrel-icons;
// the grid is plain HTML, so the page is complete without JavaScript. web/src/icons-page.js adds search,
// filters, the size and stroke controls and the detail dialog.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { codeBlock, icon } from './blocks.js';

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
    return `<section class="icon-group rl-stack" data-category="${category.id}" aria-labelledby="group-${category.id}">
<h2 class="rl-text-lg" id="group-${category.id}">${escape(category.label)} <span class="rl-chip">${own.length}</span></h2>
<ul class="rl-icon-grid">${own.map((i) => `<li class="icon-cell" id="${i.name}" data-q="${escape([i.name, ...i.aliases, ...i.tags].join(' '))}"><a class="rl-icon-tile" href="#${i.name}">${use(i.name)}<span>${i.name}</span></a></li>`).join('')}</ul>
</section>`;
  });
  const chips = [['', 'All', icons.length], ...categories.map((c) => [c.id, c.label, icons.filter((i) => i.category === c.id).length])];
  const tools = `<form class="icon-tools rl-stack" id="icon-tools" role="search" aria-label="Filter icons">
<label class="rl-field"><span class="rl-label">Search ${icons.length} icons (press /)</span><input class="rl-input" id="icon-query" type="search" autocomplete="off" placeholder="Name or tag"></label>
<label class="rl-field rl-hide-md-up"><span class="rl-label">Category</span><select class="rl-input" id="icon-category">${chips.map(([id, label, n]) => `<option value="${id}">${escape(label)} (${n})</option>`).join('')}</select></label>
<div class="rl-row rl-hide-md-down" role="group" aria-label="Category">${chips.map(([id, label, n]) => `<button type="button" class="rl-pill" data-category="${id}" aria-pressed="${id === ''}">${escape(label)} ${n}</button>`).join('')}</div>
</form>`;
  const panel = `<aside class="icon-panel rl-surface rl-stack" data-rl-level="2" id="icon-panel" aria-label="Selected icon" hidden>
<div class="icon-preview rl-center"><svg class="rl-icon" aria-hidden="true" focusable="false" id="icon-big"><use href=""/></svg></div>
<div class="icon-detail rl-stack">
<div class="rl-row rl-justify-between"><h2 class="rl-text-lg" id="icon-name"></h2><button type="button" class="rl-close" id="icon-close" aria-label="Close"></button></div>
<p class="rl-muted rl-text-sm" id="icon-meta"></p>
<div class="rl-grid" data-rl-columns="2">
<label class="rl-field"><span class="rl-label">Size <output id="icon-size-out" for="icon-size">48 px</output></span><input class="rl-input" id="icon-size" type="range" min="16" max="96" step="8" value="48"></label>
<label class="rl-field"><span class="rl-label">Stroke <output id="icon-stroke-out" for="icon-stroke">2</output></span><input class="rl-input" id="icon-stroke" type="range" min="1" max="2.5" step="0.5" value="2"></label>
</div>
<div class="rl-row icon-actions">
<button type="button" class="rl-button" data-rl-emphasis="solid" data-act="name">${icon('copy')}Copy name</button>
<button type="button" class="rl-button" data-act="markup">${icon('code')}Copy HTML</button>
<button type="button" class="rl-button" data-act="svg">${icon('image')}Copy SVG</button>
<button type="button" class="rl-button" data-act="download">${icon('download')}Download</button>
</div>
<div class="rl-code" data-wrap><div class="rl-code-head"><span>HTML</span></div><pre tabindex="0" role="region" aria-label="Markup of the icon"><code id="icon-markup"></code></pre></div>
</div>
</aside>`;
  return `<div class="rl-stack">
<h1 class="rl-display">Icons</h1>
<p class="rl-lead">${icons.length} outline icons in ${categories.length} categories, on a 24 by 24 grid. The stroke follows the text color and its width is one custom property.</p>
<div class="rl-sidebar icons-body" data-rl-side="end">
<div class="rl-stack">
${tools}
<p class="rl-muted rl-text-sm" id="icon-count" role="status"></p>
<div class="rl-stack" id="icon-sections">${sections.join('\n')}
<div class="rl-empty" id="icon-empty" hidden><h2>No icon matches</h2><p>Try a shorter word, or a tag such as arrow, money or file.</p><button type="button" class="rl-button" id="icon-reset">Show all icons</button></div></div>
</div>
${panel}
</div>
${codeBlock('npm install @disgmetidev/ristrel-icons', 'install', 'sh wrap')}
<p class="rl-muted rl-text-sm">Version ${version}. <a href="${BASE}docs/icons.html">Using icons</a>. <a href="https://github.com/disgmetidev/ristrel/tree/main/packages/ristrel-icons">Source</a>.</p>
</div>`;
}
