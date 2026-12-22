// Measures a page that an AI wrote with Ristrel. The network is replaced: the CDN is answered from packages/ristrel (so a file that does not
// exist is a real 404), and a picture from another site is counted and answered with a generated picture, so that the page can be seen.
// Usage: node tests/ai-brief/measure.mjs <page.html> [--shots <folder>]
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { checkHtml, loadVocabulary } from '../../packages/ristrel/cli/check.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PKG = resolve(ROOT, 'packages/ristrel');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const types = { '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

const picture = (url) => {
  let h = 2166136261;
  for (const c of url) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const hue = h % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice"><rect width="100" height="125" fill="hsl(${hue} 28% 55%)"/><circle cx="50" cy="50" r="30" fill="hsl(${(hue + 50) % 360} 30% 75%)" opacity=".5"/></svg>`;
};

// The probes run in the page.
const collapse = () => {
  const bad = [];
  let checked = 0;
  for (const el of document.querySelectorAll('p, h1, h2, h3, li, a, label')) {
    if (el.children.length && el.tagName !== 'P') continue;
    const text = (el.textContent || '').trim();
    if (text.length < 24 || el.closest('dialog:not([open])')) continue;
    const box = el.getBoundingClientRect();
    if (!box.width || getComputedStyle(el).display === 'none') continue;
    checked += 1;
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size || 1;
    if (text.length / lines < 8 || box.width < 90) bad.push(`${el.tagName} ${Math.round(box.width)}px "${text.slice(0, 30)}"`);
  }
  return { checked, bad };
};
const overflow = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
// Text over a picture: the elements with text whose box is over an img, a picture, a background image or a placeholder.
const overPictures = () => {
  const out = [];
  const isPicture = (el) => el.matches('img, picture, svg, video, .rl-placeholder') || getComputedStyle(el).backgroundImage !== 'none';
  for (const el of document.querySelectorAll('h1, h2, h3, p, a, span, strong, button')) {
    if ([...el.children].some((child) => (child.textContent || '').trim())) continue;
    const text = (el.textContent || '').trim();
    if (!text || el.closest('dialog:not([open])')) continue;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height || getComputedStyle(el).visibility === 'hidden') continue;
    const stack = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    const at = stack.indexOf(el);
    const found = stack.slice(at < 0 ? 0 : at + 1).some((x) => x !== document.documentElement && x !== document.body && isPicture(x));
    if (found) {
      el.setAttribute('data-measure-id', String(out.length));
      out.push({ id: out.length, text: text.slice(0, 20) + ' <' + el.tagName + '.' + el.className + '>', x: box.left + scrollX, y: box.top + scrollY, w: box.width, h: box.height, color: getComputedStyle(el).color });
    }
  }
  return out;
};

const luminance = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
const parse = (css) => { const n = (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); return css.startsWith('color(') ? n.map((v) => v * 255) : n; };

export async function measure(file, { shots } = {}) {
  const html = readFileSync(file, 'utf8');
  const report = checkHtml(html, loadVocabulary());
  const result = {
    file: basename(file),
    lines: html.split('\n').length,
    check: { errors: report.problems.filter((p) => p.level === 'error').map((p) => `${p.line} ${p.code}`), warnings: report.problems.filter((p) => p.level === 'warning').map((p) => `${p.line} ${p.code}`), ownCss: report.ownCss },
  };
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
  const cssBytes = new Map();
  const missing = [];
  const remote = new Set();
  const failed = [];
  const run = async (width, colorScheme, shot) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme });
    const page = await context.newPage();
    await page.route(/^https?:\/\//, async (route) => {
      const url = new URL(route.request().url());
      const m = url.hostname === 'cdn.jsdelivr.net' && url.pathname.match(/^\/npm\/@disgmetidev\/ristrel@([^/]+)\/(.+)$/);
      if (m) {
        const path = resolve(PKG, m[2]);
        if (!path.startsWith(PKG) || !(await stat(path).then((s) => s.isFile(), () => false))) { missing.push(url.pathname); return route.fulfill({ status: 404, body: 'Not found' }); }
        const body = await readFile(path);
        if (extname(path) === '.css') cssBytes.set(path, body);
        return route.fulfill({ status: 200, contentType: types[extname(path)] ?? 'application/octet-stream', headers: { 'access-control-allow-origin': '*' }, body });
      }
      if (route.request().resourceType() === 'image') { remote.add(url.href); return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: picture(url.pathname) }); }
      if (route.request().resourceType() === 'font') return route.abort();
      failed.push(url.href);
      return route.abort();
    });
    page.on('requestfailed', () => {});
    await page.goto(pathToFileURL(resolve(file)).href);
    await page.waitForLoadState('load');
    await page.waitForTimeout(400);
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)).catch(() => {}));
    const out = { width, colorScheme, collapse: await page.evaluate(collapse), overflow: await page.evaluate(overflow) };
    if (shot) await page.screenshot({ path: `${shots}/${basename(file, '.html')}-${width}-${colorScheme}.png`, fullPage: true });
    if (width === 1280 || width === 390) {
      await page.addScriptTag({ path: axePath });
      out.axe = await page.evaluate(async () => (await axe.run(document)).violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.nodes.length})`));
      const items = await page.evaluate(overPictures);
      await page.evaluate(() => scrollTo(0, 0));
      if (items.length) {
        await page.addStyleTag({ content: '[data-measure-id] { color: transparent !important; text-shadow: none !important; }' });
        const worst = [];
        for (const it of items.slice(0, 40)) {
          const rect = await page.evaluate((id) => { const el = document.querySelector('[data-measure-id="' + id + '"]'); el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }, it.id);
          // The edge of a badge or a button is its own border, not the picture: sample inside it.
          const inset = rect.h > 16 && rect.w > 16 ? 4 : 0;
          const x = Math.max(0, rect.x + inset); const y = Math.max(0, rect.y + inset);
          const clip = { x, y, width: Math.min(rect.w - 2 * inset, width - x), height: Math.min(rect.h - 2 * inset, 900 - y) };
          if (clip.width < 1 || clip.height < 1) continue;
          const png = await page.screenshot({ clip }).catch(() => null);
          if (!png) continue;
          const px = await page.evaluate(async (b64) => {
            const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
            const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
            const d = g.getImageData(0, 0, img.width, img.height).data; const lum = [];
            for (let i = 0; i < d.length; i += 16) lum.push([d[i], d[i + 1], d[i + 2]]);
            return lum;
          }, png.toString('base64'));
          const color = parse(it.color);
          const ratios = px.map((p) => ratio(color, p)).sort((a, b) => a - b);
          worst.push({ text: it.text, ratio: ratios[Math.floor(ratios.length * 0.05)] ?? ratios[0] });
        }
        out.textOnImage = { all: worst.map((w) => w.text + ' ' + w.ratio.toFixed(1)), checked: worst.length, below45: worst.filter((w) => w.ratio < 4.5).map((w) => `${w.text} ${w.ratio.toFixed(2)}`) };
      } else out.textOnImage = { checked: 0, below45: [] };
    }
    await context.close();
    return out;
  };
  if (shots) await mkdir(shots, { recursive: true });
  result.runs = [];
  for (const [w, s] of [[1280, 'light'], [1280, 'dark'], [390, 'light'], [390, 'dark'], [360, 'light']]) result.runs.push(await run(w, s, Boolean(shots)));
  await browser.close();
  const styleBytes = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('');
  result.missing = [...new Set(missing)];
  result.remoteImages = [...remote].length;
  result.cssLoaded = { files: [...cssBytes.keys()].map((p) => basename(p)), gzip: [...cssBytes.values()].reduce((s, b) => s + gzipSync(b, { level: 9 }).length, 0) + gzipSync(styleBytes, { level: 9 }).length };
  result.summary = {
    notFound: result.missing.length,
    unknownNames: report.problems.filter((p) => ['unknown-class', 'unknown-attribute', 'invalid-value'].includes(p.code)).length,
    collapsed: result.runs.reduce((s, r) => s + r.collapse.bad.length, 0),
    axeSeriousOrCritical: result.runs.filter((r) => r.axe).reduce((s, r) => s + r.axe.length, 0),
    overflowAt390And360: result.runs.filter((r) => r.width <= 390).some((r) => r.overflow > 0),
    textOnImageBelow45: result.runs.filter((r) => r.textOnImage).reduce((s, r) => s + r.textOnImage.below45.length, 0),
    ownCssLines: report.ownCss.styleLines,
    cssGzipBytes: result.cssLoaded.gzip,
  };
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, flag, folder] = process.argv.slice(2);
  const result = await measure(file, { shots: flag === '--shots' ? folder : undefined });
  console.log(JSON.stringify(result.summary, null, 2));
  if (process.env.DETAIL) console.log(JSON.stringify(result, null, 2));
  if (flag === '--shots') await writeFile(`${folder}/${basename(file, '.html')}.json`, JSON.stringify(result, null, 1));
}
