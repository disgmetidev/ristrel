// Shows the installed version in the status bar, with a warning color when it differs from the extension's data.
const vscode = require('vscode');
const { installedFor } = require('./project');

function register(context, index) {
  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 50);
  item.command = 'ristrel.showVersion';

  function update() {
    const editor = vscode.window.activeTextEditor;
    const installed = editor && installedFor(editor.document);
    if (!installed) return item.hide();
    const stale = installed.version !== index.version;
    item.text = `Ristrel ${installed.version}`;
    item.tooltip = stale ? `Extension names are for ${index.version}` : 'Ristrel names are in sync with the installed package';
    item.backgroundColor = stale ? new vscode.ThemeColor('statusBarItem.warningBackground') : undefined;
    item.show();
  }

  context.subscriptions.push(item, vscode.window.onDidChangeActiveTextEditor(update));
  update();
}

module.exports = { register };
