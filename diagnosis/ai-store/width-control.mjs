// The stack-width decision (D60): what a default "natural width" would change in the existing pages, with captures.
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { serve } from '../../scripts/serve.js';

const out = resolve(import.meta.dirname, 'captures');
const server = await serve(0);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await page.goto(`http://localhost:${server.address().port}/docs/examples/blocks.html`);
const find = () => page.evaluate(() => {
  const el = [...document.querySelectorAll('.rl-stack > :is(button, a).rl-button')].find((b) => b.getBoundingClientRect().width >= b.parentElement.getBoundingClientRect().width - 2);
  if (!el) return null;
  el.setAttribute('data-hit', '');
  el.closest('dialog').setAttribute('data-shot', '');
  return { text: el.textContent.trim(), width: Math.round(el.getBoundingClientRect().width), stack: Math.round(el.parentElement.getBoundingClientRect().width) };
});
await page.click('#menu-open');
await page.waitForTimeout(400);
const hit = await find();
console.log('stretched button in blocks.html:', JSON.stringify(hit));
const shot = (name) => page.locator('[data-shot]').first().screenshot({ path: resolve(out, `hill-mill-${name}.png`) });
await shot('before');
await page.addStyleTag({ content: '.rl-stack > .rl-button { justify-self: start !important; }' });
console.log('option B (default start):', JSON.stringify(await page.evaluate(() => Math.round(document.querySelector('[data-hit]').getBoundingClientRect().width))));
await shot('option-b-default-start');
await page.evaluate(() => document.querySelector('[data-hit]').setAttribute('data-rl-justify', 'start'));
await shot('option-a-attribute');
await browser.close();
server.close();
