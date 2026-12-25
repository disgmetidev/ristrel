// Draws the pictures of the set from dist/icons.json: the grid template and the preview of the README in docs/brand, and the
// comparison with 0.2.0 in docs/internal/icons. Run it after a build: node packages/ristrel-icons/scripts/brand.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = (path) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));
const { icons, former } = JSON.parse(readFileSync(new URL('../dist/icons.json', import.meta.url), 'utf8'));
const find = (name) => icons.find((i) => i.name === name) ?? (() => { throw new Error(`no icon ${name}`); })();
const LINE = 'fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';

// The template: the 24 unit grid, the safe area and the key shapes. The center of a line goes on the shapes.
const lines = Array.from({ length: 25 }, (_, i) => `<path d="M${i} 0V24M0 ${i}H24"/>`).join('');
writeFileSync(root('docs/brand/icon-template.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="0 0 24 24" fill="none">
<title>Grid of the Ristrel icons: 24 by 24 units, safe area of 2, key shapes and center lines</title>
<rect width="24" height="24" fill="#fff"/>
<g id="grid" stroke="#15181a" stroke-opacity=".14" stroke-width=".02">${lines}</g>
<path id="margin" fill="#c2410c" fill-opacity=".1" fill-rule="evenodd" d="M0 0H24V24H0ZM2 2V22H22V2Z"/>
<rect id="safe-area" x="2" y="2" width="20" height="20" stroke="#c2410c" stroke-width=".05"/>
<g id="axes" stroke="#c2410c" stroke-opacity=".6" stroke-width=".03" stroke-dasharray=".3 .2"><path d="M12 0V24M0 12H24M0 0L24 24M24 0L0 24"/></g>
<g id="key-shapes" stroke="#00616b" stroke-width=".08">
<circle id="circle" cx="12" cy="12" r="9"/>
<rect id="square" x="4" y="4" width="16" height="16" rx="3"/>
<rect id="wide" x="3" y="5" width="18" height="14" rx="3"/>
<rect id="tall" x="5" y="3" width="14" height="18" rx="3"/>
</g>
<g id="drawing" stroke="#15181a" ${LINE}></g>
</svg>
`);

const PREVIEW = `home search menu settings user users bell mail message calendar clock heart star bookmark
cart bag credit-card wallet store tag gift truck box location map globe plane car
file folder copy trash edit save download upload cloud link lock shield-check key eye
play pause volume microphone headphones image camera video music film monitor laptop mobile wifi
code terminal branch pull-request database server cpu bug rocket robot sparkles wrench flask puzzle
bar-chart line-chart pie-chart trending-up gauge table sun moon cloud-rain bolt leaf flame trophy gamepad`.split(/\s+/);
const SOLID = ['star', 'heart', 'bookmark', 'location', 'bell', 'flag', 'success', 'error', 'warning', 'info', 'help', 'verified', 'play', 'thumbs-up'];
const COLUMNS = 14, STEP = 64, EDGE = 32;
const rows = Math.ceil(PREVIEW.length / COLUMNS) + 1;
const [width, height] = [COLUMNS * STEP + EDGE * 2, rows * STEP + EDGE * 2];
const put = (n, inner) => `<g transform="translate(${EDGE + (n % COLUMNS) * STEP + 14} ${EDGE + Math.floor(n / COLUMNS) * STEP + 14}) scale(1.5)">${inner}</g>`;
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<title>${PREVIEW.length} of the ${icons.length} outline icons of Ristrel and ${SOLID.length} of the ${icons.filter((i) => i.solid).length} solid variants</title>
<rect width="${width}" height="${height}" rx="16" fill="#f4f6f7"/>
<g stroke="#15181a" ${LINE}>${PREVIEW.map((name, n) => put(n, `<path d="${find(name).path}"/>`)).join('')}</g>
<g fill="#00616b">${SOLID.map((name, n) => put(PREVIEW.length + n, `<path d="${find(name).solid}"/>`)).join('')}</g>
</svg>
`;
writeFileSync(root('docs/brand/icons.svg'), preview);

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
await page.setContent(`<style>body{margin:0;background:transparent}svg{display:block}</style>${preview}`);
await page.screenshot({ path: root('docs/brand/icons.png'), omitBackground: true });
await page.close();

const old = JSON.parse(readFileSync(root('docs/internal/icons/set-0.2.0.json'), 'utf8')).icons;
const wide = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const box = (paint, d) => [16, 40].map((s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" ${paint}><path d="${d}"/></svg>`).join('');
const before = (i) => box(`fill="${i.filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-miterlimit="4"`, i.path);
const after = (i, solid) => (solid ? box('fill="currentColor"', i.solid) : box(`${LINE} stroke="currentColor"`, i.path));
const pairs = old.map((i) => { const [name, variant] = former[i.name] ?? [i.name, 'outline'], now = icons.find((x) => x.name === name); return `<div><span>${i.name}${now && now.name !== i.name ? `<br>${now.name}` : ''}</span><b>${before(i)}</b>${now ? after(now, variant === 'solid') : 'removed'}</div>`; });
const taken = new Set(old.map((i) => former[i.name]?.[0] ?? i.name));
const added = icons.filter((i) => !taken.has(i.name)).map((i) => `<div class="one">${after(i)}<span>${i.name}</span></div>`);
await wide.setContent(`<!doctype html><meta charset="utf-8"><style>body{margin:16px;font:11px system-ui;color:#15181a;background:#fff}h1{font-size:18px}h2{font-size:14px;margin:20px 0 8px}
.g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px 12px}.g div{display:flex;align-items:center;gap:6px;block-size:46px}.g span{inline-size:74px;overflow-wrap:anywhere}.g b{display:flex;align-items:center;gap:6px;color:#8a5a3b;font-weight:400}svg{flex:none}</style>
<h1>Ristrel icons, 0.2.0 and this version, at 16 and 40 px</h1><h2>The ${old.length} icons of 0.2.0 (brown) and what replaces them</h2><div class="g">${pairs.join('')}</div><h2>${added.length} new icons</h2><div class="g">${added.join('')}</div>`);
await wide.screenshot({ path: root('docs/internal/icons/before-after.png'), fullPage: true });
await browser.close();
console.log(`docs/brand/icon-template.svg, icons.svg and icons.png; docs/internal/icons/before-after.png, ${added.length} new icons`);
