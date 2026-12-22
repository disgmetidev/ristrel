// Measures the home page and every recipe in a mobile emulation of Chromium: layout shift (CLS), largest contentful paint (LCP), main-thread
// blocking, the weight a visitor transfers, the number of requests and the errors in the console. The numbers are written to
// benchmarks/results/pages.json; docs/internal/PROGRESS.md quotes that file.
// Transfer: a text file is counted as its gzip size (a static host compresses it), a picture as its size on disk.
// The network is local and not throttled; the processor is slowed four times. Usage: node scripts/measure-pages.mjs
import { readdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';
import { serve as serveSite } from '../web/scripts/serve.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const recipes = readdirSync(new URL('../docs/recipes/', import.meta.url)).filter((f) => f.endsWith('.html')).sort();
const TEXT = /\.(html|css|js|json|svg|txt|xml)$/;

const probe = () => {
  window.__cls = 0; window.__lcp = 0; window.__tbt = 0;
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
};

async function measure(browser, origin, path, serveRoot) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const requests = new Map();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', async (r) => {
    const url = new URL(r.url());
    if (url.origin !== origin) { errors.push(`request outside the site: ${r.url()}`); return; }
    if (r.status() >= 400) errors.push(`${r.status()} ${url.pathname}`);
    try {
      const body = await r.body();
      requests.set(url.pathname, TEXT.test(url.pathname) ? gzipSync(body, { level: 9 }).length : body.length);
    } catch { requests.set(url.pathname, 0); }
  });
  await page.addInitScript(probe);
  await page.goto(`${origin}${path}`, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const afterLoad = await page.evaluate(() => ({ cls: window.__cls, lcp: window.__lcp, tbt: window.__tbt }));
  // Scroll the page the way a reader does, so lazy pictures load and anything that shifts is counted.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(600);
  const end = await page.evaluate(() => ({ cls: window.__cls, tbt: window.__tbt }));
  const total = [...requests.values()].reduce((a, b) => a + b, 0);
  await context.close();
  return { page: path, lcpMs: Math.round(afterLoad.lcp), clsAtLoad: Number(afterLoad.cls.toFixed(4)), clsAfterScroll: Number(end.cls.toFixed(4)), blockingMs: Math.round(end.tbt), requests: requests.size, transferBytes: total, errors };
}

const browser = await chromium.launch({ channel: 'msedge' });
const results = [];
const repo = await serve(0);
const origin = `http://localhost:${repo.address().port}`;
for (const file of recipes) results.push(await measure(browser, origin, `/docs/recipes/${file}`));
repo.close();
const dist = new URL('../web/dist/', import.meta.url);
if (existsSync(dist)) {
  const site = await serveSite(0, fileURLToPath(dist));
  const siteOrigin = `http://localhost:${site.address().port}`;
  results.unshift(await measure(browser, siteOrigin, '/ristrel/'));
  site.close();
}
await browser.close();
const version = JSON.parse(readFileSync(new URL('../packages/ristrel/package.json', import.meta.url), 'utf8')).version;
writeFileSync(new URL('../benchmarks/results/pages.json', import.meta.url), `${JSON.stringify({ version, emulation: 'Chromium (Edge) 390x844, device scale 2, touch, processor slowed 4x, local network', results }, null, 2)}\n`);
for (const r of results) console.log(`${r.page.padEnd(32)} LCP ${String(r.lcpMs).padStart(5)} ms  CLS ${r.clsAfterScroll}  blocking ${String(r.blockingMs).padStart(4)} ms  ${String(r.requests).padStart(3)} req  ${(r.transferBytes / 1024).toFixed(0).padStart(5)} KB  errors ${r.errors.length}`);
