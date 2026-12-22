// Draws icon.png (128 x 128, the Marketplace size) from the brand symbol. Run it only when the symbol changes.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const svg = readFileSync(new URL('../../docs/brand/ristrel-mark.svg', import.meta.url), 'utf8');
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 128, height: 128 } });
await page.setContent(`<style>html,body{margin:0}svg{display:block;width:128px;height:128px}</style>${svg}`);
await page.screenshot({ path: new URL('../icon.png', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), clip: { x: 0, y: 0, width: 128, height: 128 } });
await browser.close();
