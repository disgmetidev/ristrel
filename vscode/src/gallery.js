// The icon gallery: a webview with every icon, a search box and copy buttons. No network: the icons are in the page.
const vscode = require('vscode');
const { iconText } = require('./icons');
const { galleryHtml } = require('./gallery-html');

function open(context, index, settings, insert) {
  const panel = vscode.window.createWebviewPanel('ristrel.icons', 'Ristrel icons', vscode.ViewColumn.Beside, { enableScripts: true, localResourceRoots: [] });
  const nonce = require('node:crypto').randomBytes(16).toString('hex');
  panel.webview.html = galleryHtml(index, nonce);
  panel.webview.onDidReceiveMessage(async (message) => {
    // The page is ours, but the message is still checked: only a known icon and a known action do anything.
    const icon = index.byName.get(message?.name);
    if (!icon) return;
    const { insertAs, spritePath } = settings.read();
    if (message.what === 'name') await vscode.env.clipboard.writeText(icon.name);
    else if (message.what === 'markup') await vscode.env.clipboard.writeText(iconText(icon, 'sprite', spritePath));
    else if (message.what === 'svg') await vscode.env.clipboard.writeText(iconText(icon, 'inline'));
    else if (message.what === 'insert') return insert(icon, insertAs, spritePath);
    vscode.window.setStatusBarMessage(`Copied ${message.what} of ${icon.name}`, 2500);
  }, undefined, context.subscriptions);
  return panel;
}

module.exports = { open };
