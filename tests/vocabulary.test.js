// The vocabulary for AIs (llms.txt, llms-full.txt, AGENTS.md) is generated from the build. These tests keep it from drifting:
// everything it lists exists, everything the CSS exposes is listed, and the generated files are the ones in the repository.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { vocabulary, renderShort, renderFull, renderAgents, OUTPUTS, SITE } from '../scripts/llms.js';
import { cdnProblems } from '../scripts/files.js';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');

describe('the vocabulary', () => {
  const v = vocabulary();

  test('every class the CSS has is described, and every class described is in the CSS', () => {
    assert.deepEqual(Object.keys(v.described.classes).sort(), v.classes);
    for (const [name, purpose] of Object.entries(v.described.classes)) assert.ok(purpose.length > 10, `${name} has no purpose`);
  });

  test('every data attribute the CSS or the behavior module reads is described, and every one described exists', () => {
    const exposed = v.attributes.map((a) => a.name).filter((name) => !v.markers.includes(name));
    assert.deepEqual(Object.keys(v.described.attributes).sort(), exposed.sort());
  });

  test('the values listed for an attribute are the values of the CSS', () => {
    const css = ['ristrel-all.min.css'].map((name) => text(`packages/ristrel/dist/${name}`)).join('');
    for (const { name, values } of v.attributes) for (const value of values) assert.ok(css.includes(`[${name}="${value}"]`) || css.includes(`[${name}~="${value}"]`), `${name}="${value}"`);
    assert.ok(v.attributes.find((a) => a.name === 'data-rl-look').values.length >= 8);
    assert.deepEqual(v.attributes.find((a) => a.name === 'data-rl-collapse').values, ['large', 'small']);
  });

  test('llms-full.txt lists every class, every attribute with its values, every custom property and every look', () => {
    const full = renderFull();
    for (const name of v.classes) assert.ok(full.includes(`\`${name}\``), name);
    for (const { name, values } of v.attributes) { assert.ok(full.includes(`\`${name}\``), name); for (const value of values) assert.ok(full.includes(`\`${value}\``), `${name} ${value}`); }
    for (const { name } of v.properties) assert.ok(full.includes(`\`${name}\``), name);
    for (const { slug } of v.looks) assert.ok(full.includes(`\`${slug}\``), slug);
  });

  test('the equivalence table names only classes that exist', () => {
    const full = renderFull();
    const table = full.slice(full.indexOf('## What to use for what'), full.indexOf('## Classes'));
    for (const [, name] of table.matchAll(/`(rl-[a-z-]+)/g)) assert.ok(v.classes.includes(name), name);
  });

  test('every address in the generated files is a file of the packed package at the current version', () => {
    const files = (folder) => JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: new URL(`packages/${folder}/`, root), encoding: 'utf8', shell: true }))[0].files.map((f) => f.path);
    const packed = files('ristrel');
    const known = { '@disgmetidev/ristrel': { version: v.version, paths: packed }, '@disgmetidev/ristrel-icons': { version: JSON.parse(text('packages/ristrel-icons/package.json')).version, paths: files('ristrel-icons') } };
    assert.ok(packed.includes('llms.txt') && packed.includes('llms-full.txt'), 'the package ships the vocabulary files');
    for (const [path, render] of OUTPUTS) assert.deepEqual(cdnProblems(render(), known), [], path);
  });

  test('the generated files are the ones in the repository', () => {
    for (const [path, render] of OUTPUTS) assert.equal(text(path), render(), `${path} is stale: run node scripts/llms.js`);
  });

  test('the short file links the full file, the recipes, the patterns and the installation page, and has no emoji', () => {
    const short = renderShort();
    for (const part of ['llms-full.txt', 'recipes/', 'components/patterns.html', 'docs/installation.html', 'docs/ai.html']) assert.ok(short.includes(`${SITE}${part}`), part);
    for (const [path, render] of OUTPUTS) assert.doesNotMatch(render(), /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u, path);
    assert.ok(renderAgents().includes('ristrel check'));
    assert.ok(existsSync(new URL('AGENTS.md', root)));
  });
});
