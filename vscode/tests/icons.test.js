const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { load, document, Position } = require('./fake-vscode');
const { createIndex } = require('../src/data');
const { createIconIndex, iconContext, iconAt, iconText, resolveMode, iconMarkdown } = require('../src/icons');
const { occurrences } = require('../src/markup');
const { diagnose } = require('../src/diagnose');
const { galleryHtml } = require('../src/gallery-html');
const manifest = require('../package.json');

const data = require('../data/icons.json');
const icons = createIconIndex();
const at = (text) => ({ text: text.replace('|', ''), offset: text.indexOf('|') });

test('the icon data is the output of the generator and matches the built package', async () => {
  const { renderIcons } = await import('../scripts/generate-data.mjs');
  assert.equal(readFileSync(path.join(__dirname, '..', 'data', 'icons.json'), 'utf8'), renderIcons(), 'run npm run vscode:data');
  assert.equal(data.version, require('../../packages/ristrel-icons/package.json').version);
});

test('the index finds an icon by name, alias and export', () => {
  assert.equal(icons.find('cart').name, 'cart');
  assert.equal(icons.find('trolley').name, 'cart');
  assert.equal(icons.byExport.get('arrowRightIcon').name, 'arrow-right');
  assert.equal(icons.count, data.icons.length);
  assert.equal(icons.icons.length, data.icons.length + data.icons.filter((i) => i.solid).length, 'a solid variant is an entry of its own');
  assert.equal(icons.find('star-solid').solid, data.icons.find((i) => i.name === 'star').solid);
  assert.equal(icons.find('visible').name, 'eye', 'a name of 0.2.0 still leads to its icon');
  assert.equal(icons.byExport.get('starFilledIcon').name, 'star-solid');
});

test('a sprite reference is a context only in a use element or after .svg#', () => {
  const ask = (source) => { const { text, offset } = at(source); return iconContext(text, offset); };
  assert.deepEqual(ask('<svg><use href="/sprite.svg#ca|"/></svg>'), { kind: 'sprite', prefix: 'ca', start: '<svg><use href="/sprite.svg#'.length });
  assert.equal(ask('<svg><use href="#ca|"/></svg>').kind, 'sprite');
  assert.equal(ask('<a href="#ca|">top</a>'), null);
  assert.equal(ask('<a href="/page#ca|">top</a>'), null);
});

test('an import from the icon package is a context, an import from anything else is not', () => {
  const ask = (source) => { const { text, offset } = at(source); return iconContext(text, offset); };
  assert.equal(ask("import { car| } from '@disgmetidev/ristrel-icons';").kind, 'export');
  assert.equal(ask("import {\n  cartIcon,\n  tru|\n} from '@disgmetidev/ristrel-icons';").kind, 'export');
  assert.equal(ask("import { car| } from 'lodash';"), null);
  assert.equal(ask("const a = { car| };"), null);
});

test('iconAt reads the name in a sprite reference and an exported identifier', () => {
  const line = '<use href="/sprite.svg#truck"/> svg(cartIcon)';
  assert.equal(iconAt(line, line.indexOf('truck') + 2, icons).icon.name, 'truck');
  assert.equal(iconAt(line, line.indexOf('cartIcon') + 3, icons).icon.name, 'cart');
  assert.equal(iconAt(line, 2, icons), null);
  assert.equal(iconAt('<a href="#truck">', 12, icons), null);
});

test('the text inserted has four forms and honors the language for auto', () => {
  const cart = icons.find('cart');
  assert.match(iconText(cart, 'sprite', '/img/sprite.svg'), /^<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="\/img\/sprite\.svg#cart"\/><\/svg>$/);
  assert.equal(iconText(cart, 'module'), 'svg(cartIcon)');
  assert.match(iconText(cart, 'inline'), /^<svg xmlns=.* stroke="currentColor" .*<path d="M3 4/);
  assert.match(iconText(cart, 'class'), /^<svg class="rl-icon" viewBox="0 0 24 24" .*<path d="M3 4/);
  const star = icons.find('star-solid');
  assert.equal(iconText(star, 'module'), 'svg(starSolidIcon)');
  assert.match(iconText(star, 'sprite'), /#star-solid"/);
  for (const mode of ['inline', 'class']) assert.match(iconText(star, mode), /<path fill="currentColor" stroke="none" d="/);
  assert.equal(resolveMode('auto', 'typescript'), 'module');
  assert.equal(resolveMode('auto', 'html'), 'sprite');
  assert.equal(resolveMode('inline', 'typescript'), 'inline');
});

test('the preview is an image the hover and the list can show', () => {
  const text = iconMarkdown(icons, icons.find('cart'), 'https://example.test/');
  assert.match(text, /^!\[cart\]\(data:image\/svg\+xml;base64,/);
  assert.match(text, /\[Icons\]\(https:\/\/example\.test\/icons\/#cart\)/);
});

test('the core index knows the icon class, its sizes and its properties, so they are not reported', () => {
  const index = createIndex();
  const html = '<svg class="rl-icon" data-rl-size="20" style="--rl-icon-stroke: 1.5"></svg><b data-rl-size="small" class="rl-button"></b>';
  assert.deepEqual(diagnose(occurrences(html, ['class']), index, null, 'warning').map((p) => p.message), []);
  const wrong = diagnose(occurrences('<svg data-rl-size="21"></svg>', ['class']), index, null, 'warning');
  assert.equal(wrong.length, 1);
  assert.match(wrong[0].message, /20/);
});

test('the icon class is not reported as missing from an installed core package', () => {
  const installed = { version: createIndex().version, classes: new Set(['rl-button']), properties: new Set(), };
  const found = occurrences('<svg class="rl-icon"></svg>', ['class']);
  assert.deepEqual(diagnose(found, createIndex(), installed, 'warning'), []);
});

test('completion offers icon names with a preview and finds them by alias', () => {
  const env = load();
  try {
    env.extension.activate({ subscriptions: [] });
    const provider = env.registered.completion[0].provider;
    const { text, offset } = at('<svg><use href="/sprite.svg#tro|"/></svg>');
    const doc = document(text);
    const items = provider.provideCompletionItems(doc, doc.positionAt(offset));
    assert.equal(items.length, icons.icons.length);
    const cart = items.find((i) => i.label === 'cart');
    assert.match(cart.documentation.value, /data:image\/svg\+xml;base64,/);
    assert.ok(cart.filterText.includes('trolley'));
    assert.equal(cart.range.start.character, '<svg><use href="/sprite.svg#'.length);
    assert.ok(env.registered.completion[0].triggers.includes('#'));
    const imported = at("import { | } from '@disgmetidev/ristrel-icons';");
    const doc2 = document(imported.text, { languageId: 'typescript' });
    assert.ok(provider.provideCompletionItems(doc2, doc2.positionAt(imported.offset)).some((i) => i.label === 'cartIcon'));
    const none = at('<a href="#x|">');
    assert.equal(provider.provideCompletionItems(document(none.text), new Position(0, none.offset)), undefined);
  } finally { env.restore(); }
});

test('hover shows the icon under the cursor', () => {
  const env = load();
  try {
    env.extension.activate({ subscriptions: [] });
    const doc = document('<use href="/sprite.svg#truck"/>');
    const hover = env.registered.hover[0].provider.provideHover(doc, new Position(0, 25));
    assert.match(hover.contents.value, /\*\*`truck`\*\* icon, Shipping/);
    assert.equal(env.registered.hover[0].provider.provideHover(doc, new Position(0, 2)), undefined);
  } finally { env.restore(); }
});

test('Insert icon writes the form the setting asks for into the active editor', async () => {
  for (const [setting, languageId, expected] of [['auto', 'html', /^<svg class="rl-icon"/], ['auto', 'typescript', /^svg\(cartIcon\)$/], ['inline', 'html', /^<svg xmlns=/]]) {
    const env = load({ 'icons.insertAs': setting });
    try {
      env.extension.activate({ subscriptions: [] });
      let written;
      env.api.window.activeTextEditor = { document: { languageId }, selection: {}, edit: async (fn) => { fn({ replace: (selection, text) => { written = text; } }); return true; } };
      env.api.window.showQuickPick = async (items, options) => { env.api.picked = { items, options }; return items.find((i) => i.label === 'cart'); };
      await env.registered.commands.get('ristrel.insertIcon')();
      assert.match(written, expected, `${setting} ${languageId}`);
      assert.equal(env.api.picked.items.length, icons.icons.length);
      assert.match(env.api.picked.items[0].iconPath.value, /^data:image\/svg\+xml;base64,/);
      assert.equal(env.api.picked.options.matchOnDetail, true);
    } finally { env.restore(); }
  }
});

test('Insert icon asks for the form, with the one of the language first, and does nothing when it is dismissed', async () => {
  for (const [languageId, first, answer, expected] of [['html', 'sprite', 'class', /^<svg class="rl-icon" viewBox/], ['typescript', 'module', 'module', /^svg\(cartIcon\)$/], ['html', 'sprite', undefined, undefined]]) {
    const env = load({ 'icons.insertAs': 'ask' });
    try {
      env.extension.activate({ subscriptions: [] });
      let written, asked;
      env.api.window.activeTextEditor = { document: { languageId }, selection: {}, edit: async (fn) => { fn({ replace: (selection, text) => { written = text; } }); return true; } };
      env.api.window.showQuickPick = async (items) => { if (items[0].icon) return items.find((i) => i.label === 'cart'); asked = items; return items.find((i) => i.mode === answer); };
      await env.registered.commands.get('ristrel.insertIcon')();
      assert.equal(asked[0].mode, first);
      if (expected) assert.match(written, expected); else assert.equal(written, undefined);
    } finally { env.restore(); }
  }
});

test('Insert icon with no editor says so', async () => {
  const env = load();
  try {
    env.extension.activate({ subscriptions: [] });
    env.api.window.showQuickPick = async (items) => items[0];
    await env.registered.commands.get('ristrel.insertIcon')();
    assert.match(env.api.messages.at(-1), /Open a file/);
  } finally { env.restore(); }
});

test('the gallery keeps its buttons and focus visible in high contrast themes', () => {
  const html = galleryHtml(icons, 'abc');
  assert.match(html, /button\.act \{[^}]*border: 1px solid var\(--vscode-button-border, var\(--vscode-contrastBorder/);
  assert.match(html, /:focus-visible \{[^}]*outline: [^;]*var\(--vscode-focusBorder\)/);
  assert.match(html, /li button \{[^}]*border: 1px solid var\(--vscode-panel-border, var\(--vscode-contrastBorder/);
});

test('the gallery page is offline and its messages are checked', async () => {
  const html = galleryHtml(icons, 'abc');
  assert.match(html, /default-src 'none'; style-src 'nonce-abc'; script-src 'nonce-abc'/);
  assert.ok(!/https?:/.test(html), 'no address of any kind');
  assert.equal((html.match(/<li><button/g) ?? []).length, icons.icons.length);
  const env = load();
  try {
    env.extension.activate({ subscriptions: [] });
    await env.registered.commands.get('ristrel.showIcons')();
    const panel = env.api.panels[0];
    assert.deepEqual(panel.options.localResourceRoots, []);
    await panel.send({ what: 'name', name: 'cart' });
    await panel.send({ what: 'copy', name: 'cart', form: 'sprite' });
    await panel.send({ what: 'name', name: 'not-an-icon' });
    await panel.send(undefined);
    assert.deepEqual(env.api.copied.slice(0, 1), ['cart']);
    assert.match(env.api.copied[1], /#cart"\/><\/svg>$/);
    assert.equal(env.api.copied.length, 2);
  } finally { env.restore(); }
});

test('Open documentation on an icon goes to its place on the Icons page', async () => {
  const env = load();
  try {
    env.extension.activate({ subscriptions: [] });
    env.api.window.activeTextEditor = { document: { lineAt: () => ({ text: '<use href="/sprite.svg#truck"/>' }) }, selection: { active: { line: 0, character: 25 } } };
    await env.registered.commands.get('ristrel.openDocs')();
    assert.deepEqual(env.api.opened, ['https://disgmetidev.github.io/ristrel/icons/#truck']);
  } finally { env.restore(); }
});

test('the manifest declares the icon commands and settings', () => {
  const ids = manifest.contributes.commands.map((c) => c.command);
  assert.ok(ids.includes('ristrel.insertIcon') && ids.includes('ristrel.showIcons'));
  const props = manifest.contributes.configuration.properties;
  assert.deepEqual(props['ristrel.icons.insertAs'].enum, ['ask', 'auto', 'sprite', 'class', 'inline', 'module']);
  assert.equal(props['ristrel.icons.spritePath'].default, '/sprite.svg');
});
