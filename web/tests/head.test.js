// The head of a page, the addresses a person types, and the header at the widths where its line is full.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { build, PAGES } from '../src/build.js';
import { BASE } from '../config.js';
import { path } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-head-'));
build(dist);
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const own = walk(dist).filter((f) => f.endsWith('.html')).map((f) => relative(dist, f).replaceAll('\\', '/'))
  .filter((f) => !f.startsWith('demo/') && !(f.startsWith('recipes/') && f !== 'recipes/index.html') && !(f.startsWith('examples/') && f !== 'examples/index.html'));
const at = (file) => readFileSync(join(dist, file), 'utf8');
const SITE = `https://disgmetidev.github.io${BASE}`;
const whole = (file) => SITE + file.replace(/(^|\/)index\.html$/, '$1');

let server;
let browser;
before(async () => {
  server = await serve(0, dist);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

describe('the head', () => {
  test('every page has one canonical address and og:url says the same; the page of an unknown address has none', () => {
    assert.ok(own.length > 80);
    for (const file of own) {
      const canonical = [...at(file).matchAll(/<link rel="canonical" href="([^"]+)">/g)].map((m) => m[1]);
      const og = at(file).match(/<meta property="og:url" content="([^"]+)">/)?.[1];
      if (file === PAGES.notFound) { assert.deepEqual([canonical, og], [[], undefined]); continue; }
      assert.deepEqual(canonical, [file === 'changelog/index.html' ? whole(PAGES.changelog) : whole(file)], file);
      assert.equal(og, canonical[0], file);
    }
  });

  test('theme-color is the ground of each mode, read from the tokens', async () => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`http://localhost:${server.address().port}${BASE}`);
      const [said, seen] = await page.evaluate(() => {
        const paint = (color) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].join(); };
        const meta = [...document.querySelectorAll('meta[name="theme-color"]')].find((m) => matchMedia(m.media).matches);
        return [paint(meta.content), paint(getComputedStyle(document.body).backgroundColor)];
      });
      assert.equal(said, seen, scheme);
    }
    await context.close();
  });

  test('favicon.ico is an icon with the sizes a browser asks for', () => {
    assert.ok(existsSync(join(dist, 'favicon.ico')));
    const ico = readFileSync(join(dist, 'favicon.ico'));
    assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2)], [0, 1]);
    const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
    assert.deepEqual(sizes, [16, 32, 48]);
    sizes.forEach((_, i) => {
      const [length, offset] = [ico.readUInt32LE(6 + i * 16 + 8), ico.readUInt32LE(6 + i * 16 + 12)];
      assert.equal(ico.subarray(offset, offset + 8).toString('hex'), '89504e470d0a1a0a');
      assert.ok(offset + length <= ico.length);
    });
    assert.ok(at('index.html').includes(`href="${BASE}favicon.ico"`));
  });
});

describe('the addresses a person types', () => {
  test('docs/ lists every page of the documentation and changelog/ holds the changelog', () => {
    const docs = at('docs/index.html');
    for (const file of own.filter((f) => /^(docs|forms|components)\//.test(f) && !f.endsWith('index.html'))) assert.ok(docs.includes(`href="${BASE}${file}"`), file);
    const body = (file) => at(file).match(/<main[\s\S]*<\/main>/)[0];
    assert.equal(body('changelog/index.html'), body(PAGES.changelog));
  });

  test('both answer, and docs/ is in the sitemap', async () => {
    for (const file of ['docs/', 'changelog/']) assert.equal((await fetch(`http://localhost:${server.address().port}${BASE}${file}`)).status, 200, file);
    assert.ok(at('sitemap.xml').includes(`<loc>${SITE}docs/</loc>`));
  });
});

describe('the header', () => {
  test('is one line at every width from 960 to 1440 px', async () => {
    const page = await browser.newPage({ viewport: { width: 960, height: 700 } });
    await page.goto(`http://localhost:${server.address().port}${BASE}${PAGES.install}`);
    const broken = [];
    for (let width = 960; width <= 1440; width += 16) {
      await page.setViewportSize({ width, height: 700 });
      const seen = await page.evaluate(() => {
        const header = document.querySelector('body > .rl-header');
        const tops = [...header.querySelectorAll('nav a, button, .rl-chip, .rl-brand')].filter((el) => el.offsetParent).map((el) => { const b = el.getBoundingClientRect(); return b.y + b.height / 2; });
        return { spread: Math.max(...tops) - Math.min(...tops), height: header.offsetHeight, over: document.documentElement.scrollWidth - innerWidth };
      });
      if (seen.spread > 3 || seen.height > 72 || seen.over > 0) broken.push([width, seen]);
    }
    assert.deepEqual(broken, []);
    await page.close();
  });
});

test('the site serves every stylesheet and every behavior module of the package', () => {
  const files = readdirSync(path('packages/ristrel/dist')).filter((f) => f.endsWith('.min.css') && f !== 'ristrel.min.css');
  for (const file of files) assert.ok(existsSync(join(dist, 'lib/dist', file)), file);
  for (const file of ['motion.js', 'simulation.js', 'theme.js']) assert.ok(existsSync(join(dist, 'recipes', file)), file);
});
