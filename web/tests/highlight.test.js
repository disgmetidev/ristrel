// The highlighter cuts code into tokens by language, and every token color is readable on the surfaces it sits on.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { highlight } from '../src/highlight.js';
import { read } from '../lib/sources.js';
import { ratio } from '../../scripts/contrast.js';
import { tokens } from '../../scripts/contrast.js';

const decode = (t) => t.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const kinds = (html) => [...html.matchAll(/<span class="t-(\w)">([^<]*)<\/span>/g)].map((m) => [m[1], decode(m[2])]);

describe('tokens by language', () => {
  test('html: tags, attributes, strings, comments and the doctype', () => {
    const out = kinds(highlight('<!doctype html>\n<!-- note -->\n<input class="rl-input" disabled>', 'html'));
    assert.deepEqual(out, [['k', '<!doctype html>'], ['c', '<!-- note -->'], ['t', 'input'], ['a', 'class'], ['s', '"rl-input"'], ['a', 'disabled']]);
  });
  test('js: keywords, strings, numbers, calls and properties', () => {
    const out = kinds(highlight("import { init } from '@x/y';\nconst n = 3; // count\ninit(document.body);", 'js'));
    const names = Object.fromEntries(out.map(([kind, text]) => [text, kind]));
    assert.equal(names.import, 'k');
    assert.equal(names["'@x/y'"], 's');
    assert.equal(names['3'], 'n');
    assert.equal(names['// count'], 'c');
    assert.equal(names.init, 'f');
    assert.equal(names.body, 'p');
  });
  test('css: at-rules, selectors, properties, custom properties, numbers and functions', () => {
    const out = Object.fromEntries(kinds(highlight('@layer rl.components { .rl-a:hover { gap: var(--rl-space-2); color: #00616b; margin: 0.5rem; } }', 'css')).map(([kind, text]) => [text, kind]));
    assert.equal(out['@layer'], 'k');
    assert.equal(out['.rl-a'], 't');
    assert.equal(out.gap, 'p');
    assert.equal(out['--rl-space-2'], 'v');
    assert.equal(out.var, 'f');
    assert.equal(out['#00616b'], 'n');
    assert.equal(out['0.5rem'], 'n');
    assert.equal(out.hover, undefined, 'a pseudo-class is not a property');
  });
  test('json and shell', () => {
    assert.deepEqual(kinds(highlight('{"a": 1}', 'json')), [['p', '"a"'], ['n', '1']]);
    assert.deepEqual(kinds(highlight('npm install --save-dev x # note', 'sh')), [['k', 'npm'], ['p', '--save-dev'], ['c', '# note']]);
  });
  test('text and unknown languages come out escaped and uncolored', () => {
    assert.equal(highlight('a < b', 'text'), 'a &lt; b');
    assert.equal(highlight('a < b', 'nothing'), 'a &lt; b');
  });
  test('the text is kept: removing the marks gives back the source', () => {
    const source = '<a href="x?a=1&b=2">go</a>';
    assert.equal(highlight(source, 'html').replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&quot;', '"'), source);
  });
});

describe('colors', () => {
  const css = read('web/src/site.css');
  const found = [...css.matchAll(/\.t-(\w)\b[^{]*\{ color: light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g)];
  test('every token color is declared and reaches 4.5:1 on the code surface and on the plane, in both modes', () => {
    assert.ok(found.length >= 8);
    const { color } = tokens();
    const surface = (role, mode) => color[role][mode];
    for (const [, name, light, dark] of found) {
      for (const [mode, value] of [[0, light], [1, dark]]) {
        for (const role of ['raised', 'plane']) {
          assert.ok(ratio(value, surface(role, mode)) >= 4.5, `${name} ${value} on ${role}, ${mode ? 'dark' : 'light'}`);
        }
      }
    }
  });
  test('every class the highlighter writes has a color', () => {
    for (const kind of ['t', 'a', 's', 'k', 'c', 'n', 'f', 'p', 'v']) assert.match(css, new RegExp(`\\.t-${kind}\\b[^{]*\\{[^}]*color`), kind);
  });
});
