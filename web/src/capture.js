// Captures of the two pages for review, in light and dark, and what they weigh.
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import { build, FONTS, PAGES } from './build.js';
import { BASE } from '../config.js';
import { path } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';

const review = path('web/captures-next');
rmSync(review, { recursive: true, force: true });
mkdirSync(review, { recursive: true });
build();
const server = await serve(0, path('web/dist-next'));
const origin = `http://127.0.0.1:${server.address().port}${BASE}`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });

const weights = [];
for (const [name, url] of Object.entries(PAGES)) {
  for (const width of [320, 1280]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: theme, reducedMotion: 'reduce' });
      const responses = [];
      page.on('response', (r) => responses.push(r));
      await page.goto(origin + url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      if (width === 1280 && theme === 'light') {
        const sized = await Promise.all(responses.map(async (r) => {
          const body = await r.body();
          return { type: r.request().resourceType(), bytes: r.request().resourceType() === 'font' ? body.length : gzipSync(body).length };
        }));
        const total = (type) => sized.filter((r) => r.type === type).reduce((sum, r) => sum + r.bytes, 0);
        weights.push({ name, requests: sized.length, html: total('document'), css: total('stylesheet'), js: total('script'), fonts: total('font') });
      }
      await page.screenshot({ path: `${review}/${name}-${width}-${theme}.png`, fullPage: true });
      await page.close();
    }
  }
}
await browser.close();
server.close();

console.log('gzip bytes of HTML, CSS and JS; bytes of the fonts as sent');
console.table(weights);
for (const [family, , weight] of FONTS) console.log(`${family} ${weight}: ${readFileSync(path(`node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`)).length} B`);
console.log(`site.css ${readFileSync(path('web/src/site.css')).length} B, ${gzipSync(readFileSync(path('web/src/site.css'))).length} B gzip`);
