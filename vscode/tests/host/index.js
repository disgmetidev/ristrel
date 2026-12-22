// Runs inside a real VS Code extension host: node tests/host/run.js starts it. Results go to a JSON file,
// because the host's console is not connected to the terminal on every platform.
const vscode = require('vscode');
const { writeFileSync } = require('node:fs');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check, what, limit = 15000) {
  const end = Date.now() + limit;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await wait(100);
  }
}

const checks = [
  ['the extension activates', async () => {
    const extension = vscode.extensions.getExtension('disgmetidev.ristrel');
    await extension.activate();
    return extension.isActive;
  }],
  ['the commands are registered', async () => {
    const commands = await vscode.commands.getCommands(true);
    return ['ristrel.openDocs', 'ristrel.openExample', 'ristrel.showVersion', 'ristrel.refresh', 'ristrel.insertIcon', 'ristrel.showIcons'].every((id) => commands.includes(id));
  }],
  ['completion offers rl-button inside a class attribute', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<button class="rl-b"></button>' });
    const position = new vscode.Position(0, 19);
    const list = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', document.uri, position);
    return list.items.some((item) => item.label === 'rl-button' || item.label?.label === 'rl-button');
  }],
  ['completion offers the values of a data attribute', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<button data-rl-emphasis=""></button>' });
    const list = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', document.uri, new vscode.Position(0, 26));
    return ['solid', 'quiet'].every((value) => list.items.some((item) => (item.label?.label ?? item.label) === value));
  }],
  ['completion offers custom properties in a stylesheet', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'css', content: '.a { color: var(--rl-in) }' });
    const list = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', document.uri, new vscode.Position(0, 23));
    return list.items.some((item) => (item.label?.label ?? item.label) === '--rl-ink');
  }],
  ['hover documents a class', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<button class="rl-button"></button>' });
    const hovers = await vscode.commands.executeCommand('vscode.executeHoverProvider', document.uri, new vscode.Position(0, 18));
    return hovers.some((hover) => hover.contents.some((part) => String(part.value ?? part).includes('component class')));
  }],
  ['a misspelled class gets a diagnostic and a quick fix', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<button class="rl-buton"></button>' });
    await vscode.window.showTextDocument(document);
    const found = await until(() => vscode.languages.getDiagnostics(document.uri).filter((d) => d.source === 'ristrel'), 'the diagnostic').then((list) => (list.length ? list : null));
    const actions = await vscode.commands.executeCommand('vscode.executeCodeActionProvider', document.uri, found[0].range);
    return found[0].message.includes('rl-button') && actions.some((action) => action.title === 'Change to rl-button');
  }],
  ['a correct file has no diagnostics', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<button class="rl-button" data-rl-emphasis="solid"></button>' });
    await vscode.window.showTextDocument(document);
    await wait(1200);
    return vscode.languages.getDiagnostics(document.uri).filter((d) => d.source === 'ristrel').length === 0;
  }],
  ['a snippet with the rl: prefix is offered', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<main>\n  rl:form\n</main>' });
    const list = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', document.uri, new vscode.Position(1, 9));
    const labelOf = (entry) => entry.label?.label ?? entry.label;
    const item = list.items.find((entry) => labelOf(entry) === 'rl:form' && typeof entry.insertText === 'object');
    return Boolean(item);
  }],
  ['completion offers icon names after the # of a sprite reference', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<svg><use href="/sprite.svg#tru"/></svg>' });
    const list = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', document.uri, new vscode.Position(0, 31));
    return list.items.some((item) => (item.label?.label ?? item.label) === 'truck');
  }],
  ['hover previews an icon', async () => {
    const document = await vscode.workspace.openTextDocument({ language: 'html', content: '<svg><use href="/sprite.svg#truck"/></svg>' });
    const hovers = await vscode.commands.executeCommand('vscode.executeHoverProvider', document.uri, new vscode.Position(0, 32));
    return hovers.some((hover) => hover.contents.some((part) => String(part.value ?? part).includes('data:image/svg+xml;base64,')));
  }],
  ['the gallery opens as a webview panel', async () => {
    await vscode.commands.executeCommand('ristrel.showIcons');
    return until(() => vscode.window.tabGroups.all.some((group) => group.tabs.some((tab) => tab.label === 'Ristrel icons')), 'the gallery tab');
  }],
];

async function run() {
  const results = [];
  for (const [name, check] of checks) {
    try { results.push({ name, ok: Boolean(await check()) }); } catch (error) { results.push({ name, ok: false, error: String(error) }); }
  }
  if (process.env.RISTREL_HOST_RESULT) writeFileSync(process.env.RISTREL_HOST_RESULT, JSON.stringify(results, null, 2));
  if (results.some((result) => !result.ok)) throw new Error('some checks failed');
}

module.exports = { run };
