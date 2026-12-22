// Captures every example from the built package in a headless browser and records what produced each image.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { list, path, read, sourceHash } from '../lib/sources.js';
import { serve } from '../../scripts/serve.js';
import { states } from '../../scripts/states.js';

const out = path('web/assets/screenshots');
// ONLY=first-page,store retakes the examples whose name starts with one of those and keeps the rest of the folder and the manifest.
const only = process.env.ONLY?.split(',').filter(Boolean);
const kept = only ? JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8')).filter((m) => !only.some((p) => m.example.startsWith(p))) : [];
if (!only) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const manifest = [...kept];
const { version: library } = JSON.parse(read('packages/ristrel/package.json'));
const engine = `chromium ${browser.version()}`;
const date = new Date().toISOString().slice(0, 10);

const targets = ['docs/examples/', 'docs/recipes/', 'web/examples/'].flatMap((folder) => list(folder, '.html').map((example) => [folder, example]));
for (const [folder, example] of targets) {
  if (only && !only.some((p) => example.startsWith(p))) continue;
  const hash = sourceHash(example, folder);
  for (const width of [320, 768, 1280]) {
    for (const theme of ['light', 'dark']) {
      for (const [state, act] of [['default', null], ...Object.entries(states[example] ?? {})]) {
        const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 500 }, colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(`http://localhost:${server.address().port}/${folder}${example}`);
        if (act) await act(page);
        // Lazy pictures load when they come near the viewport, so walk down the page and back before the full-page capture.
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 2000); }))); });
        const image = await page.screenshot({ fullPage: !act });
        await page.close();
        const file = `${[example.replace('.html', ''), state.replaceAll(' ', '-'), width, theme].join('-')}.png`;
        writeFileSync(join(out, file), image);
        // A PNG stores its height at byte 20.
        manifest.push({ file, example, folder, state, width, height: image.readUInt32BE(20), theme, hash, library, engine, date });
      }
    }
  }
}
await browser.close();
server.close();
writeFileSync(join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`${manifest.length} screenshots`);
