import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markdown } from '../lib/markdown.js';

test('a quoted paragraph becomes a notice', () => {
  const { html } = markdown('Before.\n> Tabs need the `behavior`\n> module.\n\nAfter.');
  assert.equal(html, '<p>Before.</p>\n<p class="rl-notice">Tabs need the <code>behavior</code> module.</p>\n<p>After.</p>');
});
