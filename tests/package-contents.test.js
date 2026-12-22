// What does not ship: the recipes, the photographs, ASSETS.md and the internal documents are not in the npm package,
// and the internal table for authors is named in no public file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');

test('the packed package holds no recipe, photograph, ASSETS.md or internal document', () => {
  const out = execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['pack', '--dry-run', '--json', '-w', 'packages/ristrel', '--ignore-scripts'], { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
  const [pack] = JSON.parse(out.slice(out.indexOf('[')));
  const paths = pack.files.map((f) => f.path);
  assert.ok(paths.includes('dist/ristrel-all.min.css') && paths.includes('llms.txt'), 'the pack is the package');
  for (const path of paths) assert.doesNotMatch(path, /recipes|photos|ASSETS|internal|FROM-BOOTSTRAP|\.(webp|jpe?g|png|avif|mp4|webm)$/i, path);
});

test('the table from Bootstrap is in no public file', () => {
  for (const file of ['AGENTS.md', 'README.md', 'packages/ristrel/README.md', 'packages/ristrel/llms.txt', 'packages/ristrel/llms-full.txt', 'vscode/README.md', 'docs/getting-started.md']) assert.doesNotMatch(text(file), /FROM-BOOTSTRAP|bootstrap/i, file);
  for (const folder of ['docs/site/', 'docs/components/']) for (const file of readdirSync(new URL(folder, root))) assert.doesNotMatch(text(folder + file), /FROM-BOOTSTRAP/i, folder + file);
  assert.doesNotMatch(text('web/src/pages.js') + text('web/src/build.js'), /FROM-BOOTSTRAP/);
});
