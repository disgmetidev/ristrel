// Which font faces draw text above the fold, and how far the layout moves when the fonts arrive late.
// Run: node web/src/fonts.js. Fonts are held back 600 ms to stand in for a slow connection.
import { chromium } from 'playwright-core';
import { build } from './build.js';
import { BASE } from '../config.js';
import { path } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';

const dist = path('web/dist-next');
build(dist);
const server = await serve(0, dist);
const origin = `http://127.0.0.1:${server.address().port}${BASE}`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });

const used = (page) => page.evaluate(() => {
  const faces = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || !el.checkVisibility()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    const style = getComputedStyle(el);
    const family = style.fontFamily.split(',')[0].replaceAll('"', '').trim();
    const key = `${family} ${Number(style.fontWeight) >= 600 ? 600 : 400}`;
    faces.set(key, (faces.get(key) ?? 0) + text.length);
  }
  return Object.fromEntries(faces);
});

for (const [name, url] of [['home', ''], ['installation', 'docs/installation.html'], ['button', 'components/button.html']]) {
  for (const [width, height] of [[1280, 800], [320, 700]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.goto(origin + url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    console.log(`${name} ${width}px above the fold (characters):`, JSON.stringify(await used(page)));
    await page.close();

    const slow = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await slow.route('**/*.woff2', async (route) => { await new Promise((r) => setTimeout(r, 600)); await route.continue(); });
    await slow.addInitScript(() => {
      window.shift = 0;
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await slow.goto(origin + url, { waitUntil: 'load' });
    await slow.evaluate(() => document.fonts.ready);
    await slow.waitForTimeout(300);
    console.log(`${name} ${width}px layout shift with fonts held back 600 ms:`, (await slow.evaluate(() => window.shift)).toFixed(4));
    await slow.close();
  }
}
await browser.close();
server.close();
