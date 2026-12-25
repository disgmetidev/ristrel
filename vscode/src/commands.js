const vscode = require('vscode');
const { symbolAt } = require('./markup');
const { installedFor } = require('./project');
const { iconAt, dataUri, previewSvg, iconText, resolveMode, FORMS } = require('./icons');
const settings = require('./settings');
const gallery = require('./gallery');

const open = (url) => vscode.env.openExternal(vscode.Uri.parse(url));

async function pick(items, placeholder) {
  const chosen = await vscode.window.showQuickPick(items.map((item) => ({ label: item.title ?? item.name, description: item.url })), { placeHolder: placeholder, matchOnDescription: true });
  if (chosen) await open(chosen.description);
}

// The page of the name under the cursor, or a list of pages.
function openDocs(index) {
  return async () => {
    const editor = vscode.window.activeTextEditor;
    if (editor) {
      const line = editor.document.lineAt(editor.selection.active.line).text;
      const onIcon = iconAt(line, editor.selection.active.character, index.icons);
      if (onIcon) return open(`${index.url('icons/')}#${onIcon.icon.of ?? onIcon.icon.name}`);
      const found = symbolAt(line, editor.selection.active.character);
      const entry = found && (index.classes.get(found.symbol) ?? index.attributes.get(found.symbol));
      if (entry?.page) return open(index.url(entry.page));
    }
    return pick(index.pages, 'Open a documentation page');
  };
}

function showVersion(index) {
  return () => {
    const editor = vscode.window.activeTextEditor;
    const installed = editor && installedFor(editor.document);
    const lines = [`Names in this extension: Ristrel ${index.version}.`];
    if (!installed) lines.push('No @disgmetidev/ristrel found in node_modules for the active file.');
    else if (installed.version === index.version) lines.push(`Installed: ${installed.version}. Same version.`);
    else lines.push(`Installed: ${installed.version}. The extension was built for ${index.version}; unknown names are reported as information only.`);
    return vscode.window.showInformationMessage(lines.join(' '));
  };
}

// Puts an icon in the active editor, in the form the setting asks for.
function insertIcon(index) {
  const insert = async (icon, insertAs, spritePath) => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return vscode.window.showInformationMessage('Open a file to insert the icon into.');
    const mode = resolveMode(insertAs, editor.document.languageId);
    await editor.edit((edit) => edit.replace(editor.selection, iconText(icon, mode, spritePath)));
    if (mode === 'module') vscode.window.setStatusBarMessage(`Import ${icon.export} and svg from @disgmetidev/ristrel-icons`, 4000);
  };
  const command = async () => {
    const items = index.icons.icons.map((icon) => ({
      label: icon.name,
      description: `${index.icons.categories.get(icon.category)}${icon.solid ? ', solid' : ''}`,
      detail: [icon.aliases.length ? `Aliases: ${icon.aliases.join(', ')}` : '', `Tags: ${icon.tags.join(', ')}`].filter(Boolean).join('. '),
      iconPath: vscode.Uri.parse(dataUri(previewSvg(icon, 32))),
      icon,
    }));
    const chosen = await vscode.window.showQuickPick(items, { placeHolder: 'Choose an icon to insert', matchOnDescription: true, matchOnDetail: true });
    if (!chosen) return undefined;
    const { insertAs, spritePath } = settings.read();
    if (insertAs !== 'ask') return insert(chosen.icon, insertAs, spritePath);
    // The form that suits the language of the file is first, so Enter takes it.
    const usual = resolveMode('auto', vscode.window.activeTextEditor?.document.languageId);
    const forms = [...FORMS].sort((a, b) => (b.mode === usual) - (a.mode === usual));
    const form = await vscode.window.showQuickPick(forms, { placeHolder: `How to write ${chosen.icon.name}` });
    return form && insert(chosen.icon, form.mode, spritePath);
  };
  return { command, insert };
}

function register(context, index, refresh) {
  const inserter = insertIcon(index);
  context.subscriptions.push(
    vscode.commands.registerCommand('ristrel.openDocs', openDocs(index)),
    vscode.commands.registerCommand('ristrel.openExample', () => pick(index.examples, 'Open a running example')),
    vscode.commands.registerCommand('ristrel.showVersion', showVersion(index)),
    vscode.commands.registerCommand('ristrel.refresh', refresh),
    vscode.commands.registerCommand('ristrel.insertIcon', inserter.command),
    vscode.commands.registerCommand('ristrel.showIcons', () => gallery.open(context, index.icons, settings, inserter.insert)),
  );
}

module.exports = { register };
