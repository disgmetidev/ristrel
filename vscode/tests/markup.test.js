const test = require('node:test');
const assert = require('node:assert/strict');
const { classContext, completionContext, occurrences, symbolAt, insideTag } = require('../src/markup');

const ATTRIBUTES = ['class', 'className', ':class'];
const at = (text) => {
  const offset = text.indexOf('|');
  return [text.replace('|', ''), offset];
};
const context = (text, options = {}) => {
  const [source, offset] = at(text);
  return completionContext(source, offset, { attributes: ATTRIBUTES, cssLike: false, ...options });
};

test('completes a class in a plain class attribute', () => {
  assert.deepEqual(context('<div class="rl-stack rl-b|">'), { kind: 'class', prefix: 'rl-b', start: 21 });
});

test('completes an empty class attribute and after a space', () => {
  assert.equal(context('<div class="|">').prefix, '');
  assert.equal(context('<div class="rl-row |">').prefix, '');
});

test('completes in a single quoted attribute and across lines', () => {
  assert.equal(context("<div class='rl-|'>").prefix, 'rl-');
  assert.equal(context('<div class="rl-row\n   rl-g|">').prefix, 'rl-g');
});

test('completes in the quoted strings of a JSX or Vue expression only', () => {
  assert.equal(context('<div className={"rl-b|"}>').prefix, 'rl-b');
  assert.equal(context("<div :class=\"['rl-row', 'rl-b|']\">").prefix, 'rl-b');
  assert.equal(context('<div className={cond ? rl-b|}>'), null);
  assert.equal(context("<div :class=\"['rl-row', |]\">"), null);
});

test('does not complete after the attribute is closed or in other attributes', () => {
  assert.equal(context('<div class="rl-row"> rl-b|'), null);
  assert.equal(context('<div id="rl-b|">'), null);
  assert.equal(context('<div classes="rl-b|">'), null);
});

test('classContext honors the attribute list', () => {
  const [text, offset] = at('<div x-cls="rl-b|">');
  assert.equal(classContext(text, offset, ['class']), null);
  assert.equal(classContext(text, offset, ['x-cls']).prefix, 'rl-b');
});

test('completes data attribute names inside a tag only', () => {
  assert.deepEqual(context('<button class="rl-button" data-rl-|>'), { kind: 'attribute', prefix: 'data-rl-', start: '<button class="rl-button" '.length });
  assert.equal(context('<p>data-rl-|</p>'), null);
  assert.equal(context('<p title="a" >data-|'), null);
});

test('completes data attribute values', () => {
  assert.deepEqual(context('<button data-rl-emphasis="so|">'), { kind: 'value', attribute: 'data-rl-emphasis', prefix: 'so', start: '<button data-rl-emphasis="'.length });
  assert.equal(context('<button data-rl-emphasis="|">').prefix, '');
});

test('completes custom properties in css and in var()', () => {
  assert.equal(context('.a { color: var(--rl-in|) }').kind, 'property');
  assert.equal(context('.a { --rl-b|: 1px }').prefix, '--rl-b');
  assert.equal(context('.a { color: var(--|) }', { cssLike: true }).prefix, '--');
  assert.equal(context('.a { margin: 0 -|', { cssLike: true }), null);
  assert.equal(context('text -- |'), null);
  assert.equal(context('.a { --brand|: 1 }'), null);
});

test('completes classes after a dot in stylesheets only', () => {
  assert.equal(context('.rl-b|', { cssLike: true }).prefix, 'rl-b');
  assert.equal(context('.rl-b|'), null);
});

test('insideTag ignores closed tags and quoted >', () => {
  assert.equal(insideTag('<a title="x > y" ', 17), true);
  assert.equal(insideTag('<a></a> ', 8), false);
});

test('finds rl- classes in closed attributes and skips template holes', () => {
  const text = '<div class="rl-row rl-gaap-2 {{ x }} rl-text-${size} other"></div><p class="rl-b">';
  const found = occurrences(text, ATTRIBUTES).filter((o) => o.kind === 'class').map((o) => o.name);
  assert.deepEqual(found, ['rl-row', 'rl-gaap-2', 'rl-b']);
});

test('reports positions that cut out the name', () => {
  const text = '<div class="a rl-zzz">';
  const [item] = occurrences(text, ATTRIBUTES);
  assert.equal(text.slice(item.start, item.end), 'rl-zzz');
});

test('skips an attribute that never closes', () => {
  assert.deepEqual(occurrences('<div class="rl-row', ATTRIBUTES), []);
});

test('reads classes from strings inside expressions', () => {
  const found = occurrences("<div :class=\"['rl-row', cond && 'rl-grid']\" className={'rl-page'}>", ATTRIBUTES).map((o) => o.name);
  assert.deepEqual(found, ['rl-row', 'rl-grid', 'rl-page']);
});

test('finds data attributes, their values and custom properties', () => {
  const text = '<b data-rl-tone="alert" data-rl-tabs data-rl-size="{{ s }}"> .a { color: var(--rl-ink); width: var(--rl-gap-${n}); --rl-button-* }';
  const found = occurrences(text, ATTRIBUTES).map((o) => `${o.kind}:${o.name}`);
  assert.deepEqual(found, ['attribute:data-rl-tone', 'value:alert', 'attribute:data-rl-tabs', 'attribute:data-rl-size', 'property:--rl-ink']);
});

test('symbolAt reads a name under the cursor', () => {
  const line = '<button class="rl-button" data-rl-tone="alert" style="gap: var(--rl-space-2)">';
  assert.equal(symbolAt(line, 18).symbol, 'rl-button');
  assert.equal(symbolAt(line, 30).symbol, 'data-rl-tone');
  assert.equal(symbolAt(line, 70).symbol, '--rl-space-2');
  assert.equal(symbolAt(line, 1), null);
  assert.equal(symbolAt('rl-', 1), null);
});

test('completion in a list by size replaces the part at the cursor and not the whole value', () => {
  const text = '<div data-rl-cols="1 sm:';
  assert.deepEqual(completionContext(text, text.length, { attributes: ['class'], cssLike: false }), { kind: 'value', attribute: 'data-rl-cols', prefix: 'sm:', start: text.length - 3 });
});
