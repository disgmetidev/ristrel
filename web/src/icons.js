// The Icons page. Every icon, name, alias and tag comes from icons.json of @disgmetidev/ristrel-icons;
// the grid is plain HTML, so the page is complete without JavaScript. web/src/icons-page.js adds search,
// filters, the controls of the grid and the panel of the chosen icon.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { codeBlock, icon } from './blocks.js';
import { front } from './front.js';

export const iconFiles = (from) => ({
  data: JSON.parse(readFileSync(fileURLToPath(from('@disgmetidev/ristrel-icons/icons.json')), 'utf8')),
  sprite: fileURLToPath(from('@disgmetidev/ristrel-icons/sprite.svg')),
  css: fileURLToPath(from('@disgmetidev/ristrel-icons/css')),
  render: fileURLToPath(from('@disgmetidev/ristrel-icons/render')),
  one: fileURLToPath(from('@disgmetidev/ristrel-icons/icons/cart')),
  json: fileURLToPath(from('@disgmetidev/ristrel-icons/icons.json')),
});

const use = (name, cls = 'rl-icon') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="${BASE}assets/icons.svg#${name}"/></svg>`;
export const iconUse = use;

const NPM = '@disgmetidev/ristrel-icons';

// The ways to use an icon, one tab each. The version in the addresses is the one of the package in this build.
export const usage = (version) => {
  const cdn = `https://cdn.jsdelivr.net/npm/${NPM}@${version}`;
  return [
    ['sprite', 'HTML and sprite', `<p>Copy <code>dist/sprite.svg</code> to a folder of your site and point <code>use</code> at a name. The browser loads the file once. It has to come from the same origin as the page.</p>`, 'html wrap',
      `<link rel="stylesheet" href="/icons.css">\n\n<svg class="rl-icon" aria-hidden="true" focusable="false">\n  <use href="/sprite.svg#cart"/>\n</svg>\n<svg class="rl-icon" data-rl-size="sm" aria-hidden="true" focusable="false">\n  <use href="/sprite.svg#star-solid"/>\n</svg>`],
    ['inline', 'Inline SVG', `<p>The drawing is in the page, so there is no request. The class <code>rl-icon</code> of Ristrel, or of <code>icons.css</code>, sets the size, the line and the color.</p>`, 'html wrap',
      `<svg class="rl-icon" data-rl-size="md" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\n  <path d="M12 5V19M5 12H19"/>\n</svg>`],
    ['module', 'ES module', `<p>One export for each icon, so a bundler keeps only those you import. <code>svg()</code> writes the markup, with its own attributes: it needs no stylesheet.</p>`, 'js wrap',
      `import { cartIcon, starSolidIcon, svg } from '${NPM}';\n// or one file for each icon\nimport truckIcon from '${NPM}/icons/truck';\n\nbutton.innerHTML = svg(cartIcon, { size: 20 });\nrating.innerHTML = svg(starSolidIcon, { size: 16, title: 'Favorite' });\nrow.innerHTML = svg(truckIcon, { size: 32, stroke: 1.25, className: 'rl-icon' });`],
    ['cdn', 'CDN', `<p>The module and each SVG file work from another address. The sprite does not: a browser does not draw <code>use</code> from another origin.</p>`, 'html fragment wrap',
      `<link rel="stylesheet" href="${cdn}/css/icons.css">\n<button id="cart" type="button" aria-label="Cart"></button>\n<script type="module">\n  import cartIcon from '${cdn}/dist/icons/cart.js';\n  import { svg } from '${cdn}/dist/render.js';\n  document.getElementById('cart').innerHTML = svg(cartIcon, { size: 24 });\n</script>\n\n<img src="${cdn}/dist/svg/truck.svg" width="24" height="24" alt="">`],
    ['react', 'React', `<p>An outline icon is a string of path data, so a component of a few lines is enough. There is no adapter package.</p>`, 'jsx wrap',
      `import { cartIcon } from '${NPM}';\nimport '${NPM}/css';\n\nexport function Icon({ path, size = 'lg', label }) {\n  const name = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };\n  return (\n    <svg className="rl-icon" data-rl-size={size} viewBox="0 0 24 24" focusable="false" {...name}>\n      <path d={path} />\n    </svg>\n  );\n}\n\nexport const CartButton = () => (\n  <button type="button" aria-label="Cart"><Icon path={cartIcon} size="md" /></button>\n);`],
    ['vue', 'Vue', '', 'vue wrap',
      `<script setup>\nimport { cartIcon } from '${NPM}';\nimport '${NPM}/css';\n</script>\n\n<template>\n  <button type="button" aria-label="Cart">\n    <svg class="rl-icon" data-rl-size="md" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\n      <path :d="cartIcon" />\n    </svg>\n  </button>\n</template>`],
    ['svelte', 'Svelte', '', 'svelte wrap',
      `<script>\n  import { cartIcon } from '${NPM}';\n  import '${NPM}/css';\n</script>\n\n<button type="button" aria-label="Cart">\n  <svg class="rl-icon" data-rl-size="md" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\n    <path d={cartIcon} />\n  </svg>\n</button>`],
  ].map(([id, label, text, info, code]) => ({ id, label, text, info, code }));
};

function using(version, sizes) {
  const tabs = usage(version);
  return `<section class="rl-stack" id="using" aria-labelledby="using-title">
<h2 id="using-title">Using icons</h2>
<p>Install the package, or take the files from the CDN. The whole sprite is ${sizes.sprite} B gzip, the file of <code>cart</code> is ${sizes.one} B and <code>svg()</code> is ${sizes.render} B.</p>
${codeBlock(`npm install ${NPM}`, 'install', 'sh wrap')}
<div class="install-tabs">
<ul class="rl-row" data-rl-tabs aria-label="Ways to use an icon">${tabs.map((t) => `<li><a class="rl-button" id="use-tab-${t.id}" href="#use-${t.id}">${t.label}</a></li>`).join('')}</ul>
${tabs.map((t) => `<section class="rl-stack" id="use-${t.id}"><h3 class="rl-visually-hidden">${t.label}</h3>${t.text}${codeBlock(t.code, t.label, t.info)}</section>`).join('\n')}
</div>
<h3>Accessibility</h3>
<ul class="rl-grid" data-rl-cols="1 md:3">
<li class="rl-surface"><h4>Beside a text</h4><p>The icon is decoration: <code>aria-hidden="true"</code>. Every snippet of this page is written this way.</p><p>${use('truck').replace('class="rl-icon"', 'class="rl-icon" data-rl-size="text"')} Delivery in two days</p></li>
<li class="rl-surface"><h4>Alone, with a meaning</h4><p>It needs a name: <code>role="img"</code> and <code>aria-label</code>, or <code>title</code> in <code>svg()</code>.</p><p>${use('verified-solid').replace('aria-hidden="true" focusable="false"', 'role="img" aria-label="Verified seller"')}</p></li>
<li class="rl-surface"><h4>A button with only an icon</h4><p>The name is on the button, as <code>aria-label</code>, and the icon stays hidden.</p><p><button class="rl-button rl-icon-button" type="button" aria-label="Add to cart">${use('cart-add').replace('class="rl-icon"', 'class="rl-icon" data-rl-size="md"')}</button></p></li>
</ul>
<p><a href="${BASE}docs/icons.html">Sizes, strokes, names and limitations</a></p>
</section>`;
}

export function iconsPage({ version, icons, categories, sizes }) {
  const sections = categories.map((category) => {
    const own = icons.filter((i) => i.category === category.id);
    return `<section class="icon-group rl-stack" data-category="${category.id}" aria-labelledby="group-${category.id}">
<h2 class="rl-text-lg" id="group-${category.id}">${escape(category.label)} <span class="rl-chip">${own.length}</span></h2>
<ul class="rl-icon-grid">${own.map((i) => `<li class="icon-cell" id="${i.name}" data-q="${escape([i.name, ...i.aliases, ...i.tags].join(' '))}"${i.solid ? ' data-solid' : ''}><a class="rl-icon-tile" href="#${i.name}">${use(i.name)}<span>${i.name}</span></a></li>`).join('')}</ul>
</section>`;
  });
  const solids = icons.filter((i) => i.solid).length;
  const chips = [['', 'All', icons.length], ...categories.map((c) => [c.id, c.label, icons.filter((i) => i.category === c.id).length])];
  const tools = `<form class="icon-tools rl-stack" id="icon-tools" role="search" aria-label="Filter icons">
<div class="rl-row" data-rl-align="end"><label class="rl-field rl-flex-grow"><span class="rl-label">Search ${icons.length} icons (press /)</span><input class="rl-input" id="icon-query" type="search" autocomplete="off" placeholder="Name, alias or tag"></label><p class="rl-muted rl-text-sm" id="icon-count" role="status"></p></div>
<label class="rl-field rl-hide-md-up"><span class="rl-label">Category</span><select class="rl-input" id="icon-category">${chips.map(([id, label, n]) => `<option value="${id}">${escape(label)} (${n})</option>`).join('')}</select></label>
<div class="rl-row rl-gap-2 rl-hide-md-down" role="group" aria-label="Category">${chips.map(([id, label, n]) => `<button type="button" class="rl-pill" data-category="${id}" aria-pressed="${id === ''}">${escape(label)} ${n}</button>`).join('')}</div>
<div class="rl-row rl-gap-4" role="group" aria-label="How the icons are drawn">
<label class="rl-field rl-icon-range"><span class="rl-label">Size <output id="icon-size-out" for="icon-size">24 px</output></span><input class="rl-input" id="icon-size" type="range" min="16" max="48" step="4" value="24"></label>
<label class="rl-field rl-icon-range"><span class="rl-label">Stroke <output id="icon-stroke-out" for="icon-stroke">1.5</output></span><input class="rl-input" id="icon-stroke" type="range" min="1" max="2.5" step="0.25" value="1.5"></label>
<div class="rl-segmented" role="group" aria-label="Variant"><button type="button" class="rl-button" data-variant="outline" aria-pressed="true">Outline</button><button type="button" class="rl-button" data-variant="solid" aria-pressed="false">Solid ${solids}</button></div>
<button class="rl-button rl-theme-button" type="button" role="switch" aria-checked="false" aria-label="Dark page" data-rl-theme-toggle></button>
</div>
</form>`;
  const act = (name, drawing, label, more = '') => `<button type="button" class="rl-button" data-act="${name}"${more}>${icon(drawing, 16)}<span>${name === 'download' ? '' : '<span class="rl-visually-hidden">Copy </span>'}<span data-text>${label}</span></span></button>`;
  const panel = `<aside class="rl-inspector rl-surface" data-rl-level="2" id="icon-panel" aria-label="Selected icon" hidden>
<div class="rl-row" data-rl-justify="between"><h2 class="rl-text-lg" id="icon-name"></h2><button type="button" class="rl-close" id="icon-close" aria-label="Close"></button></div>
<div class="rl-icon-preview" id="icon-preview">
<svg class="rl-icon" aria-hidden="true" focusable="false" id="icon-big"><use href=""/></svg>
<ul>${[['sm', 16], ['md', 20], ['lg', 24], ['xl', 32], ['', 48]].map(([size, n]) => `<li><svg class="rl-icon"${size && ` data-rl-size="${size}"`} aria-hidden="true" focusable="false"><use href=""/></svg>${n}</li>`).join('')}</ul>
</div>
<div class="rl-segmented" role="group" aria-label="Variant of this icon" id="icon-variants" hidden><button type="button" class="rl-button" data-form="outline" aria-pressed="true">Outline</button><button type="button" class="rl-button" data-form="solid" aria-pressed="false">Solid</button></div>
<div class="rl-muted rl-text-sm" id="icon-meta"></div>
<div class="rl-grid rl-gap-2 icon-actions" data-rl-cols="2">
${act('name', 'copy', 'Name', ' data-rl-emphasis="solid"')}
${act('svg', 'copy', 'SVG')}
${act('sprite', 'copy', 'Sprite')}
${act('class', 'copy', 'rl-icon')}
${act('module', 'copy', 'Import')}
${act('download', 'download', 'Download')}
</div>
</aside>`;
  return `${front('icons', {
    size: 'tight',
    title: `${icons.length} icons`,
    lead: `In ${categories.length} categories, and ${solids} are also solid. <a href="#using">How to use them</a>.`,
    aside: `<div class="rl-row rl-display" data-rl-justify="end" aria-hidden="true">${['rocket', 'camera', 'puzzle', 'umbrella', 'ghost'].map((name) => icon(name, 'text')).join('')}</div>`,
  })}
<div class="rl-band" data-rl-size="tight">
<div class="rl-sidebar icons-body" data-rl-side="end">
<div class="rl-stack">
${tools}
<div class="rl-stack" id="icon-sections">${sections.join('\n')}
<div class="rl-empty" id="icon-empty" hidden><h2>No icon matches</h2><p>Try a shorter word, or a tag such as arrow, money or file.</p><button type="button" class="rl-button" id="icon-reset">Show all icons</button></div></div>
</div>
${panel}
</div>
${using(version, sizes)}
<p class="rl-muted rl-text-sm">Version ${version}. <a href="https://github.com/disgmetidev/ristrel/tree/main/packages/ristrel-icons">Source</a>. <a href="https://github.com/disgmetidev/ristrel/blob/main/packages/ristrel-icons/ICON-DESIGN.md">How the icons are drawn</a>.</p>
</div>`;
}
