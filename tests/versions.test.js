// One version, everywhere. The home page once said 0.4.1 while Installation said 0.5.0; these tests fail when two places that name the version disagree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../web/src/build.js';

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

// Every other place that shows the version of the package to a person or a program.
test('the publishing guide, the extension data, the CLI and the files of the site say the version of package.json', () => {
  const guide = text('PUBLISHING.md');
  assert.match(guide, new RegExp(`^# Publishing ${version.replaceAll('.', '\\.')}\\n`), 'PUBLISHING.md');
  assert.ok(guide.includes(`git tag -a v${version} -m "Ristrel ${version}"`), 'the tag of PUBLISHING.md');
  assert.equal(json('vscode/data/ristrel.json').ristrel, version);
  assert.equal(json('packages/ristrel/tokens/vocabulary.json').version ?? version, version);
  assert.match(execFileSync(process.execPath, ['packages/ristrel/cli/ristrel.js', 'check', 'packages/ristrel/examples/menu.html'], { cwd: root, encoding: 'utf8' }), new RegExp(`Ristrel ${version.replaceAll('.', '\\.')}`));
});

test('the header and the footer of every page of the site show the version of package.json', () => {
  const dist = mkdtempSync(join(tmpdir(), 'ristrel-version-'));
  build(dist);
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  const pages = walk(dist).filter((file) => file.endsWith('.html')).map((file) => [file.slice(dist.length + 1), readFileSync(file, 'utf8')]).filter(([, html]) => html.includes('class="rl-header" data-rl-collapse="large"') && html.includes('id="open-search"'));
  assert.ok(pages.length > 50, `${pages.length} pages of the site`);
  for (const [file, html] of pages) {
    assert.equal(html.match(/<span class="rl-chip[^"]*">([^<]+)<\/span>\n<button[^>]*id="theme"/)?.[1], version, `header of ${file}`);
    assert.equal(html.match(/<footer[\s\S]*?ristrel (\d+\.\d+\.\d+)/)?.[1], version, `footer of ${file}`);
  }
  for (const file of ['llms.txt', 'llms-full.txt']) assert.ok(readFileSync(join(dist, file), 'utf8').includes(`ristrel@${version}`), file);
  assert.ok(readFileSync(join(dist, 'changelog.html'), 'utf8').includes(`>${version}</h3>`), 'changelog.html');
  rmSync(dist, { recursive: true, force: true });
});
