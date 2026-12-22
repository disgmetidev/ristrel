// Builds the review pages in preview/ (contact sheets, legibility at 16 px, variable stroke, a prototype of the Icons
// page) and photographs them in Edge. Not part of the package. Run it from the repository root: node packages/ristrel-icons/scripts/preview.mjs
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const root = (path) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));
const out = here('preview/');
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}assets/fonts`, { recursive: true });
cpSync(root('web/src/site.css'), `${out}assets/site.css`);
cpSync(root('packages/ristrel/dist/ristrel.css'), `${out}assets/ristrel.css`);
cpSync(here('css/icons.css'), `${out}assets/icons.css`);
for (const [folder, weight] of [['ibm-plex-sans', 400], ['ibm-plex-sans', 600], ['ibm-plex-sans-condensed', 600], ['ibm-plex-mono', 400]]) cpSync(root(`node_modules/@fontsource/${folder}/files/${folder}-latin-${weight}-normal.woff2`), `${out}assets/fonts/${folder}-latin-${weight}-normal.woff2`);

const catalog = JSON.parse(readFileSync(here('src/catalog.json'), 'utf8'));
const drawn = new Set(readdirSync(here('src/icons/')).map((f) => f.replace('.svg', '')));
const shapes = (name) => readFileSync(here(`src/icons/${name}.svg`), 'utf8').match(/<path[^>]*\/>/g).join('');
const icons = catalog.icons.filter((icon) => drawn.has(icon.name));
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${icons.map((i) => `<symbol id="i-${i.name}" viewBox="0 0 24 24">${shapes(i.name)}</symbol>`).join('')}</svg>`;
const use = (name, size = 24, extra = '') => `<svg class="rl-icon" data-rl-size="${size}" aria-hidden="true" focusable="false"${extra}><use href="#i-${name}"/></svg>`;
const head = (title) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="stylesheet" href="assets/ristrel.css"><link rel="stylesheet" href="assets/site.css"><link rel="stylesheet" href="assets/icons.css"><style>body{margin:0;padding:1.5rem;background:var(--rl-ground);color:var(--rl-ink)}.sheet{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid var(--rl-line)}.cell{display:flex;align-items:center;gap:1rem;padding:.5rem .75rem;border:1px solid var(--rl-line);margin:-1px 0 0 -1px;font:12px/1.2 var(--rl-font-code)}.cell .name{inline-size:8.5rem;color:var(--rl-ink-soft)}.cell .rl-icon{color:var(--rl-ink)}</style></head><body>${sprite}`;

const SIZES = [16, 20, 24, 32];
writeFileSync(`${out}contact.html`, `${head('Contact sheet')}<h1 style="font-size:1.25rem;margin:0 0 1rem">Ristrel icons, ${icons.length} of ${catalog.icons.length}, at 16, 20, 24 and 32 px</h1><div class="sheet">${icons.map((i) => `<div class="cell"><span class="name">${i.name}</span>${SIZES.map((s) => use(i.name, s)).join('')}</div>`).join('')}</div></body></html>`);

// One sheet per category, for review.
for (const category of catalog.categories) {
  const own = icons.filter((i) => i.category === category.id);
  writeFileSync(`${out}cat-${category.id}.html`, `${head(category.label)}<h1 style="font-size:1.25rem;margin:0 0 1rem">${category.label}, ${own.length} icons</h1><div class="sheet">${own.map((i) => `<div class="cell"><span class="name">${i.name}</span>${SIZES.map((s) => use(i.name, s)).join('')}</div>`).join('')}</div></body></html>`);
}

// Actual 16 px pixels, photographed first and then enlarged without smoothing.
writeFileSync(`${out}px16.html`, `${head('16 px')}<style>body{padding:0}.row{display:flex;flex-wrap:wrap;gap:8px;padding:8px;inline-size:640px}</style><div class="row" id="row">${icons.map((i) => use(i.name, 16)).join('')}</div></body></html>`);
writeFileSync(`${out}px24.html`, `${head('24 px')}<style>body{padding:0}.row{display:flex;flex-wrap:wrap;gap:8px;padding:8px;inline-size:640px}</style><div class="row" id="row">${icons.map((i) => use(i.name, 24)).join('')}</div></body></html>`);
const zoom = (file, width, scale) => `<figure style="margin:0 0 1.5rem"><img src="${file}" style="image-rendering:pixelated;inline-size:${width * scale}px" alt="${file}"></figure>`;
writeFileSync(`${out}legibility.html`, `${head('Legibility')}<h1 style="font-size:1.25rem;margin:0 0 1rem">16 px and 24 px as the screen draws them, enlarged 3 times</h1><h2 style="font-size:1rem">16 px</h2>${zoom('px16-light.png', 640, 3)}${zoom('px16-dark.png', 640, 3)}</body></html>`);

const STROKES = [1, 1.5, 2, 2.5, 3];
const sample = ['cart', 'search', 'gamepad', 'user', 'truck', 'success', 'calendar', 'trophy'];
writeFileSync(`${out}stroke.html`, `${head('Stroke')}<h1 style="font-size:1.25rem;margin:0 0 1rem">One custom property, --rl-icon-stroke: 1, 1.5, 2, 2.5 and 3</h1>${[24, 48].map((size) => STROKES.map((w) => `<div class="cell" style="margin:0 0 -1px;--rl-icon-stroke:${w}"><span class="name">stroke ${w}, ${size} px</span>${sample.map((n) => use(n, size === 48 ? 24 : 24, size === 48 ? ' style="--rl-icon-size:3rem"' : '')).join('<span style="inline-size:.75rem"></span>')}</div>`).join('')).join('<div style="block-size:1.5rem"></div>')}</body></html>`);

// The prototype of the page: the header of the site with the new entry, a toolbar, and the grid grouped by category.
const nav = ['Docs', 'Examples', 'Components', 'Icons', 'Changelog'].map((l) => `<li><a href="#"${l === 'Icons' ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
const groups = catalog.categories.map((c) => ({ ...c, icons: icons.filter((i) => i.category === c.id) })).filter((c) => c.icons.length);
writeFileSync(`${out}icons.html`, `${head('Icons, ristrel').replace('body{margin:0;padding:1.5rem;', 'body{margin:0;padding:0;')}<style>
.top{position:static}.wrap{max-inline-size:78rem;margin-inline:auto;padding:1.5rem}
.bar{display:flex;flex-wrap:wrap;gap:1rem;align-items:end;margin-block:1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.5rem,1fr));gap:0;margin:0;padding:0;list-style:none;border-inline-start:1px solid var(--rl-line);border-block-start:1px solid var(--rl-line)}
.grid li{border-inline-end:1px solid var(--rl-line);border-block-end:1px solid var(--rl-line)}
.grid a{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1rem .5rem .75rem;color:var(--rl-ink);text-decoration:none;font-size:.8125rem;min-block-size:5.5rem}
.grid a:hover{background:var(--rl-hover-bg)}.grid a:target,.grid a[aria-current="true"]{background:var(--rl-notice-bg);outline:2px solid var(--rl-accent);outline-offset:-2px}
.grid .rl-icon{--rl-icon-size:var(--size,1.5rem)}
.detail{display:grid;grid-template-columns:8rem 1fr;gap:1.5rem;padding:1.5rem;border:1px solid var(--rl-line);background:var(--rl-raised);margin-block:1.5rem}
.detail .big{display:grid;place-items:center;border:1px solid var(--rl-line);background:var(--rl-ground)}.detail .big .rl-icon{--rl-icon-size:5rem}
.detail pre{margin:0;padding:.75rem;border:1px solid var(--rl-line);overflow:auto;font:12px/1.4 var(--rl-font-code)}
h2{margin-block:2rem .75rem;font-size:1.125rem}
</style>
<header class="top"><span class="brand">ristrel</span><nav class="rl-nav wide" aria-label="Main"><ul class="rl-row">${nav}</ul></nav><span class="version wide">0.3.1</span></header>
<div class="wrap"><h1>Icons</h1><p>${icons.length} of ${catalog.icons.length} icons drawn so far. Prototype.</p>
<div class="bar"><label class="rl-field"><span class="rl-label">Search</span><input class="rl-input" type="search" placeholder="cart, basket, trolley"></label>
<label class="rl-field"><span class="rl-label">Category</span><select class="rl-select"><option>All</option>${groups.map((g) => `<option>${g.label}</option>`).join('')}</select></label>
<label class="rl-field"><span class="rl-label">Size</span><select class="rl-select"><option>24</option><option>16</option><option>20</option><option>32</option></select></label>
<label class="rl-field"><span class="rl-label">Stroke</span><input class="rl-range" type="range" min="1" max="3" step="0.5" value="2"></label></div>
<section class="detail" aria-labelledby="sel"><div class="big">${use('cart', 24)}</div><div class="rl-stack"><h2 id="sel" style="margin:0">cart</h2><p style="margin:0">Aliases: trolley. Category: Commerce.</p><pre>&lt;svg class="rl-icon" aria-hidden="true" focusable="false"&gt;&lt;use href="sprite.svg#cart"/&gt;&lt;/svg&gt;</pre><div class="rl-row"><button class="rl-button" data-rl-size="small">Copy name</button><button class="rl-button" data-rl-size="small">Copy SVG</button><button class="rl-button" data-rl-size="small">Copy markup</button><button class="rl-button" data-rl-size="small" data-rl-emphasis="quiet">Download</button></div></div></section>
${groups.map((g) => `<h2 id="${g.id}">${g.label}</h2><ul class="grid">${g.icons.map((i) => `<li data-terms="${[i.name, ...i.aliases, ...i.tags].join(' ')}"><a href="#${i.name}" id="${i.name}">${use(i.name, 24)}<span>${i.name}</span></a></li>`).join('')}</ul>`).join('')}
</div><script>
const root=document.documentElement,q=(s)=>document.querySelector(s);
const items=[...document.querySelectorAll('.grid li')];
q('input[type=search]').addEventListener('input',(e)=>{const t=e.target.value.trim().toLowerCase();items.forEach((li)=>{li.hidden=t&&!li.dataset.terms.includes(t);});});
q('.bar select:nth-of-type(1)');
q('select:last-of-type').addEventListener('change',(e)=>{document.querySelectorAll('.grid').forEach((g)=>g.style.setProperty('--size',e.target.value+'px'));});
q('input[type=range]').addEventListener('input',(e)=>root.style.setProperty('--rl-icon-stroke',e.target.value));
document.querySelectorAll('.grid a').forEach((a)=>a.addEventListener('click',()=>{q('#sel').textContent=a.id;q('.detail .big use').setAttribute('href','#i-'+a.id);}));
</script></body></html>`);

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const shoot = async (file, width, scheme, name, options = {}) => {
  const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: scheme, deviceScaleFactor: options.scale ?? 1 });
  await page.goto(`file:///${out.replaceAll('\\', '/')}${file}`);
  await page.evaluate(() => document.fonts.ready);
  if (options.selector) await (await page.$(options.selector)).screenshot({ path: `${out}${name}.png` });
  else await page.screenshot({ path: `${out}${name}.png`, fullPage: true });
  await page.close();
};
for (const scheme of ['light', 'dark']) {
  await shoot('px16.html', 656, scheme, `px16-${scheme}`, { selector: '#row' });
  await shoot('px24.html', 656, scheme, `px24-${scheme}`, { selector: '#row' });
}
for (const scheme of ['light', 'dark']) {
  await shoot('contact.html', 1180, scheme, `contact-${scheme}`);
  await shoot('stroke.html', 900, scheme, `stroke-${scheme}`);
  await shoot('legibility.html', 1180, scheme, `legibility-${scheme}`);
  await shoot('icons.html', 1280, scheme, `icons-${scheme}`);
}
await shoot('icons.html', 390, 'light', 'icons-mobile');
for (const category of catalog.categories) await shoot(`cat-${category.id}.html`, 1180, 'light', `cat-${category.id}`);
await browser.close();
console.log(`review pages and captures in ${out}`);
