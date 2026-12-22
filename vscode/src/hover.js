const vscode = require('vscode');
const { symbolAt } = require('./markup');
const { markdownFor } = require('./describe');
const { iconAt, iconMarkdown } = require('./icons');
const settings = require('./settings');

function register(context, index) {
  const selector = settings.read().languages.map((language) => ({ language }));
  const provider = {
    provideHover(document, position) {
      const line = document.lineAt(position.line).text;
      const found = symbolAt(line, position.character);
      const text = found && markdownFor(index, found.symbol);
      if (text) return new vscode.Hover(new vscode.MarkdownString(text), new vscode.Range(position.line, found.start, position.line, found.end));
      const icon = iconAt(line, position.character, index.icons);
      if (!icon) return undefined;
      return new vscode.Hover(new vscode.MarkdownString(iconMarkdown(index.icons, icon.icon, index.url(''))), new vscode.Range(position.line, icon.start, position.line, icon.end));
    },
  };
  context.subscriptions.push(vscode.languages.registerHoverProvider(selector, provider));
}

module.exports = { register };
