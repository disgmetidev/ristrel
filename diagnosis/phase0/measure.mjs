// Measurements for the evaluation: contrast of hero text over its image, target sizes, type scale, and what documented properties can change.
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const { chromium } = createRequire(import.meta.url)(join(root, 'node_modules/playwright-core'));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const file = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/diagnosis/phase0/`;
const browser = await chromium.launch({ channel: 'msedge' });
const report = {};

// Contrast of text over the picture behind it: hide the text, photograph its box, compare every pixel with the text color.
async function overImage(page, name, selectors) {
  const rows = [];
  for (const sel of selectors) {
    const info = await page.evaluate((s) => {
      const el = document.querySelector(s); el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      el.style.visibility = 'hidden';
      return { rect: { x: r.x, y: r.y, width: r.width, height: r.height }, color: cs.color, size: parseFloat(cs.fontSize), weight: cs.fontWeight };
    }, sel);
    const png = await page.screenshot({ clip: info.rect });
    const stats = await page.evaluate(async ({ b64, color }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const lum = (r, g2, b) => [r, g2, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const [tr, tg, tb] = color.match(/\d+/g).map(Number); const lt = lum(tr, tg, tb);
      const ratios = []; for (let i = 0; i < d.length; i += 4) { const lb = lum(d[i], d[i + 1], d[i + 2]); ratios.push((Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05)); }
      ratios.sort((a, b) => a - b);
      return { worst: +ratios[0].toFixed(2), p5: +ratios[Math.floor(ratios.length * 0.05)].toFixed(2), median: +ratios[Math.floor(ratios.length / 2)].toFixed(2), below45: +(ratios.filter((v) => v < 4.5).length / ratios.length * 100).toFixed(1) };
    }, { b64: png.toString('base64'), color: info.color });
    await page.evaluate((s) => { document.querySelector(s).style.visibility = ''; }, sel);
    rows.push({ selector: sel, color: info.color, sizePx: info.size, ...stats });
  }
  return rows;
}

for (const vw of [1280, 390]) {
  const page = await browser.newPage({ viewport: { width: vw, height: 800 } });
  await page.goto(`${base}b-travel.html`); await page.waitForTimeout(300);
  report[`travel-hero-text-${vw}`] = await overImage(page, 'travel', ['#hero', '#hero + p']);
  await page.close();
  const t = await browser.newPage({ viewport: { width: vw, height: 800 } });
  await t.goto(`${base}c-tech.html`); await t.waitForTimeout(300);
  report[`tech-hero-text-${vw}`] = await overImage(t, 'tech', ['#hero', '#hero ~ p']);
  await t.close();
}

// Targets, without the skip link that is out of view until focused.
for (const name of ['a-store', 'b-travel', 'c-tech']) for (const vw of [1280, 390]) {
  const page = await browser.newPage({ viewport: { width: vw, height: 800 } });
  await page.goto(`${base}${name}.html`); await page.waitForTimeout(200);
  report[`targets-${name}-${vw}`] = await page.evaluate(() => {
    const els = [...document.querySelectorAll('a, button, input, select')].filter((e) => !e.closest('.rl-skip') && !e.classList.contains('rl-skip') && e.getBoundingClientRect().width > 1);
    const sizes = els.map((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); });
    return { count: els.length, below24: sizes.filter((s) => s < 24).length, below44: sizes.filter((s) => s < 44).length, min: Math.round(Math.min(...sizes)) };
  });
  await page.close();
}

// What a documented property can change without a rule of ours: the product grid on the store page.
const g = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await g.goto(`${base}a-store.html`);
const cols = () => g.evaluate(() => getComputedStyle(document.querySelector('#featured').closest('section').querySelector('ul.rl-grid')).gridTemplateColumns.split(' ').length);
report.gridColumnsDefault = await cols();
await g.evaluate(() => document.documentElement.style.setProperty('--rl-grid-column-min', '12rem'));
report.gridColumnsWithGridColumnMin12rem = await cols();
await g.evaluate(() => document.documentElement.style.setProperty('--rl-page-width', '90rem'));
report.pageWidthTokenMovesTheContent = await g.evaluate(() => Math.round(document.querySelector('main .rl-page').getBoundingClientRect().width));
await g.close();
const tokens = await (await browser.newPage()).evaluate(() => 0);
await browser.close(); server.close();
writeFileSync(join(here, 'captures', 'measure.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
