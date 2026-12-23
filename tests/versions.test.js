// One version, everywhere. The home page once said 0.4.1 while Installation said 0.5.0; these tests fail when two places that name the version disagree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(text(path));
const { version } = json('packages/ristrel/package.json');
const icons = json('packages/ristrel-icons/package.json').version;

test('the package, the extension, the web workspace, the size record and the extension data name the same version', () => {
  assert.equal(json('vscode/package.json').version, version);
  assert.equal(json('web/package.json').dependencies['@disgmetidev/ristrel'], version);
  assert.equal(json('tests/core-size.json').version, version);
  assert.equal(json('vscode/data/ristrel.json').ristrel, version);
  const lock = json('package-lock.json');
  assert.equal(lock.packages['packages/ristrel'].version, version);
  assert.equal(lock.packages.web.dependencies['@disgmetidev/ristrel'], version);
});

test('every CDN address and every version written in the READMEs, the guides, the snippets and the files for AIs is the current one', () => {
  for (const file of ['README.md', 'packages/ristrel/README.md', 'docs/getting-started.md', 'vscode/README.md', 'vscode/snippets/ristrel.json', 'AGENTS.md', 'packages/ristrel/llms.txt', 'packages/ristrel/llms-full.txt']) {
    const body = text(file);
    const found = new Set([...body.matchAll(/@disgmetidev\/ristrel@(\d+\.\d+\.\d+)/g)].map((m) => m[1]));
    assert.ok(found.size > 0 || file.endsWith('README.md') === false, `${file} names no version`);
    assert.deepEqual([...found].filter((v) => v !== version), [], `${file} names another version`);
  }
  for (const file of ['AGENTS.md', 'packages/ristrel/llms.txt', 'packages/ristrel/llms-full.txt']) {
    const others = [...text(file).matchAll(/\b(\d+\.\d+\.\d+)\b/g)].map((m) => m[1]).filter((v) => v !== version && v !== icons && v !== '0.0.0');
    assert.deepEqual(others, [], `${file} holds another version number`);
  }
});

test('the changelogs start with the current version', () => {
  // A section named Unreleased may come first: it holds what the repository has and the published package does not.
  assert.match(text('packages/ristrel/CHANGELOG.md').replace(/^## Unreleased\n[\s\S]*?\n(?=## )/m, ''), new RegExp(`^# Changelog\\n\\n## ${version.replaceAll('.', '\\.')}\\n`));
  assert.match(text('vscode/CHANGELOG.md'), new RegExp(`^# Changelog\\n\\n## ${version.replaceAll('.', '\\.')}\\n`));
});
