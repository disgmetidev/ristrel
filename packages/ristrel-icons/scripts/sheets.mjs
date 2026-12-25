// Photographs contact sheets of a set: every icon at 16, 20, 24, 32 and 48 px on light and on dark, one picture for each category.
// node packages/ristrel-icons/scripts/sheets.mjs dist/icons.json <folder> [category...]
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const [source, folder, ...only] = process.argv.slice(2);
const { icons, categories } = JSON.parse(readFileSync(source, 'utf8'));
const SIZES = [16, 20, 24, 32, 48];
mkdirSync(folder, { recursive: true });

// The sets before 0.3.0 have straight ends and a stroke of 2, and mark a filled icon with filled.
const old = !icons[0].variants;
const LINE = old ? 'stroke-width="2" stroke-miterlimit="4"' : 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const drawing = (path, size, solid) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${solid ? 'fill="currentColor"' : `fill="none" stroke="currentColor" ${LINE}`}><path${old && solid ? ' stroke="currentColor" stroke-width="2"' : ''} d="${path}"/></svg>`;
const cell = (name, path, solid) => `<div class="cell"><span>${name}</span>${SIZES.map((s) => drawing(path, s, solid)).join('')}</div>`;
const half = (own, scheme) => `<section class="${scheme}">${own.map((i) => cell(i.name, i.path, i.filled) + (i.solid ? cell(`${i.name} solid`, i.solid, true) : '')).join('')}</section>`;

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1320, height: 800 } });
for (const { id, label } of categories) {
  if (only.length && !only.includes(id)) continue;
  const own = icons.filter((i) => i.category === id);
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:12px system-ui;display:grid;grid-template-columns:1fr 1fr}h1{grid-column:1/-1;font-size:14px;margin:8px 12px}
section{display:grid;grid-template-columns:1fr 1fr;padding:4px 8px;align-content:start}.light{background:#fff;color:#15181a}.dark{background:#0d141d;color:#eceff1}
.cell{display:flex;align-items:center;gap:9px;block-size:56px}.cell span{inline-size:92px;overflow-wrap:anywhere;opacity:.75}svg{flex:none}</style><h1>${label}, ${own.length} icons at ${SIZES.join(', ')} px</h1>${half(own, 'light')}${half(own, 'dark')}`);
  await page.screenshot({ path: resolve(folder, `${id}.png`), fullPage: true });
}
await browser.close();
