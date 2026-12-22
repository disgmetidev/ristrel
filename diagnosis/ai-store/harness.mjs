// Renders a stored page with the network replaced: the CDN is answered from this
// repository's package folder (so a missing name is a real 404), photos become
// generated pictures, and web fonts are refused.
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PKG = resolve(ROOT, 'packages/ristrel');
const types = { '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

// A small tonal picture from the address, so the same address always gives the same picture.
function picture(url) {
  let h = 2166136261;
  for (const c of url) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const hue = h % 360, hue2 = (hue + 40 + (h >> 8) % 60) % 360;
  const cx = 20 + (h >> 4) % 60, cy = 20 + (h >> 12) % 60, r = 25 + (h >> 20) % 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 28% 62%)"/><stop offset="1" stop-color="hsl(${hue2} 32% 38%)"/></linearGradient></defs><rect width="100" height="125" fill="url(#g)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="hsl(${hue2} 30% 78%)" opacity=".55"/><rect x="${100 - cx}" y="${cy + 30}" width="${r}" height="${r * 1.4}" fill="hsl(${hue} 25% 25%)" opacity=".35"/></svg>`;
}

export async function prepare(page, { version = '0.4.1' } = {}) {
  const log = { cdn: [], missing: [], photos: 0, fonts: 0 };
  await page.route(/^https?:\/\//, async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'cdn.jsdelivr.net') {
      const m = url.pathname.match(/^\/npm\/@disgmetidev\/ristrel@([^/]+)\/(.+)$/);
      if (m) {
        const file = resolve(PKG, m[2]);
        log.cdn.push(url.pathname);
        if (!file.startsWith(PKG) || !(await stat(file).then((s) => s.isFile(), () => false))) {
          log.missing.push(url.pathname);
          return route.fulfill({ status: 404, body: 'Not found' });
        }
        return route.fulfill({ status: 200, contentType: types[extname(file)] ?? 'application/octet-stream', headers: { 'access-control-allow-origin': '*' }, body: await readFile(file) });
      }
    }
    if (url.hostname === 'images.unsplash.com') {
      log.photos += 1;
      return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: picture(url.pathname) });
    }
    if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) { log.fonts += 1; return route.abort(); }
    return route.abort();
  });
  return log;
}

// Text that has collapsed: paragraphs and headings whose width is tiny or whose lines hold few characters.
export const collapseProbe = () => {
  const out = [];
  for (const el of document.querySelectorAll('p, h1, h2, h3, h4, li, a, label, span, strong')) {
    if (el.children.length && el.tagName !== 'P') continue;
    const text = (el.textContent || '').trim();
    if (text.length < 24) continue;
    const box = el.getBoundingClientRect();
    if (!box.width || getComputedStyle(el).display === 'none') continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size || 1;
    out.push({ tag: el.tagName, width: Math.round(box.width), ch: Math.round(text.length / lines), text: text.slice(0, 40) });
  }
  const narrow = out.filter((x) => x.ch < 8 || x.width < 90);
  return { checked: out.length, narrow: narrow.slice(0, 6), narrowCount: narrow.length };
};

export const overflowProbe = () => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 });

export const fileUrl = (path) => pathToFileURL(resolve(path)).href;
