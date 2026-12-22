// The part of the VS Code API the extension uses, enough to activate it and call its providers.
const Module = require('node:module');
const path = require('node:path');
const manifest = require('../package.json');

class Position { constructor(line, character) { this.line = line; this.character = character; } }
const before = (a, b) => a.line < b.line || (a.line === b.line && a.character <= b.character);
class Range {
  constructor(a, b, c, d) {
    [this.start, this.end] = typeof a === 'number' ? [new Position(a, b), new Position(c, d)] : [a, b];
  }

  contains(position) { return before(this.start, position) && before(position, this.end); }
}
class MarkdownString { constructor(value) { this.value = value; } }
class SnippetString { constructor(value) { this.value = value; } }
class CompletionItem { constructor(label, kind) { this.label = label; this.kind = kind; } }
class Hover { constructor(contents, range) { this.contents = contents; this.range = range; } }
class Diagnostic { constructor(range, message, severity) { Object.assign(this, { range, message, severity }); } }
class CodeAction { constructor(title, kind) { this.title = title; this.kind = kind; } }
class WorkspaceEdit { constructor() { this.edits = []; } replace(uri, range, text) { this.edits.push({ uri, range, text }); } }
class ThemeColor { constructor(id) { this.id = id; } }

function createVscode(settings = {}) {
  const registered = { completion: [], hover: [], actions: [], commands: new Map(), collections: [] };
  const defaults = Object.fromEntries(Object.entries(manifest.contributes.configuration.properties).map(([key, value]) => [key.replace('ristrel.', ''), value.default]));
  const status = { shown: false, text: '' };
  const api = {
    Position, Range, MarkdownString, SnippetString, CompletionItem, Hover, Diagnostic, CodeAction, WorkspaceEdit, ThemeColor,
    CompletionItemKind: { Snippet: 14, Class: 6, Value: 11, Property: 9, EnumMember: 19, Variable: 5 },
    DiagnosticSeverity: { Error: 0, Warning: 1, Information: 2 },
    CodeActionKind: { QuickFix: 'quickfix' },
    StatusBarAlignment: { Right: 2 },
    ViewColumn: { Beside: -2 },
    Uri: { parse: (value) => ({ value }) },
    env: { openExternal: async (uri) => { api.opened.push(uri.value); return true; }, clipboard: { writeText: async (text) => { api.copied.push(text); } } },
    copied: [],
    panels: [],
    opened: [],
    messages: [],
    status: [],
    languages: {
      registerCompletionItemProvider: (selector, provider, ...triggers) => { registered.completion.push({ selector, provider, triggers }); return { dispose() {} }; },
      registerHoverProvider: (selector, provider) => { registered.hover.push({ selector, provider }); return { dispose() {} }; },
      registerCodeActionsProvider: (selector, provider) => { registered.actions.push({ selector, provider }); return { dispose() {} }; },
      createDiagnosticCollection: () => {
        const store = new Map();
        const collection = { store, set: (uri, list) => store.set(uri.toString(), list), delete: (uri) => store.delete(uri.toString()), dispose() {} };
        registered.collections.push(collection);
        return collection;
      },
    },
    workspace: {
      getConfiguration: () => ({ get: (key) => settings[key] ?? defaults[key] }),
      textDocuments: [],
      workspaceFolders: undefined,
      onDidOpenTextDocument: () => ({ dispose() {} }),
      onDidChangeTextDocument: () => ({ dispose() {} }),
      onDidCloseTextDocument: () => ({ dispose() {} }),
      onDidChangeConfiguration: () => ({ dispose() {} }),
    },
    window: {
      activeTextEditor: undefined,
      visibleTextEditors: [],
      onDidChangeTextEditorSelection: () => ({ dispose() {} }),
      createStatusBarItem: () => ({ show() { status.shown = true; }, hide() { status.shown = false; }, set text(value) { status.text = value; }, dispose() {} }),
      onDidChangeActiveTextEditor: () => ({ dispose() {} }),
      onDidChangeWindowState: () => ({ dispose() {} }),
      showInformationMessage: async (message) => { api.messages.push(message); },
      showQuickPick: async (items, options) => { api.picked = { items, options }; return items[0]; },
      setStatusBarMessage: (text) => { api.status.push(text); },
      createWebviewPanel: (id, title, column, options) => {
        const panel = { id, title, options, webview: { html: '', onDidReceiveMessage: (handler) => { panel.send = handler; return { dispose() {} }; } } };
        api.panels.push(panel);
        return panel;
      },
    },
    commands: { registerCommand: (name, handler) => { registered.commands.set(name, handler); return { dispose() {} }; } },
  };
  return { api, registered, status };
}

// Loads the extension modules against a fresh fake.
function load(settings) {
  const fake = createVscode(settings);
  const original = Module._load;
  Module._load = (request, ...rest) => (request === 'vscode' ? fake.api : original(request, ...rest));
  for (const key of Object.keys(require.cache)) if (key.includes(`${path.sep}vscode${path.sep}src${path.sep}`)) delete require.cache[key];
  const extension = require('../src/extension');
  return { ...fake, extension, restore: () => { Module._load = original; } };
}

function document(text, { languageId = 'html', fsPath = path.join(__dirname, 'no-project', 'file.html') } = {}) {
  const lines = text.split('\n');
  return {
    languageId,
    uri: { scheme: 'file', fsPath, toString: () => fsPath },
    getText: () => text,
    offsetAt: (position) => lines.slice(0, position.line).reduce((sum, line) => sum + line.length + 1, 0) + position.character,
    positionAt: (offset) => {
      const before = text.slice(0, offset).split('\n');
      return new Position(before.length - 1, before.at(-1).length);
    },
    lineAt: (line) => ({ text: lines[line] }),
  };
}

module.exports = { load, document, Position };
