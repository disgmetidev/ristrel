const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync, utimesSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { findPackage, createLocator } = require('../src/installed');

function project(version, css) {
  const root = mkdtempSync(path.join(tmpdir(), 'ristrel-pkg-'));
  const dir = path.join(root, 'node_modules', '@disgmetidev', 'ristrel');
  mkdirSync(path.join(dir, 'dist'), { recursive: true });
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version }));
  if (css) writeFileSync(path.join(dir, 'dist', 'ristrel.css'), css);
  return { root, dir };
}

test('finds the package in a parent folder, as Node does', () => {
  const { root, dir } = project('1.2.3');
  try {
    mkdirSync(path.join(root, 'apps', 'site', 'src'), { recursive: true });
    assert.equal(findPackage(path.join(root, 'apps', 'site', 'src')), dir);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('returns null when there is no package', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'ristrel-none-'));
  try {
    assert.equal(createLocator()(root), null);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('reads the version, the classes and the custom properties from the css', () => {
  const { root } = project('1.2.3', '@layer rl.components { .rl-button:hover { color: var(--rl-ink); --rl-button-bg: red; } .rl-table { } }');
  try {
    const found = createLocator()(root);
    assert.equal(found.version, '1.2.3');
    assert.deepEqual([...found.classes].sort(), ['rl-button', 'rl-table']);
    assert.deepEqual([...found.properties].sort(), ['--rl-button-bg', '--rl-ink']);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('reads the classes of the optional files too, so they are not reported as missing from the package', () => {
  const { root, dir } = project('1.2.3', '.rl-button { }');
  try {
    writeFileSync(path.join(dir, 'dist', 'ristrel-primitives.min.css'), '.rl-band{color:var(--rl-band-bg)}');
    const found = createLocator()(root);
    assert.deepEqual([...found.classes].sort(), ['rl-band', 'rl-button']);
    assert.ok(found.properties.has('--rl-band-bg'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('reads the package again when its package.json changes', () => {
  const { root, dir } = project('1.0.0', '.rl-a { }');
  try {
    const locate = createLocator();
    assert.equal(locate(root).version, '1.0.0');
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: '1.1.0' }));
    const later = new Date(Date.now() + 5000);
    utimesSync(path.join(dir, 'package.json'), later, later);
    assert.equal(locate(root).version, '1.1.0');
  } finally { rmSync(root, { recursive: true, force: true }); }
});
