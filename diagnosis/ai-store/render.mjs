// node diagnosis/ai-store/render.mjs <html file>... : captures at 1280 and 390, light and dark.
import { basename, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { prepare, collapseProbe, overflowProbe, fileUrl } from './harness.mjs';

const out = resolve(import.meta.dirname, 'captures');
const browser = await chromium.launch({ channel: 'msedge' });
const rows = [];
for (const file of process.argv.slice(2)) {
  const name = basename(file, '.html');
  for (const width of [1280, 390]) {
    for (const scheme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
      const log = await prepare(page);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(fileUrl(file));
      await page.waitForTimeout(400);
      if (scheme === 'dark') {
        const toggle = page.locator('#theme-toggle, #themeToggle');
        if (await toggle.count()) await toggle.first().click();
      }
      const nav = await page.evaluate(() => {
        const n = document.querySelector('header nav, nav');
        return n ? { display: getComputedStyle(n).display, visible: n.getBoundingClientRect().width > 0 } : null;
      });
      const result = { page: name, width, scheme, missing: [...new Set(log.missing)].length, missingList: [...new Set(log.missing)].map((m) => m.split('/').pop()), collapse: await page.evaluate(collapseProbe), ...(await page.evaluate(overflowProbe)), nav, errors };
      rows.push(result);
      await page.screenshot({ path: resolve(out, `${name}-${width}-${scheme}.png`), fullPage: true });
      await page.close();
    }
  }
}
await browser.close();
for (const r of rows) console.log(JSON.stringify(r));
