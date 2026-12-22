const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');
const manifest = require('../package.json');

const root = path.join(__dirname, '..');

test('the manifest names the publisher and the extension', () => {
  assert.equal(manifest.publisher, 'disgmetidev');
  assert.equal(manifest.name, 'ristrel');
  assert.equal(manifest.displayName, 'Ristrel');
  assert.equal(manifest.license, 'MIT');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
});

test('the extension has no dependencies of any kind', () => {
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) assert.equal(manifest[field], undefined, field);
});

test('every file the manifest points at exists', () => {
  const paths = [manifest.main, manifest.icon, 'snippets/ristrel.json'];
  for (const file of paths) assert.ok(existsSync(path.join(root, file)), file);
  for (const file of ['README.md', 'CHANGELOG.md', 'LICENSE', '.vscodeignore', 'data/ristrel.json']) assert.ok(existsSync(path.join(root, file)), file);
});

test('the icon is a 128 by 128 PNG', () => {
  const png = readFileSync(path.join(root, manifest.icon));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [128, 128]);
});

test('activation events match the languages the setting starts with', () => {
  const languages = manifest.contributes.configuration.properties['ristrel.languages'].default;
  assert.deepEqual(manifest.activationEvents, languages.map((language) => `onLanguage:${language}`));
});

test('every command is declared and titled', () => {
  const declared = manifest.contributes.commands.map((c) => c.command);
  assert.ok(declared.every((id) => id.startsWith('ristrel.')));
  assert.ok(manifest.contributes.commands.every((c) => c.title && c.category === 'Ristrel'));
});

test('the packaged files are the source, the data, the snippets and the documents', () => {
  const ignore = readFileSync(path.join(root, '.vscodeignore'), 'utf8').split('\n');
  for (const folder of ['scripts/**', 'tests/**']) assert.ok(ignore.includes(folder), folder);
  for (const kept of ['src', 'data', 'snippets']) assert.ok(!ignore.some((line) => line.startsWith(kept)), kept);
});

test('the source requires only Node built-ins, vscode and itself', () => {
  const allowed = /^(?:node:|vscode$|\.{1,2}\/)/;
  for (const file of readdirSync(path.join(root, 'src'))) {
    const text = readFileSync(path.join(root, 'src', file), 'utf8');
    for (const [, name] of text.matchAll(/require\('([^']+)'\)/g)) assert.match(name, allowed, `${file}: ${name}`);
  }
});

test('no file of the extension has an emoji', () => {
  const files = ['README.md', 'CHANGELOG.md', 'package.json', ...readdirSync(path.join(root, 'src')).map((f) => `src/${f}`), 'snippets/ristrel.json'];
  for (const file of files) assert.doesNotMatch(readFileSync(path.join(root, file), 'utf8'), /\p{Extended_Pictographic}/u, file);
});

test('snippets are not contributed in the manifest, so no language can be unknown', () => {
  assert.equal(manifest.contributes.snippets, undefined);
});
