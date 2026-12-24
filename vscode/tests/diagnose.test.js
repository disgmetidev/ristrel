const test = require('node:test');
const assert = require('node:assert/strict');
const { createIndex } = require('../src/data');
const { occurrences } = require('../src/markup');
const { diagnose } = require('../src/diagnose');
const { nearest, distance } = require('../src/suggest');

const index = createIndex();
const ATTRIBUTES = ['class'];
const run = (text, installed = null, severity = 'warning') => diagnose(occurrences(text, ATTRIBUTES), index, installed, severity);
const installed = (version, classes = [], properties = []) => ({ version, classes: new Set(classes), properties: new Set(properties) });

test('accepts every class the package has', () => {
  const all = [...index.classes.keys()].join(' ');
  assert.deepEqual(run(`<div class="${all}">`), []);
});

test('reports a misspelled class with the closest name', () => {
  const [problem] = run('<div class="rl-buton">');
  assert.equal(problem.code, 'unknown-class');
  assert.equal(problem.suggestion, 'rl-button');
  assert.match(problem.message, /Did you mean "rl-button"\?/);
  assert.equal(problem.severity, 'warning');
});

test('reports a utility step that does not exist', () => {
  const [problem] = run('<div class="rl-gap-5">');
  assert.match(problem.suggestion, /^rl-gap-\d$/);
});

test('gives no suggestion when nothing is close', () => {
  const [problem] = run('<div class="rl-completely-different-name">');
  assert.equal(problem.suggestion, undefined);
});

test('reports unknown data attributes and values', () => {
  const problems = run('<b data-rl-tone="loud" data-rl-emphasis="bold" data-rl-colour="x" data-rl-tabs data-rl-columns="3">');
  assert.deepEqual(problems.map((p) => p.code), ['unknown-value', 'unknown-value', 'unknown-attribute']);
  assert.match(problems[1].message, /Use quiet, solid/);
  assert.equal(problems[1].suggestion, 'solid');
});

test('reports unknown custom properties and accepts known ones', () => {
  const problems = run('.a { color: var(--rl-ink); gap: var(--rl-spce-2); --rl-button-radius: 0 }');
  assert.deepEqual(problems.map((p) => p.suggestion), ['--rl-space-2']);
});

test('is silent when diagnostics are off', () => {
  assert.deepEqual(run('<div class="rl-nope">', null, 'off'), []);
});

test('a different installed version lowers the severity and says why', () => {
  const [problem] = run('<div class="rl-nope">', installed('9.9.9'));
  assert.equal(problem.severity, 'information');
  assert.match(problem.message, /this project has 9\.9\.9/);
});

test('a class that only the installed package has is accepted', () => {
  assert.deepEqual(run('<div class="rl-future">', installed('9.9.9', ['rl-future'])), []);
});

test('a component the installed package lacks asks for an update', () => {
  const [problem] = run('<div class="rl-float">', installed('0.1.0', ['rl-button']));
  assert.equal(problem.code, 'not-installed');
  assert.match(problem.message, /Update the package/);
});

test('suggestions need a likely typo', () => {
  assert.equal(nearest('rl-bu', ['rl-button']), undefined);
  assert.equal(nearest('rl-buttn', ['rl-button', 'rl-table']), 'rl-button');
  assert.equal(distance('kitten', 'sitting'), 3);
});

test('a name that begins a known name is marked partial', () => {
  assert.equal(run('<div class="rl-bu">')[0].partial, true);
  assert.equal(run('<div class="rl-buton">')[0].partial, false);
});

test('a value that is a list by size is read one part at a time', () => {
  assert.deepEqual(run('<div data-rl-cols="1 sm:2 lg:4"><p data-rl-span="12 md:8" data-rl-order="lg:first">'), []);
  const [problem, ...others] = run('<div data-rl-cols="1 sm:9">');
  assert.equal(others.length, 0);
  assert.match(problem.message, /"sm:9" is not a value of data-rl-cols/);
  assert.equal(problem.end - problem.start, 4, 'only the part that is wrong is marked');
});
