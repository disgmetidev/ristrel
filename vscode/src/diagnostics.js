const vscode = require('vscode');
const { occurrences } = require('./markup');
const { diagnose } = require('./diagnose');
const { installedFor } = require('./project');
const settings = require('./settings');

const SEVERITY = {
  error: vscode.DiagnosticSeverity.Error,
  warning: vscode.DiagnosticSeverity.Warning,
  information: vscode.DiagnosticSeverity.Information,
};
const MAX_CHARACTERS = 1_000_000;
const DELAY = 300;

function register(context, index) {
  const collection = vscode.languages.createDiagnosticCollection('ristrel');
  const timers = new Map();

  function update(document) {
    const { languages, attributes, severity } = settings.read();
    if (!languages.includes(document.languageId) || document.uri.scheme === 'output') return;
    if (severity === 'off' || document.getText().length > MAX_CHARACTERS) {
      collection.delete(document.uri);
      return;
    }
    const problems = diagnose(occurrences(document.getText(), attributes), index, installedFor(document), severity);
    // A name that is being typed is not an error yet: skip a partial name under a cursor.
    const cursors = vscode.window.visibleTextEditors.filter((editor) => editor.document === document).flatMap((editor) => editor.selections.map((selection) => selection.active));
    const ranges = problems.map((problem) => ({ problem, range: new vscode.Range(document.positionAt(problem.start), document.positionAt(problem.end)) }));
    collection.set(document.uri, ranges.filter(({ problem, range }) => !(problem.partial && cursors.some((cursor) => range.contains(cursor)))).map(({ problem, range }) => {
      const diagnostic = new vscode.Diagnostic(range, problem.message, SEVERITY[problem.severity]);
      diagnostic.source = 'ristrel';
      diagnostic.code = problem.code ?? 'not-installed';
      return diagnostic;
    }));
  }

  function later(document) {
    clearTimeout(timers.get(document.uri.toString()));
    timers.set(document.uri.toString(), setTimeout(() => update(document), DELAY));
  }

  const refresh = () => vscode.workspace.textDocuments.forEach(update);
  context.subscriptions.push(
    collection,
    vscode.workspace.onDidOpenTextDocument(update),
    vscode.workspace.onDidChangeTextDocument((event) => later(event.document)),
    vscode.window.onDidChangeTextEditorSelection((event) => later(event.textEditor.document)),
    vscode.workspace.onDidCloseTextDocument((document) => collection.delete(document.uri)),
    vscode.workspace.onDidChangeConfiguration((event) => event.affectsConfiguration('ristrel') && refresh()),
    vscode.window.onDidChangeWindowState((state) => state.focused && refresh()),
  );
  refresh();
  return refresh;
}

// Replaces a misspelled name with the one the message proposes.
function registerFixes(context) {
  const provider = {
    provideCodeActions(document, range, { diagnostics }) {
      return diagnostics.filter((item) => item.source === 'ristrel').flatMap((item) => {
        const suggestion = item.message.match(/Did you mean "([^"]+)"\?/)?.[1];
        if (!suggestion) return [];
        const action = new vscode.CodeAction(`Change to ${suggestion}`, vscode.CodeActionKind.QuickFix);
        action.diagnostics = [item];
        action.edit = new vscode.WorkspaceEdit();
        action.edit.replace(document.uri, item.range, suggestion);
        return [action];
      });
    },
  };
  const selector = settings.read().languages.map((language) => ({ language }));
  context.subscriptions.push(vscode.languages.registerCodeActionsProvider(selector, provider, { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] }));
}

module.exports = { register, registerFixes };
