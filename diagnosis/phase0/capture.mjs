// Serves the repository and captures each page at 1280 and 390 px with Edge, and measures what the evaluation needs.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const { chromium } = createRequire(import.meta.url)(join(root, 'node_modules/playwright-core'));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const file = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/diagnosis/phase0/`;
const out = join(here, 'captures'); mkdirSync(out, { recursive: true });

const PAGES = ['a-store', 'b-travel', 'c-tech'];
const browser = await chromium.launch({ channel: 'msedge' });
const results = {};
for (const name of PAGES) for (const [label, width, height] of [['1280', 1280, 800], ['390', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${base}${name}.html`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, `${name}-${label}.png`), fullPage: true });
  results[`${name}-${label}`] = await page.evaluate(() => {
    const px = (v) => parseFloat(v);
    const h = (sel) => [...document.querySelectorAll(sel)].map((e) => ({ text: e.textContent.trim().slice(0, 40), size: px(getComputedStyle(e).fontSize) }));
    const body = px(getComputedStyle(document.body).fontSize);
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const targets = [...document.querySelectorAll('a, button, input, select')].filter(vis).map((e) => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
    const small = targets.filter((t) => t.w < 44 || t.h < 44).length;
    const sections = [...document.querySelectorAll('main > section')].map((s) => { const r = s.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), height: Math.round(r.height) }; });
    const gaps = sections.slice(1).map((s, i) => s.top - (sections[i].top + sections[i].height));
    const radii = new Set([...document.querySelectorAll('*')].map((e) => getComputedStyle(e).borderTopLeftRadius).filter((r) => r !== '0px'));
    const shadows = [...document.querySelectorAll('*')].filter((e) => getComputedStyle(e).boxShadow !== 'none').length;
    return {
      scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth,
      pageHeight: document.documentElement.scrollHeight,
      bodySize: body, h1: h('h1'), h2: h('h2'), h3: h('h3'),
      h1Ratio: +(px(getComputedStyle(document.querySelector('h1')).fontSize) / body).toFixed(2),
      interactive: targets.length, smallerThan44: small, smallestTarget: targets.reduce((a, t) => (t.h < a.h ? t : a), { h: 999 }),
      sectionGaps: gaps, radii: [...radii], shadowCount: shadows,
      fonts: [...new Set([...document.querySelectorAll('h1,h2,h3,p,a,button')].map((e) => getComputedStyle(e).fontFamily.split(',')[0]))],
    };
  });
  await page.close();
}
await browser.close(); server.close();
writeFileSync(join(out, 'metrics.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 1).slice(0, 6000));
