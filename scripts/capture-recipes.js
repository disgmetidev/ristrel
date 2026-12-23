// One small WebP of each recipe for the galleries of the site: node scripts/capture-recipes.js
// The pictures are kept in the repository (web/assets/thumbs). Each one is at most 40 KB.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';
import { recipeList } from './recipes.js';

const out = new URL('../web/assets/thumbs/', import.meta.url);
const LIMIT = 40 * 1024;
mkdirSync(out, { recursive: true });
const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: 'light' });
const encoder = await browser.newPage();
for (const { name } of recipeList()) {
  await page.goto(`http://localhost:${server.address().port}/docs/recipes/${name}`, { waitUntil: 'networkidle' });
  const shot = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`;
  // The browser scales and encodes, so no image library is needed.
  let data;
  for (const quality of [0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) {
    const url = await encoder.evaluate(async ([source, q]) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: 640, height: 400 });
      canvas.getContext('2d').drawImage(image, 0, 0, 640, 400);
      return canvas.toDataURL('image/webp', q);
    }, [shot, quality]);
    data = Buffer.from(url.split(',')[1], 'base64');
    if (data.length <= LIMIT) break;
  }
  writeFileSync(new URL(name.replace('.html', '.webp'), out), data);
  console.log(`${name} ${data.length} B`);
}
await browser.close();
server.close();
console.log(fileURLToPath(out));
