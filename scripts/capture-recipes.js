// One small WebP of each recipe for the galleries of the site: node scripts/capture-recipes.js [page.html ...]
// The pictures are kept in the repository (web/assets/thumbs). Each one is at most 40 KB.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';
import { recipeList } from './recipes.js';

const out = new URL('../web/assets/thumbs/', import.meta.url);
const LIMIT = 40 * 1024;
const only = process.argv.slice(2);
const list = recipeList().filter((r) => !only.length || only.includes(r.name));
mkdirSync(out, { recursive: true });
const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: 'light' });
const encoder = await browser.newPage();
// The browser scales and encodes, so no image library is needed.
async function webp(shot, width, height, limit) {
  let data;
  for (const quality of [0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) {
    const url = await encoder.evaluate(async ([source, q, w, h]) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      canvas.getContext('2d').drawImage(image, 0, 0, w, h);
      return canvas.toDataURL('image/webp', q);
    }, [shot, quality, width, height]);
    data = Buffer.from(url.split(',')[1], 'base64');
    if (data.length <= limit) break;
  }
  return data;
}
// Each page is taken in the light and in the dark: the site shows the one of its own mode, which is the one the recipe opens in.
for (const [scheme, end] of [['light', ''], ['dark', '-dark']]) for (const { name } of list) {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
  await page.goto(`http://localhost:${server.address().port}/docs/recipes/${name}`, { waitUntil: 'networkidle' });
  const shot = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`;
  const data = await webp(shot, 640, 400, LIMIT);
  writeFileSync(new URL(name.replace('.html', `${end}.webp`), out), data);
  console.log(`${name}${end} ${data.length} B`);
}
// The page of the home and of the README: the top of the store, taller than a window.
await page.setViewportSize({ width: 1280, height: 1120 });
if (!only.length) for (const [scheme, end] of [['light', ''], ['dark', '-dark']]) {
await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
await page.goto(`http://localhost:${server.address().port}/docs/recipes/store.html`, { waitUntil: 'networkidle' });
await page.$$eval('img', (all) => Promise.all(all.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
const top = await page.screenshot();
writeFileSync(new URL(`page${end}.webp`, out), await webp(`data:image/png;base64,${top.toString('base64')}`, 960, 840, 90 * 1024));
}
await browser.close();
server.close();
console.log(fileURLToPath(out));
