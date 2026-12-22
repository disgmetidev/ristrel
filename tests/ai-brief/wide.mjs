// Lists the elements that stick out of the window at a width. Usage: node tests/ai-brief/wide.mjs <page.html> <width>
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [file, width = '390'] = process.argv.slice(2);
const root = new URL('../../packages/ristrel/', import.meta.url);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/@disgmetidev\/ristrel@[^/]+\//, async (route) => {
  const rest = new URL(route.request().url()).pathname.replace(/^\/npm\/@disgmetidev\/ristrel@[^/]+\//, '');
  const { readFile } = await import('node:fs/promises');
  const body = await readFile(new URL(rest, root)).catch(() => null);
  return body ? route.fulfill({ status: 200, contentType: rest.endsWith('.css') ? 'text/css' : 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body }) : route.fulfill({ status: 404, body: '' });
});
await page.goto(pathToFileURL(resolve(file)).href);
await page.waitForTimeout(500);
console.log(JSON.stringify(await page.evaluate(() => {
  const w = document.documentElement.clientWidth;
  return { scroll: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1 && !e.closest('dialog:not([open])')).slice(0, 8).map((e) => `${e.tagName}.${e.className} right=${Math.round(e.getBoundingClientRect().right)} w=${Math.round(e.getBoundingClientRect().width)}`) };
}), null, 1));
await browser.close();
