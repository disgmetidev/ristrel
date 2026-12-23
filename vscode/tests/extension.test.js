const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { load, document, Position } = require('./fake-vscode');
const manifest = require('../package.json');

const context = () => ({ subscriptions: [] });
const at = (text) => ({ text: text.replace('|', ''), offset: text.indexOf('|') });

function setup(settings) {
  const env = load(settings);
  env.extension.activate(context());
  return env;
}

test('activation registers every provider on the languages of the setting', () => {
  const env = setup();
  try {
    assert.equal(env.registered.completion.length, 1);
    assert.equal(env.registered.hover.length, 1);
    assert.equal(env.registered.actions.length, 1);
    assert.deepEqual(env.registered.completion[0].selector.map((s) => s.language), manifest.contributes.configuration.properties['ristrel.languages'].default);
    assert.deepEqual([...env.registered.commands.keys()].sort(), manifest.contributes.commands.map((c) => c.command).sort());
  } finally { env.restore(); }
});

test('completion offers classes inside a class attribute', () => {
  const env = setup();
  try {
    const { text, offset } = at('<button class="rl-b|">');
    const doc = document(text);
    const items = env.registered.completion[0].provider.provideCompletionItems(doc, doc.positionAt(offset));
    const names = items.map((item) => item.label);
    assert.ok(names.includes('rl-button') && names.includes('rl-gap-2'));
    assert.equal(items.find((item) => item.label === 'rl-button').range.start.character, '<button class="'.length);
    assert.equal(items.find((item) => item.label === 'rl-button').documentation.value.includes('component class'), true);
  } finally { env.restore(); }
});

test('completion offers attribute values and custom properties, and nothing elsewhere', () => {
  const env = setup();
  try {
    const provider = env.registered.completion[0].provider;
    const ask = (source, options) => { const { text, offset } = at(source); const doc = document(text, options); return provider.provideCompletionItems(doc, doc.positionAt(offset)); };
    assert.deepEqual(ask('<b data-rl-tone="|">').map((i) => i.label), ['accent', 'alert', 'ok', 'warn']);
    assert.ok(ask('.a { gap: var(--rl-sp|) }', { languageId: 'css' }).some((i) => i.label === '--rl-space-2'));
    assert.ok(ask('<b data-rl-|>').find((i) => i.label === 'data-rl-emphasis').insertText.value.includes('quiet,solid'));
    assert.equal(ask('<p>plain text|</p>'), undefined);
  } finally { env.restore(); }
});

test('hover documents a class, an attribute and a property', () => {
  const env = setup();
  try {
    const { provider } = env.registered.hover[0];
    const doc = document('<button class="rl-button" data-rl-tone="alert" style="gap: var(--rl-space-2)">');
    const hover = (column) => provider.provideHover(doc, new Position(0, column));
    assert.match(hover(18).contents.value, /component class/);
    assert.match(hover(30).contents.value, /data attribute/);
    assert.match(hover(75).contents.value, /Default: `0\.5rem`/);
    assert.equal(hover(2), undefined);
    assert.ok(hover(18).range.end.character > hover(18).range.start.character);
  } finally { env.restore(); }
});

test('hover tells where a generated utility comes from', () => {
  const env = setup();
  try {
    const doc = document('<p class="rl-text-xl rl-gap-2">');
    const { provider } = env.registered.hover[0];
    assert.match(provider.provideHover(doc, new Position(0, 13)).contents.value, /npx ristrel utilities/);
    assert.doesNotMatch(provider.provideHover(doc, new Position(0, 24)).contents.value, /npx ristrel utilities/);
  } finally { env.restore(); }
});

test('opening a document reports unknown names and offers the closest one', async () => {
  const env = setup();
  try {
    const doc = document('<button class="rl-buton" data-rl-tone="loud">');
    env.api.workspace.textDocuments.push(doc);
    await env.registered.commands.get('ristrel.refresh')();
    const [collection] = env.registered.collections;
    const list = collection.store.get(doc.uri.toString());
    assert.deepEqual(list.map((d) => d.code), ['unknown-class', 'unknown-value']);
    assert.ok(list.every((d) => d.source === 'ristrel' && d.severity === 1));
    const actions = env.registered.actions[0].provider.provideCodeActions(doc, list[0].range, { diagnostics: list });
    assert.deepEqual(actions.map((a) => a.title), ['Change to rl-button']);
    assert.equal(actions[0].edit.edits[0].text, 'rl-button');
  } finally { env.restore(); }
});

test('the diagnostics setting off clears the problems', async () => {
  const env = setup({ diagnostics: 'off' });
  try {
    const doc = document('<div class="rl-nope">');
    env.api.workspace.textDocuments.push(doc);
    await env.registered.commands.get('ristrel.refresh')();
    assert.equal(env.registered.collections[0].store.size, 0);
  } finally { env.restore(); }
});

test('the project package sets the severity and the version message', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'ristrel-ext-'));
  try {
    const dir = path.join(root, 'node_modules', '@disgmetidev', 'ristrel');
    mkdirSync(path.join(dir, 'dist'), { recursive: true });
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: '@disgmetidev/ristrel', version: '0.0.1' }));
    writeFileSync(path.join(dir, 'dist', 'ristrel.css'), '.rl-button { color: var(--rl-ink); } .rl-old { gap: 0; }');
    const env = setup();
    try {
      const doc = document('<div class="rl-old rl-nope rl-float">', { fsPath: path.join(root, 'src', 'page.html') });
      env.api.workspace.textDocuments.push(doc);
      await env.registered.commands.get('ristrel.refresh')();
      const list = env.registered.collections[0].store.get(doc.uri.toString());
      assert.deepEqual(list.map((d) => [d.code, d.severity]), [['unknown-class', 2], ['not-installed', 1]]);
      assert.match(list[0].message, /this project has 0\.0\.1/);
      env.api.window.activeTextEditor = { document: doc, selection: { active: new Position(0, 0) } };
      await env.registered.commands.get('ristrel.showVersion')();
      assert.match(env.api.messages.at(-1), /Installed: 0\.0\.1/);
    } finally { env.restore(); }
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('open documentation goes to the page of the name under the cursor', async () => {
  const env = setup();
  try {
    const doc = document('<button class="rl-button">');
    env.api.window.activeTextEditor = { document: doc, selection: { active: new Position(0, 18) } };
    await env.registered.commands.get('ristrel.openDocs')();
    assert.deepEqual(env.api.opened, ['https://disgmetidev.github.io/ristrel/components/button.html']);
    env.api.window.activeTextEditor = { document: doc, selection: { active: new Position(0, 2) } };
    await env.registered.commands.get('ristrel.openExample')();
    assert.match(env.api.opened.at(-1), /\/demo\/accordion\.html$/);
  } finally { env.restore(); }
});

test('snippets come from the completion provider, ahead of other suggestions', () => {
  const env = setup();
  try {
    const provider = env.registered.completion[0].provider;
    const ask = (source, languageId) => { const { text, offset } = at(source); const doc = document(text, { languageId }); return provider.provideCompletionItems(doc, doc.positionAt(offset)); };
    const items = ask('<template>\n  rl:fo|\n</template>', 'vue');
    assert.ok(items.some((item) => item.label === 'rl:form' && item.insertText.value.includes('class="rl-form"')));
    const html = ask('rl:fo|', 'html');
    assert.ok(html.every((item) => item.preselect && item.sortText.startsWith('0')));
    assert.equal(ask('<p>plain|</p>', 'vue'), undefined);
  } finally { env.restore(); }
});

test('a partial name under the cursor is not reported while it is being typed', async () => {
  const env = setup();
  try {
    const doc = document('<div class="rl-bu rl-buton rl-zzz">');
    env.api.workspace.textDocuments.push(doc);
    env.api.window.visibleTextEditors.push({ document: doc, selections: [{ active: new Position(0, '<div class="rl-bu'.length) }] });
    await env.registered.commands.get('ristrel.refresh')();
    const list = env.registered.collections[0].store.get(doc.uri.toString());
    assert.deepEqual(list.map((d) => doc.getText().slice(doc.offsetAt(d.range.start), doc.offsetAt(d.range.end))), ['rl-buton', 'rl-zzz']);
    env.api.window.visibleTextEditors[0].selections = [{ active: new Position(0, 0) }];
    await env.registered.commands.get('ristrel.refresh')();
    assert.equal(env.registered.collections[0].store.get(doc.uri.toString()).length, 3);
  } finally { env.restore(); }
});
