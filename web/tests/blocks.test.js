// Every block of code in the documentation is taken out of the built pages and tried.
// HTML is rendered in Chromium: axe finds nothing, in light and dark, and nothing scrolls sideways at 320 px.
// A block that only illustrates may say so with "html fragment" after the fence; those are listed and counted here.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import vm from 'node:vm';
import { chromium } from 'playwright-core';
import { build } from '../src/build.js';
import { BASE } from '../config.js';
import { serve } from '../scripts/serve.js';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-blocks-'));
const pages = build(dist);
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const decode = (text) => text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');

// language -> unique sources, with the page that holds them
const blocks = new Map();
for (const file of walk(dist).filter((f) => f.endsWith('.html') && !relative(dist, f).replaceAll('\\', '/').startsWith('demo/'))) {
  const html = readFileSync(file, 'utf8');
  // A block whose code element has an id is filled by a script (the builder, the playground) and is tried by its own tests.
  for (const m of html.matchAll(/<div class="rl-code" data-language="([^"]+)"( data-fragment)?( data-wrap)?>(?:(?!<div class="rl-code"|<\/pre>)[\s\S])*?<code>([\s\S]*?)<\/code><\/pre><\/div>/g)) {
    const text = decode(m[4].replace(/<[^>]+>/g, ''));
    const key = `${m[1]}${m[2] ? ' fragment' : ''}\n${text}`;
    if (!blocks.has(key)) blocks.set(key, relative(dist, file).replaceAll('\\', '/'));
  }
}
const of = (kind) => [...blocks].filter(([key]) => key.split('\n')[0] === kind).map(([key, file]) => ({ source: key.slice(key.indexOf('\n') + 1), file }));

let server;
let browser;
let origin;
before(async () => {
  server = await serve(0, dist);
  origin = `http://localhost:${server.address().port}`;
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

const css = `${BASE}lib/dist/ristrel-all.min.css`;
function document_(source) {
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Block</title><base href="${origin}${BASE}demo/"><link rel="stylesheet" href="${origin}${css}">`;
  if (/^<!doctype/i.test(source)) return source.replace('href="ristrel.min.css"', `href="${origin}${css}"`).replace(/href="https:\/\/cdn\.jsdelivr\.net\/npm\/@disgmetidev\/ristrel@[^"]*\.css"/, `href="${origin}${css}"`);
  // A block with its own main is a page. One with its own h1 gets a main and no second h1; one that starts at h3 gets an h2 before it, as it would have on a page.
  const body = /<main/.test(source) ? source : `<main>${/<h1/.test(source) ? '' : '<h1>Block</h1>'}${/<h3/.test(source) && !/<h2/.test(source) ? '<h2>Section</h2>' : ''}${source}</main>`;
  return `<!doctype html><html lang="en"><head>${head}</head><body>${body}</body></html>`;
}

describe('html blocks', () => {
  test('there are blocks to try, and the fragments are few and each is named', () => {
    assert.ok(of('html').length > 20, `${of('html').length} html blocks`);
    const fragments = of('html fragment');
    assert.ok(fragments.length <= 7, `${fragments.length} fragments: ${fragments.map((f) => f.file)}`);
  });

  for (const scheme of ['light', 'dark']) {
    test(`each renders, passes axe and does not scroll sideways at 320 px, ${scheme}`, async () => {
      for (const { source, file } of of('html')) {
        const context = await browser.newContext({ viewport: { width: 320, height: 700 }, colorScheme: scheme, reducedMotion: 'reduce' });
        const page = await context.newPage();
        await page.setContent(document_(source), { waitUntil: 'load' });
        const label = `${file}: ${source.slice(0, 60).replace(/\s+/g, ' ')}`;
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `sideways scroll in ${label}`);
        await page.addScriptTag({ path: axe });
        const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} ${v.nodes[0].target}`));
        assert.deepEqual(found, [], label);
        await context.close();
      }
    });
  }
});

describe('other blocks', () => {
  test('each CSS block parses into rules', async () => {
    const page = await browser.newPage();
    for (const { source, file } of of('css')) {
      assert.ok(await page.evaluate((text) => { const sheet = new CSSStyleSheet(); sheet.replaceSync(text); return sheet.cssRules.length; }, source) > 0, `${file}: ${source.slice(0, 40)}`);
    }
    await page.close();
  });

  test('each JavaScript block is valid syntax', () => {
    for (const { source, file } of of('js')) {
      // An import is only valid in a module, so it is cut out; the check is of the rest.
      const body = source.replace(/^import .*;$/gm, '');
      assert.doesNotThrow(() => new vm.Script(`(async () => {\n${body}\n})`), `${file}: ${source.slice(0, 40)}`);
    }
  });

  test('the pages were built', () => assert.ok(pages.length > 25));
});
