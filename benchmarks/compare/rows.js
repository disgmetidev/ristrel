// How long the data table takes with more and more rows: to start, to sort and to filter, up to the next painted frame.
// Once with every row on the page and once in pages of 50. A rate of 4 divides the speed of the processor by four.
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { chromium } from 'playwright-core';
import { serve } from '../../scripts/serve.js';

async function measure({ count, pages }) {
  const { initApps } = await import('/packages/ristrel/behavior/apps.js');
  const states = ['Open', 'Paid', 'Late'];
  const line = (i) => `<tr><td><input type="checkbox" value="${i}" aria-label="Choose ${i}"></td><th scope="row">Client ${(i * 7919) % count}</th><td>${states[i % 3]}</td><td><data value="${(i * 104729) % 9973}">$${(i * 104729) % 9973}</data></td></tr>`;
  const body = Array.from({ length: count }, (_, i) => line(i)).join('');
  document.querySelector('main').innerHTML = `<input type="search" id="q" aria-label="Search" data-rl-filter-for="big">
<div class="rl-grid-data" id="big"${pages ? ' data-rl-page-size="50"' : ''}><div role="region" aria-label="Rows" tabindex="0"><table class="rl-table">
<thead><tr><th></th><th data-rl-sort>Client</th><th data-rl-sort>State</th><th data-rl-sort>Amount</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
  // A message sent from a frame arrives after that frame is painted.
  const painted = () => new Promise((done) => {
    requestAnimationFrame(() => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = done;
      port2.postMessage(0);
    });
  });
  await painted();
  await painted();
  const time = async (act) => {
    const from = performance.now();
    act();
    await painted();
    return Math.round(performance.now() - from);
  };
  const median = async (act) => {
    const all = [];
    for (let i = 0; i < 5; i += 1) all.push(await time(() => act(i)));
    return all.sort((a, b) => a - b)[2];
  };
  const start = await time(() => initApps(document.querySelector('main')));
  const heads = document.querySelectorAll('#big thead button');
  const sort = await median((i) => heads[i % 2 ? 0 : 2].click());
  const q = document.getElementById('q');
  const filter = await median((i) => {
    q.value = ['client 1', 'paid', '99', 'late', ''][i];
    q.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return { start, sort, filter };
}

const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const results = [];
for (const rate of [1, 4]) {
  for (const pages of [false, true]) {
    for (const count of [500, 1000, 2000, 5000, 10000]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await page.goto(`http://localhost:${server.address().port}/docs/examples/data-table.html`);
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', { rate });
      results.push({ rate, pages, count, ...await page.evaluate(measure, { count, pages }) });
      await page.close();
    }
  }
}
const version = browser.version();
await browser.close();
server.close();
writeFileSync(new URL('../results/rows.json', import.meta.url), `${JSON.stringify({ browser: `Edge ${version}`, processor: cpus()[0].model.trim(), results }, null, 2)}\n`);
console.table(results);
