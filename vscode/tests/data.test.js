const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const data = require('../data/ristrel.json');

test('the data file is the output of the generator', async () => {
  const { render } = await import('../scripts/generate-data.mjs');
  assert.equal(readFileSync(path.join(__dirname, '..', 'data', 'ristrel.json'), 'utf8'), render(), 'run npm run data in vscode');
});

test('the data is for the version of the package in this repository', () => {
  assert.equal(data.ristrel, require('../../packages/ristrel/package.json').version);
});

test('every public name of the package is in the data', async () => {
  const { surfaceGroups } = await import('../../scripts/surface.js');
  const groups = surfaceGroups();
  assert.deepEqual(data.classes.map((c) => c.name).sort(), [...groups['Component and layout classes'], ...groups['Utility classes']].sort());
  assert.deepEqual(data.attributes.map((a) => a.name), groups['Data attributes']);
  assert.deepEqual(data.properties.map((p) => p.name).sort(), groups['Custom properties']);
});

test('every component class and data attribute has a sentence from the documentation', () => {
  const missing = [...data.classes.filter((c) => c.kind === 'component'), ...data.attributes].filter((item) => !item.text || !item.page);
  assert.deepEqual(missing.map((item) => item.name), []);
});

test('every utility has a declaration and a page of its category', () => {
  const utilities = data.classes.filter((c) => c.kind === 'utility');
  assert.ok(utilities.length > 100);
  assert.ok(utilities.every((u) => u.declaration && /^docs\/utilities-[a-z-]+\.html$/.test(u.page)));
});

test('every property has a level, an effect and a default', () => {
  assert.ok(data.properties.every((p) => ['primitive', 'semantic', 'component'].includes(p.level) && p.effect && p.value));
});

test('every example in the data is a file of the repository', () => {
  assert.ok(data.examples.every((name) => existsSync(path.join(root, 'docs', 'examples', `${name}.html`))));
});

// The site is built output, so this runs only when it exists.
test('every page the data points at exists in the built site', (t) => {
  const site = path.join(root, 'web', 'dist');
  if (!existsSync(site)) return t.skip('web/dist is not built');
  const pages = new Set([...data.classes, ...data.attributes, ...data.pages].map((item) => item.page).filter(Boolean));
  const missing = [...pages].filter((page) => !existsSync(path.join(site, page)));
  assert.deepEqual(missing, []);
  assert.ok(data.examples.every((name) => existsSync(path.join(site, 'demo', `${name}.html`))));
});
