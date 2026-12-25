// Runs inside the VS Code extension host. Drives the editor through the scenes of the demo and asks
// capture.ps1 for a picture at each step. Pictures go to the folder named by RISTREL_DEMO_FRAMES.
const vscode = require('vscode');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const frames = process.env.RISTREL_DEMO_FRAMES;
const script = process.env.RISTREL_DEMO_SCRIPT;
const TITLE = 'ristrel-demo';
const focusEditor = () => run('workbench.action.focusActiveEditorGroup');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const run = (command, ...args) => vscode.commands.executeCommand(command, ...args);

let sized = false;
async function shot(name, settle = 700) {
  await wait(settle);
  const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Title', TITLE, '-Out', path.join(frames, `${name}.png`)];
  if (!sized) args.push('-Width', '1180', '-Height', '700');
  else args.push('-Still');
  for (let attempt = 1; ; attempt++) {
    try { execFileSync('powershell', args, { stdio: 'ignore', windowsHide: true }); break; } catch (error) { if (attempt === 3) throw error; await wait(800); }
  }
  sized = true;
}

const typeText = async (text) => { for (const ch of text) { await run('type', { text: ch }); await wait(60); } };

async function open(file) {
  const document = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(process.env.RISTREL_DEMO_DIR, file)));
  return vscode.window.showTextDocument(document, { preview: false });
}

async function setText(editor, text) {
  await editor.edit((edit) => edit.replace(new vscode.Range(0, 0, editor.document.lineCount, 0), text));
}

const at = (line, character) => new vscode.Position(line, character);
const place = (editor, line, character) => { editor.selection = new vscode.Selection(at(line, character), at(line, character)); };

const PAGE = (body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Order 2041</title>
  <link rel="stylesheet" href="node_modules/@disgmetidev/ristrel/dist/ristrel-all.min.css">
</head>
<body>
  <main class="rl-page">
    <h1>Order 2041</h1>
${body}
  </main>
</body>
</html>
`;

async function run_() {
  await vscode.extensions.getExtension('disgmetidev.ristrel').activate();
  for (const id of ['workbench.action.closeSidebar', 'workbench.action.closePanel', 'workbench.action.closeAuxiliaryBar']) await run(id).catch(() => {});

  // The first picture brings the window to the front, which the suggestion widget needs.
  await shot('00-warmup', 1500);
  require('node:fs').writeFileSync(path.join(frames, 'focused.txt'), String(vscode.window.state.focused));

  // RISTREL_DEMO_ONLY=icons runs only the icon scene, for the theme pictures.
  const ONLY = process.env.RISTREL_DEMO_ONLY;
  let editor;
  if (!ONLY) {
  // Scene 1: class completion, then an attribute with its values, then hover.
  editor = await open('page.html');
  await setText(editor, PAGE('    <button class="rl-"></button>'));
  await wait(1200);
  place(editor, 10, 4 + '<button class="rl-'.length);
  await focusEditor();
  await run('editor.action.triggerSuggest');
  await shot('01-class-list', 1200);
  await typeText('bu');
  await run('toggleSuggestionDetails').catch(() => {});
  await shot('02-class-filtered', 900);
  await run('acceptSelectedSuggestion');
  await shot('03-class-chosen', 600);

  place(editor, 10, 4 + '<button class="rl-button"'.length);
  await typeText(' data-rl-');
  await focusEditor();
  await run('editor.action.triggerSuggest');
  await shot('04-attribute-list', 1000);
  await typeText('emp');
  await run('acceptSelectedSuggestion');
  await shot('05-attribute-values', 1000);
  await run('acceptSelectedSuggestion').catch(() => {});
  await run('hideSuggestWidget').catch(() => {});

  place(editor, 10, 4 + '<button class="rl-but'.length);
  await run('editor.action.showHover');
  await shot('06-hover-class', 1200);
  await run('closeParameterHints').catch(() => {});
  await run('editor.action.hideHover').catch(() => {});

  // Scene 2: a misspelled name, the message and the fix.
  await setText(editor, PAGE('    <button class="rl-buton" data-rl-tone="loud">Cancel order</button>'));
  const start = Date.now();
  while (!vscode.languages.getDiagnostics(editor.document.uri).some((d) => d.message.includes('"rl-buton"')) && Date.now() - start < 10000) await wait(100);
  place(editor, 10, 4 + '<button class="rl-bu'.length);
  await run('editor.action.showHover');
  await shot('07-diagnostic', 1400);
  await run('editor.action.hideHover').catch(() => {});
  await run('editor.action.quickFix');
  await shot('08-quick-fix', 1000);
  await run('hideCodeActionWidget').catch(() => {});
  await run('editor.action.hideHover').catch(() => {});
  await wait(300);

  // Scene 3: a snippet.
  await setText(editor, PAGE('    '));
  place(editor, 10, 4);
  await typeText('rl:form');
  await focusEditor();
  await run('editor.action.triggerSuggest');
  await shot('09-snippet-list', 1000);
  await run('acceptSelectedSuggestion');
  await shot('10-snippet-inserted', 900);
  await run('hideSuggestWidget').catch(() => {});

  // Scene 4: a custom property in a stylesheet.
  editor = await open('style.css');
  await setText(editor, '.summary {\n  padding: var(--rl-spa);\n  border: var(--rl-edge-thin) solid var(--rl-line);\n}\n');
  place(editor, 1, 23);
  await focusEditor();
  await run('editor.action.triggerSuggest');
  await shot('11-property-list', 1200);
  await run('hideSuggestWidget').catch(() => {});
  await setText(editor, '.summary {\n  gap: var(--rl-space-2);\n  border: var(--rl-edge-thin) solid var(--rl-line);\n}\n');
  place(editor, 1, 18);
  await run('editor.action.showHover');
  await shot('12-hover-property', 1200);
  await run('editor.action.hideHover').catch(() => {});
  }

  // Scene 6: a list by size, completed one part at a time, and the snippet of a component.
  if (!ONLY) {
    editor = await open('page.html');
    await setText(editor, PAGE('    <div class="rl-grid" data-rl-cols="1 sm:2 lg:">'));
    await wait(800);
    place(editor, 10, 4 + '<div class="rl-grid" data-rl-cols="1 sm:2 lg:'.length);
    await focusEditor();
    await run('editor.action.triggerSuggest');
    await shot('17-columns', 1200);
    await run('hideSuggestWidget').catch(() => {});
    await setText(editor, PAGE('    '));
    place(editor, 10, 4);
    await typeText('rl:carousel');
    await focusEditor();
    await run('editor.action.triggerSuggest');
    await wait(1000);
    await run('acceptSelectedSuggestion');
    await run('hideSuggestWidget').catch(() => {});
    await shot('18-carousel', 900);
    await run('leaveSnippet').catch(() => {});
  }

  // Scene 5: icons. A sprite reference with the list of names and a drawing of each, then hover, the picker and the gallery.
  editor = await open('page.html');
  await setText(editor, PAGE('    <button class="rl-button" type="button" aria-label="Track order">\n      <svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#tru"/></svg>\n    </button>'));
  await wait(800);
  place(editor, 11, '      <svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#tru'.length);
  await focusEditor();
  await run('editor.action.triggerSuggest');
  await shot('13-icon-list', 1300);
  await run('acceptSelectedSuggestion');
  await wait(500);
  place(editor, 11, '      <svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#tru'.length);
  await run('editor.action.showHover');
  await shot('14-icon-hover', 1500);
  await run('editor.action.hideHover').catch(() => {});
  place(editor, 10, 4);
  await focusEditor();
  run('ristrel.insertIcon');
  await wait(900);
  await typeText('card');
  await shot('15-icon-picker', 1200);
  await run('workbench.action.acceptSelectedQuickOpenItem');
  await shot('15b-icon-form', 1200);
  await run('workbench.action.closeQuickOpen').catch(() => {});
  await run('ristrel.showIcons');
  await shot('16-gallery', 1800);
}

async function run_guarded() {
  try { await run_(); } catch (error) { require('node:fs').writeFileSync(path.join(frames, 'error.txt'), String(error.stack ?? error)); throw error; }
}

module.exports = { run: run_guarded };
