// Runs inside the VS Code extension host. Records the window with ffmpeg while it types the scenes of the
// demo at the pace of a person, and writes when each scene starts to marks.json (seconds into the video).
const vscode = require('vscode');
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const out = process.env.RISTREL_DEMO_FRAMES;
const script = process.env.RISTREL_DEMO_SCRIPT;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const run = (command, ...args) => vscode.commands.executeCommand(command, ...args);
const quiet = (command, ...args) => run(command, ...args).then(undefined, () => {});

let started = 0;
const marks = {};
const mark = (name) => { marks[name] = (Date.now() - started) / 1000; };

// The pace of a hand on a keyboard: a little irregular, always the same.
const PACE = [85, 70, 110, 75, 95, 65, 120, 80];
async function typeText(text) {
  let i = 0;
  for (const ch of text) { await run('type', { text: ch }); await wait(PACE[i++ % PACE.length]); }
}

const open = async (file) => vscode.window.showTextDocument(await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(process.env.RISTREL_DEMO_DIR, file))), { preview: false });
const setText = (editor, text) => editor.edit((edit) => edit.replace(new vscode.Range(0, 0, editor.document.lineCount, 0), text));
const place = (editor, line, character) => { editor.selection = new vscode.Selection(new vscode.Position(line, character), new vscode.Position(line, character)); };
const focusEditor = () => run('workbench.action.focusActiveEditorGroup');
const diagnosed = async (editor, name) => {
  const begin = Date.now();
  while (!vscode.languages.getDiagnostics(editor.document.uri).some((d) => d.message.includes(name)) && Date.now() - begin < 10000) await wait(100);
};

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
const LINE = 10;
const INDENT = 4;

async function scenes() {
  await vscode.extensions.getExtension('disgmetidev.ristrel').activate();
  for (const id of ['workbench.action.closeSidebar', 'workbench.action.closePanel', 'workbench.action.closeAuxiliaryBar']) await quiet(id);
  let editor = await open('page.html');
  await setText(editor, PAGE('    '));
  await wait(800);

  // The first call sizes the window and brings it to the front.
  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Title', 'ristrel-demo', '-Out', path.join(out, 'warmup.png'), '-Width', '1180', '-Height', '700'], { stdio: 'ignore', windowsHide: true });
  await wait(800);

  const [left, top, width, height] = fs.readFileSync(path.join(out, 'warmup.png.rect'), 'utf8').trim().split(',').map(Number);
  const film = path.join(out, 'film.mkv');
  const recorder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'gdigrab', '-framerate', '30', '-draw_mouse', '0', '-offset_x', String(left), '-offset_y', String(top), '-video_size', `${width}x${height}`, '-i', 'desktop',
    '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', film], { stdio: ['pipe', 'ignore', 'pipe'] });
  let log = '';
  recorder.stderr.on('data', (chunk) => { log += chunk; });
  for (let i = 0; i < 50 && !(fs.existsSync(film) && fs.statSync(film).size > 0); i++) await wait(100);
  if (!fs.existsSync(film)) throw new Error(`ffmpeg did not start: ${log}`);
  started = Date.now();
  await wait(1200);

  // 1. A class, with the documentation of each choice.
  mark('classes');
  await setText(editor, PAGE('    <button class=""></button>'));
  place(editor, LINE, INDENT + '<button class="'.length);
  await focusEditor();
  await wait(900);
  await typeText('rl-');
  await run('editor.action.triggerSuggest');
  await wait(1700);
  await typeText('bu');
  await quiet('toggleSuggestionDetails');
  await wait(2200);
  await run('acceptSelectedSuggestion');
  await wait(1000);

  // 2. A data attribute and the values it takes.
  mark('attributes');
  place(editor, LINE, INDENT + '<button class="rl-button"'.length);
  await typeText(' data-rl-');
  await run('editor.action.triggerSuggest');
  await wait(1700);
  await typeText('emp');
  await run('acceptSelectedSuggestion');
  await wait(1900);
  await quiet('hideSuggestWidget');
  await wait(500);

  // 3. Hover.
  mark('hover');
  place(editor, LINE, INDENT + '<button class="rl-but'.length);
  await run('editor.action.showHover');
  await wait(3200);
  await quiet('editor.action.hideHover');

  // 4. A misspelled name, the message, the fix.
  mark('diagnostics');
  await setText(editor, PAGE('    <button class="rl-buton" data-rl-tone="loud">Cancel order</button>'));
  place(editor, LINE, INDENT + '<button class="rl-bu'.length);
  await diagnosed(editor, '"rl-buton"');
  await wait(900);
  await run('editor.action.showHover');
  await wait(2600);
  await quiet('editor.action.hideHover');
  await run('editor.action.quickFix');
  await wait(1800);
  await run('acceptSelectedCodeAction');
  await wait(1800);

  // 5. A snippet.
  mark('snippets');
  await setText(editor, PAGE('    '));
  place(editor, LINE, INDENT);
  await focusEditor();
  await wait(800);
  await typeText('rl:fo');
  await run('editor.action.triggerSuggest');
  await wait(1500);
  await typeText('rm');
  await wait(900);
  await run('acceptSelectedSuggestion');
  await wait(2800);
  await quiet('hideSuggestWidget');

  // 6. A custom property in a stylesheet.
  mark('properties');
  editor = await open('style.css');
  await setText(editor, '.summary {\n  padding: var();\n  border: var(--rl-edge-thin) solid var(--rl-line);\n}\n');
  place(editor, 1, '  padding: var('.length);
  await focusEditor();
  await wait(900);
  await typeText('--rl-spa');
  await run('editor.action.triggerSuggest');
  await wait(3200);
  await run('acceptSelectedSuggestion');
  await wait(1800);
  await quiet('hideSuggestWidget');
  // 7. Icons: names after the # of a sprite reference, hover, the picker and the gallery.
  mark('icons');
  editor = await open('page.html');
  await setText(editor, PAGE('    <button class="rl-button" type="button" aria-label="Track order">\n      <svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#"/></svg>\n    </button>'));
  const prefix = '      <svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#';
  place(editor, 11, prefix.length);
  await focusEditor();
  await wait(1000);
  await typeText('tr');
  await run('editor.action.triggerSuggest');
  await wait(2600);
  await typeText('u');
  await wait(1200);
  await run('acceptSelectedSuggestion');
  await wait(800);
  place(editor, 11, prefix.length + 3);
  await run('editor.action.showHover');
  await wait(3200);
  await quiet('editor.action.hideHover');
  mark('picker');
  place(editor, 10, 4);
  await focusEditor();
  run('ristrel.insertIcon');
  await wait(1400);
  await typeText('card');
  await wait(2600);
  await quiet('workbench.action.closeQuickOpen');
  mark('gallery');
  await run('ristrel.showIcons');
  await wait(3800);
  mark('end');
  await wait(600);

  mark('stop');
  recorder.stdin.write('q');
  await new Promise((resolve) => recorder.on('close', resolve));
  fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify(marks, null, 2));
}

module.exports = { run: async () => {
  try { await scenes(); } catch (error) { fs.writeFileSync(path.join(out, 'error.txt'), String(error.stack ?? error)); throw error; }
} };
