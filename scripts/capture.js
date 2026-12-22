// Contact sheets of every example, with the states a screenshot can hold, at 320 and 1280 in both schemes.
// Usage: node scripts/capture.js <output directory> [page.html ...]
import { mkdirSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';
import { states } from './states.js';

const [out = 'captures', ...only] = process.argv.slice(2);
const examples = readdirSync(new URL('../docs/examples/', import.meta.url)).filter((f) => f.endsWith('.html'));
const pages = only.length ? only : examples.map((f) => `docs/examples/${f}`);

mkdirSync(resolve(out), { recursive: true });
const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });

async function shot(path, width, scheme, act) {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 500 }, colorScheme: scheme, reducedMotion: 'reduce' });
  await page.goto(`http://localhost:${server.address().port}/${path}`);
  if (path.includes('bootstrap') && scheme === 'dark') await page.evaluate(() => { document.documentElement.dataset.bsTheme = 'dark'; });
  if (act) await act(page);
  const image = await page.screenshot({ fullPage: !act });
  await page.close();
  return image.toString('base64');
}

for (const width of [320, 1280]) {
  for (const scheme of ['light', 'dark']) {
    const figures = [];
    for (const path of pages) {
      const name = path.split('/').pop();
      for (const [state, act] of [['', null], ...Object.entries(states[name] ?? {})]) {
        const data = await shot(path, width, scheme, act);
        figures.push(`<figure><figcaption>${name.replace('.html', '')} ${state}</figcaption><img src="data:image/png;base64,${data}"></figure>`);
      }
    }
    const columns = width === 320 ? 6 : 3;
    const sheet = await browser.newPage({ viewport: { width: 1980, height: 500 } });
    await sheet.setContent(`<style>body{margin:6px;background:#767676;font:600 13px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(${columns},1fr);gap:8px 6px;align-items:start}figure{margin:0}img{width:100%;display:block}</style>${figures.join('')}`);
    await sheet.screenshot({ path: join(resolve(out), `${width}-${scheme}.png`), fullPage: true });
    await sheet.close();
  }
}
await browser.close();
server.close();
