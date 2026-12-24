// The starter page is written once (web/src/starter.html). Every copy equals it, and it is a valid, accessible, no-overflow page.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';
import { page as readmePage } from '../scripts/readme.js';
import { starter, snippetBody, fenced, TARGETS, version } from '../scripts/starter.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const css = readFileSync(new URL('../packages/ristrel/dist/ristrel-all.min.css', import.meta.url), 'utf8');
let browser;
before(async () => { browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {}); });
after(async () => { await browser.close(); });

test('the source has the pieces of a page, the version of the package and no CSS of its own', () => {
  const html = starter();
  assert.match(html, /^<!DOCTYPE html>\n<html lang="en" data-rl-look="[a-z-]+">/);
  assert.match(html, /<meta charset="utf-8">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.ok(html.includes(`@disgmetidev/ristrel@${version()}/dist/ristrel-all.min.css`));
  assert.ok(html.includes(`@disgmetidev/ristrel@${version()}/behavior/index.js`));
  assert.doesNotMatch(html, /\{\{|<style|style="/);
});

test('every copy of the starter equals the source, byte for byte', () => {
  for (const file of TARGETS) assert.ok(read(file).includes(fenced(version())), file);
  for (const file of ['packages/ristrel/llms.txt', 'packages/ristrel/llms-full.txt', 'AGENTS.md']) assert.ok(read(file).includes(fenced(version())), file);
  const snippet = JSON.parse(read('vscode/snippets/ristrel.json'))['Ristrel starter page'];
  assert.equal(snippet.prefix, 'rl-starter');
  assert.deepEqual(snippet.body, snippetBody(version()));
  assert.equal(`${snippet.body.join('\n')}\n`, starter());
});

test('ristrel check finds nothing in the starter and in the page of the README, apart from the note about a version it cannot read', () => {
  for (const html of [starter(version()), readmePage()]) {
    const report = checkHtml(html, loadVocabulary());
    assert.deepEqual(report.problems.filter((p) => p.level !== 'note'), []);
    assert.equal(report.ownCss.styleLines + report.ownCss.styleAttributes, 0);
  }
});

for (const [name, html] of [['starter', () => starter(version())], ['page of the README', () => readmePage()]]) for (const colorScheme of ['light', 'dark']) {
  test(`the ${name} passes axe and does not overflow at 360 and 390, ${colorScheme}`, async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme });
    const page = await context.newPage();
    // The page asks the CDN for the version of the package; the files of this build answer.
    await page.route('https://cdn.jsdelivr.net/**', (route) => route.fulfill({ contentType: 'text/css', body: css }));
    await page.setContent(html(), { waitUntil: 'load' });
    await page.addScriptTag({ path: axePath });
    // A transition that is still running on a cold start would be measured half way: let every one end first.
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const serious = await page.evaluate(async () => (await axe.run(document)).violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id));
    assert.deepEqual(serious, []);
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, `${width}px`);
    }
    await context.close();
  });
}
