const vscode = require('vscode');

const read = () => {
  const config = vscode.workspace.getConfiguration('ristrel');
  return {
    languages: config.get('languages'),
    attributes: config.get('classAttributes'),
    severity: config.get('diagnostics'),
    insertAs: config.get('icons.insertAs'),
    spritePath: config.get('icons.spritePath'),
  };
};

const CSS_LIKE = ['css', 'scss', 'less'];


module.exports = { read, CSS_LIKE };
