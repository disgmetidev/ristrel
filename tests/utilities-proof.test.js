// The store of the blind test that needed nine lines of CSS of its own (a count bubble, a cart line, a price) is rebuilt with the short
// list of utility classes and the badge: no CSS of its own, and `ristrel check` reports nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';

const page = (name) => readFileSync(new URL(`./ai-brief/results/${name}/index.html`, import.meta.url), 'utf8');

test('the flexible store has nine lines of CSS of its own and the rebuilt one has none', () => {
  const vocabulary = loadVocabulary();
  const before = checkHtml(page('a-store-flexible'), vocabulary);
  const after = checkHtml(page('a-store-utilities'), vocabulary);
  assert.equal(before.ownCss.styleLines, 9);
  assert.equal(after.ownCss.styleLines, 0);
  assert.equal(after.ownCss.styleAttributes, 0);
  assert.deepEqual(after.problems.filter((p) => p.level !== 'note').map((p) => `${p.line} ${p.message}`), []);
});
