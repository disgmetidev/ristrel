const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const { createIndex } = require('../src/data');
const { occurrences } = require('../src/markup');
const { diagnose } = require('../src/diagnose');

const snippets = JSON.parse(readFileSync(path.join(__dirname, '..', 'snippets', 'ristrel.json'), 'utf8'));
const index = createIndex();

// Placeholders become their default, or each of their choices.
function expand(body) {
  const variants = [body];
  const choice = /\$\{\d+\|([^|]*)\|\}/;
  for (let i = 0; i < variants.length; i++) {
    const match = variants[i].match(choice);
    if (!match) continue;
    for (const option of match[1].split(',')) variants.push(variants[i].replace(match[0], option.trim()));
    variants[i] = null;
  }
  return variants.filter((text) => text !== null).map((text) => text.replace(/(?<!\\)\$\{\d+:([^}]*)\}/g, '$1').replace(/(?<!\\)\$\d+/g, '').replace(/\\([\\$}])/g, '$1'));
}

test('every snippet uses only names that Ristrel has', () => {
  for (const [name, snippet] of Object.entries(snippets)) {
    for (const text of expand(snippet.body.join('\n'))) {
      const problems = diagnose(occurrences(text, ['class']), index, null, 'warning');
      assert.deepEqual(problems.map((p) => p.message), [], name);
    }
  }
});

test('the snippets made from the documentation and the recipes are up to date', async () => {
  const { renderSnippets } = await import('../scripts/generate-data.mjs');
  assert.equal(readFileSync(path.join(__dirname, '..', 'snippets', 'ristrel.json'), 'utf8'), renderSnippets(), 'run npm run vscode:data');
});

test('the page of a recipe is whole, with no part of the demonstration and no picture of the repository', () => {
  const pages = Object.values(snippets).filter((s) => s.prefix.startsWith('rl:recipe-'));
  assert.equal(pages.length, 6);
  for (const { prefix, body } of pages) {
    const [text] = expand(body.join('\n'));
    assert.match(text, /^<!doctype html>[\s\S]*<h1[\s\S]*<\/html>$/, prefix);
    assert.doesNotMatch(text, /data-sim|simulation|theme\.js|photos\/|data-rl-sample| style=|<style/i, prefix);
    assert.equal((text.match(/<div\b/g) ?? []).length, (text.match(/<\/div>/g) ?? []).length, prefix);
  }
});

test('every snippet has a unique prefix that starts with rl:', () => {
  const prefixes = Object.values(snippets).map((s) => s.prefix);
  assert.equal(new Set(prefixes).size, prefixes.length);
  // The starter page keeps the name that the documentation gives it: rl-starter.
  assert.ok(prefixes.every((prefix) => prefix.startsWith('rl:') || prefix === 'rl-starter'));
});

// A prefix equal to a class name would list the snippet next to the class inside a class attribute.
test('no snippet prefix equals a class name', () => {
  const classes = new Set(Object.keys(Object.fromEntries(require('../data/ristrel.json').classes.map((c) => [c.name, 1]))));
  for (const { prefix } of Object.values(snippets)) assert.equal(classes.has(prefix), false, prefix);
});

test('there is a snippet for each class that has an example page of its own', () => {
  const covered = new Set(Object.values(snippets).flatMap((s) => [...s.body.join('\n').matchAll(/rl-[a-z-]+/g)].map((m) => m[0])));
  const all = ['header', 'band', 'hero', 'split', 'columns', 'span', 'card', 'plan', 'footer', 'modal', 'side-panel', 'menu', 'tooltip', 'carousel', 'steps', 'button-group', 'spy', 'toggle', 'pagination', 'progress', 'toast', 'empty', 'switch'].map((name) => `rl:${name}`);
  const apps = ['stage', 'marquee', 'case', 'motion', 'scene', 'sequence', 'command', 'combobox', 'datepicker', 'data-table', 'kanban', 'tree', 'split-pane', 'stepper', 'mega', 'cut', 'bento', 'masonry', 'stack-cards', 'hscroll', 'mask', 'toast-queue', 'multiselect', 'apps', 'read-line'].map((name) => `rl:${name}`);
  for (const name of [...all, ...apps, 'rl:page', 'rl:form', 'rl:field', 'rl:button', 'rl:dialog', 'rl:popover', 'rl:tabs', 'rl:accordion', 'rl:notice', 'rl:table', 'rl:trail', 'rl:skip', 'rl:grid', 'rl:sidebar', 'rl:code', 'rl:float']) {
    assert.ok(Object.values(snippets).some((s) => s.prefix === name), name);
  }
  assert.ok(existsSync(path.join(__dirname, '..', 'snippets', 'ristrel.json')));
});

// VS Code does not read a choice with an empty option: it inserts the text of the placeholder as it is written.
test('no choice of a snippet has an empty option', () => {
  for (const [name, snippet] of Object.entries(snippets)) {
    for (const [, options] of snippet.body.join('\n').matchAll(/\$\{\d+\|([^|]*)\|\}/g)) assert.ok(options.split(',').every((option) => option.trim()), `${name}: ${options}`);
  }
});
