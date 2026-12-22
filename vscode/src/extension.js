const { createIndex } = require('./data');
const completion = require('./completion');
const hover = require('./hover');
const diagnostics = require('./diagnostics');
const commands = require('./commands');
const status = require('./status');

function activate(context) {
  const index = createIndex();
  completion.register(context, index);
  hover.register(context, index);
  const refresh = diagnostics.register(context, index);
  diagnostics.registerFixes(context);
  commands.register(context, index, refresh);
  status.register(context, index);
}

function deactivate() {}

module.exports = { activate, deactivate };
