// Layout shift, long tasks and frames of the pages with motion while they are read from the start to the end with the wheel.
// Writes results/motion.json. A rate of 4 divides the speed of the processor by four.
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { chromium } from 'playwright-core';
import { serve } from '../../scripts/serve.js';

const PAGES = ['studio', 'studio-case', 'kinetic', 'scrollstory'];

// The recipes load the package from the CDN: the files of this folder take its place.
const LOCAL = /^https:\/\/cdn\.jsdelivr\.net\/npm\/@disgmetidev\/ristrel@[^/]+\/(.*)$/;

const server = await serve(0);
const origin = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const results = [];
for (const rate of [1, 4]) {
  for (const width of [390, 1280]) {
    for (const name of PAGES) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.route(LOCAL, async (route) => {
        const response = await fetch(`${origin}/packages/ristrel/${route.request().url().match(LOCAL)[1]}`);
        await route.fulfill({ status: response.status, contentType: response.headers.get('content-type'), body: Buffer.from(await response.arrayBuffer()), headers: { 'access-control-allow-origin': '*' } });
      });
      await page.addInitScript(() => {
        window.seen = { shift: 0, tasks: [], frames: [] };
        new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.seen.shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((list) => { for (const e of list.getEntries()) window.seen.tasks.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }); }).observe({ type: 'longtask', buffered: true });
      });
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', { rate });
      await page.goto(`${origin}/docs/recipes/${name}.html`);
      await page.waitForLoadState('load');
      await page.waitForTimeout(1500);
      const loaded = await page.evaluate(() => {
        let last = performance.now();
        const frame = (now) => { window.seen.frames.push(now - last); last = now; requestAnimationFrame(frame); };
        requestAnimationFrame(frame);
        return Math.round(last);
      });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.mouse.move(width / 2, 400);
      for (let y = 0; y < height; y += 160) { await page.mouse.wheel(0, 160); await page.waitForTimeout(50); }
      await page.waitForTimeout(500);
      const seen = await page.evaluate(() => window.seen);
      const end = await page.evaluate(() => Math.round(scrollY + innerHeight));
      const reading = seen.tasks.filter((t) => t.at > loaded);
      const frames = seen.frames.slice(1).sort((a, b) => a - b);
      results.push({
        rate, width, page: name, readTo: Math.round((end / height) * 100), cls: Number(seen.shift.toFixed(4)),
        longLoading: seen.tasks.length - reading.length, longReading: reading.length, longest: Math.max(0, ...seen.tasks.map((t) => t.ms)),
        frame95: Number(frames[Math.floor(frames.length * 0.95)].toFixed(1)),
      });
      await page.close();
    }
  }
}
const out = { browser: `Edge ${browser.version()}`, processor: cpus()[0].model.trim(), results };
writeFileSync(new URL('../results/motion.json', import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.table(results);
await browser.close();
server.close();
