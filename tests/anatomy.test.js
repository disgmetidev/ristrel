// The nesting of the larger patterns, shown in llms-full.txt: each block is checked as a page would be.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');
const names = ['code-block', 'columns', 'dialog-form', 'footer', 'header-menu', 'release', 'segmented-tabs', 'shell', 'split-hero', 'validated-form'];

test('every anatomy block is valid and is written into llms-full.txt', () => {
  assert.deepEqual(readdirSync(new URL('docs/anatomy/', root)).sort(), names.map((n) => `${n}.html`));
  const full = text('packages/ristrel/llms-full.txt');
  assert.match(full, /^## Anatomy$/m);
  const vocabulary = loadVocabulary();
  const { version } = JSON.parse(text('packages/ristrel/package.json'));
  for (const name of names) {
    const body = text(`docs/anatomy/${name}.html`).trim();
    assert.ok(full.includes(body), `${name} is not in llms-full.txt`);
    const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@${version}/dist/ristrel-all.min.css"></head><body>\n${body}\n</body></html>`;
    assert.deepEqual(checkHtml(page, vocabulary).problems, [], name);
  }
});

test('llms-full.txt answers what the blind test asked about behavior', () => {
  const full = text('packages/ristrel/llms-full.txt');
  for (const fact of ['gives each message an id', 'does not close when a link in it is followed', 'below 48rem', 'works without init']) assert.ok(full.includes(fact), fact);
});
