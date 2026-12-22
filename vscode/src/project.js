// Finds the Ristrel package that belongs to a document.
const vscode = require('vscode');
const path = require('node:path');
const { createLocator } = require('./installed');

const locate = createLocator();

function installedFor(document) {
  try {
    const folder = document.uri.scheme === 'file'
      ? path.dirname(document.uri.fsPath)
      : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    return folder ? locate(folder) : null;
  } catch {
    return null;
  }
}

module.exports = { installedFor };
