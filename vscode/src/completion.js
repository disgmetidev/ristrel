const vscode = require('vscode');
const { completionContext } = require('./markup');
const { classMarkdown, attributeMarkdown, propertyMarkdown } = require('./describe');
const { installedFor } = require('./project');
const { iconContext, iconMarkdown } = require('./icons');
const settings = require('./settings');
const snippets = require('../snippets/ristrel.json');

const markdown = (value) => new vscode.MarkdownString(value);

function classItems(index, installed) {
  const items = [...index.classes.values()].map((entry) => {
    const item = new vscode.CompletionItem(entry.name, entry.kind === 'component' ? vscode.CompletionItemKind.Class : vscode.CompletionItemKind.Value);
    item.detail = entry.kind === 'component' ? 'Ristrel component' : `Ristrel utility, ${entry.category}`;
    item.documentation = markdown(classMarkdown(index, entry));
    item.sortText = `${entry.kind === 'component' ? 0 : 1}${entry.name}`;
    return item;
  });
  // Names the project has installed but this extension has no text for: a newer package.
  for (const name of installed?.classes ?? []) {
    if (index.classes.has(name)) continue;
    const item = new vscode.CompletionItem(name, vscode.CompletionItemKind.Class);
    item.detail = `Ristrel ${installed.version}`;
    item.sortText = `2${name}`;
    items.push(item);
  }
  return items;
}

function attributeItems(index) {
  return [...index.attributes.values()].map((entry) => {
    const item = new vscode.CompletionItem(entry.name, vscode.CompletionItemKind.Property);
    item.detail = 'Ristrel data attribute';
    item.documentation = markdown(attributeMarkdown(index, entry));
    if (entry.values.length) item.insertText = new vscode.SnippetString(`${entry.name}="\${1|${entry.values.join(',')}|}"`);
    return item;
  });
}

function valueItems(index, attribute) {
  return (index.attributes.get(attribute)?.values ?? []).map((value) => {
    const item = new vscode.CompletionItem(value, vscode.CompletionItemKind.EnumMember);
    item.detail = attribute;
    return item;
  });
}

function propertyItems(index, installed) {
  const names = new Set([...index.properties.keys(), ...(installed?.properties ?? [])]);
  return [...names].map((name) => {
    const entry = index.properties.get(name);
    const item = new vscode.CompletionItem(name, vscode.CompletionItemKind.Variable);
    item.detail = entry ? `Ristrel ${entry.level} property` : `Ristrel ${installed.version}`;
    if (entry) item.documentation = markdown(propertyMarkdown(entry));
    return item;
  });
}

function iconItems(index, kind) {
  return index.icons.icons.map((icon) => {
    const label = kind === 'export' ? icon.export : icon.name;
    const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.Value);
    item.detail = `Ristrel icon, ${index.icons.categories.get(icon.category)}`;
    item.documentation = Object.assign(markdown(iconMarkdown(index.icons, icon, index.url(''))), { supportHtml: false });
    item.filterText = [label, icon.name, ...icon.aliases, ...icon.tags].join(' ');
    item.sortText = `0${label}`;
    return item;
  });
}

function snippetItems() {
  return Object.entries(snippets).map(([name, snippet]) => {
    const item = new vscode.CompletionItem(snippet.prefix, vscode.CompletionItemKind.Snippet);
    item.detail = name;
    item.documentation = snippet.description;
    item.insertText = new vscode.SnippetString(snippet.body.join('\n'));
    // Ahead of the abbreviations that Emmet offers for the same text, and chosen first.
    item.sortText = `0${snippet.prefix}`;
    item.preselect = true;
    return item;
  });
}

function register(context, index) {
  const config = settings.read();
  const provider = {
    provideCompletionItems(document, position) {
      const { attributes } = settings.read();
      const offset = document.offsetAt(position);
      const icon = iconContext(document.getText(), offset);
      if (icon) {
        const items = iconItems(index, icon.kind);
        const range = new vscode.Range(document.positionAt(icon.start), position);
        for (const item of items) item.range = range;
        return items;
      }
      const found = completionContext(document.getText(), offset, { attributes, cssLike: settings.CSS_LIKE.includes(document.languageId) });
      if (!found) {
        const word = document.lineAt(position.line).text.slice(0, position.character).match(/(?<![\w:-])rl:[\w]*$/);
        if (!word) return undefined;
        const range = new vscode.Range(position.line, position.character - word[0].length, position.line, position.character);
        return snippetItems().map((item) => Object.assign(item, { range }));
      }
      const installed = installedFor(document);
      const items = {
        class: () => classItems(index, installed),
        attribute: () => attributeItems(index),
        value: () => valueItems(index, found.attribute),
        property: () => propertyItems(index, installed),
      }[found.kind]();
      const range = new vscode.Range(document.positionAt(found.start), position);
      for (const item of items) item.range = range;
      return items;
    },
  };
  const selector = config.languages.map((language) => ({ language }));
  context.subscriptions.push(vscode.languages.registerCompletionItemProvider(selector, provider, '"', "'", '`', ' ', '-', '.', '=', '#'));
}

module.exports = { register, iconItems, snippetItems, classItems, attributeItems, valueItems, propertyItems };
