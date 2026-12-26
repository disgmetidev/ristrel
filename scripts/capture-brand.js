// The picture of the README (page.jpg) and the social image of the repository (social.jpg, 1280x640), both from the store recipe as it is served, and favicon.ico from the symbol.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';

const out = new URL('../docs/brand/', import.meta.url);
mkdirSync(out, { recursive: true });
const file = (name) => fileURLToPath(new URL(name, out));
const server = await serve(0);
const at = (path) => `http://localhost:${server.address().port}/${path}`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 1120 }, reducedMotion: 'reduce', colorScheme: 'light' });
await page.goto(at('docs/recipes/store.html'), { waitUntil: 'networkidle' });
await page.screenshot({ path: file('page.jpg'), quality: 84 });

// The social image: the logo and a sentence on the ground of the logo, and the capture running off the right edge.
await page.setViewportSize({ width: 1280, height: 640 });
const [logo, shot] = await Promise.all(['ristrel-logo.svg', 'page.jpg'].map((name) => readFileSync(file(name)).toString('base64')));
await page.goto('about:blank');
await page.setContent(`<style>${readFileSync(new URL('../packages/ristrel/dist/ristrel-all.min.css', import.meta.url), 'utf8')}
body { background: #f3f4f2; block-size: 640px; overflow: hidden; position: relative; }
.text { position: absolute; inset: 0 auto 0 72px; inline-size: 470px; align-content: center; }
.logo { inline-size: 230px; margin-inline-start: -6px; }
.shot { position: absolute; inset: 64px auto auto 590px; inline-size: 800px; border-radius: 14px; box-shadow: 0 24px 60px rgb(20 24 26 / 0.28); }
</style><div class="text"><img class="logo" src="data:image/svg+xml;base64,${logo}" alt=""><h1 style="font-size:58px;line-height:1.06;margin-block:28px 16px">Whole pages, in plain HTML.</h1><p style="font-size:23px">One stylesheet. No CSS of your own.</p></div>
<img class="shot" src="data:image/jpeg;base64,${shot}" alt="">`, { waitUntil: 'load' });
await page.screenshot({ path: file('social.jpg'), quality: 86 });

// favicon.ico for what asks for that address and does not read the page: three PNG of the symbol in one file.
const mark = readFileSync(file('ristrel-mark.svg')).toString('base64');
const drawings = [];
for (const size of [16, 32, 48]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body { margin: 0; } img { display: block; }</style><img width="${size}" height="${size}" src="data:image/svg+xml;base64,${mark}" alt="">`, { waitUntil: 'load' });
  drawings.push([size, await page.screenshot({ type: 'png' })]);
}
const head = Buffer.alloc(6 + drawings.length * 16);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(drawings.length, 4);
let offset = head.length;
drawings.forEach(([size, png], i) => {
  const at = 6 + i * 16;
  head[at] = size;
  head[at + 1] = size;
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(png.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += png.length;
});
writeFileSync(file('favicon.ico'), Buffer.concat([head, ...drawings.map(([, png]) => png)]));
await browser.close();
server.close();
for (const name of ['page.jpg', 'social.jpg', 'favicon.ico']) console.log(`${name} ${statSync(file(name)).size} B`);
