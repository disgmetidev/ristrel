// Markdown shown in hovers and in the completion list. Text comes from the package documentation.
const fence = (text) => `\`\`\`css\n${text}\n\`\`\``;

function link(index, entry) {
  return entry.page ? `[${entry.title || 'Documentation'}](${index.url(entry.page)})` : '';
}

function classMarkdown(index, entry) {
  if (entry.kind === 'utility') {
    const note = entry.static ? '' : '\n\nGenerated on demand: run `npx ristrel utilities` and load the file it writes.';
    return `**\`${entry.name}\`** utility, ${entry.category}\n\n${fence(`${entry.declaration};`)}${note}\n\n[${entry.category}](${index.url(entry.page)})`;
  }
  return [`**\`${entry.name}\`** component class`, entry.text, link(index, entry)].filter(Boolean).join('\n\n');
}

function attributeMarkdown(index, entry) {
  const values = entry.values.length ? `Values: ${entry.values.map((value) => `\`${value}\``).join(', ')}.` : 'Set it without a value.';
  return [`**\`${entry.name}\`** data attribute`, entry.text, values, link(index, entry)].filter(Boolean).join('\n\n');
}

function propertyMarkdown(entry) {
  return `**\`${entry.name}\`** custom property, ${entry.level}\n\n${entry.effect.replace(/\.$/, '')}.\n\nDefault: \`${entry.value}\``;
}

function markdownFor(index, symbol) {
  if (symbol.startsWith('--')) return index.properties.has(symbol) ? propertyMarkdown(index.properties.get(symbol)) : null;
  if (symbol.startsWith('data-')) return index.attributes.has(symbol) ? attributeMarkdown(index, index.attributes.get(symbol)) : null;
  return index.classes.has(symbol) ? classMarkdown(index, index.classes.get(symbol)) : null;
}

module.exports = { classMarkdown, attributeMarkdown, propertyMarkdown, markdownFor };
