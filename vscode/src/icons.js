// Icons: the index, the contexts where an icon name is typed or read, previews and the text to insert.
// Pure functions of data and text, so they run without VS Code.
const bundled = require('../data/icons.json');

function createIconIndex(data = bundled) {
  const byName = new Map(data.icons.map((icon) => [icon.name, icon]));
  const byAlias = new Map(data.icons.flatMap((icon) => icon.aliases.map((alias) => [alias, icon])));
  return {
    version: data.version,
    icons: data.icons,
    categories: new Map(data.categories.map((c) => [c.id, c.label])),
    byName,
    byExport: new Map(data.icons.map((icon) => [icon.export, icon])),
    find: (name) => byName.get(name) ?? byAlias.get(name),
  };
}

// The name being typed after the # of a sprite reference, or inside the braces of an import from the icon package.
function iconContext(text, offset) {
  const line = text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset);
  const sprite = line.match(/(?:xlink:)?href\s*=\s*["'][^"'\s#]*#([\w-]*)$/);
  if (sprite) {
    const tag = text.slice(text.lastIndexOf('<', offset - 1), offset);
    if (/^<use[\s/]/.test(tag) || /\.svg#[\w-]*$/.test(line)) return { kind: 'sprite', prefix: sprite[1], start: offset - sprite[1].length };
  }
  const word = line.match(/[A-Za-z0-9]*$/)[0];
  const before = text.slice(Math.max(0, offset - 600), offset);
  const open = before.lastIndexOf('import');
  if (open >= 0 && /^import\s*(?:type\s*)?\{[^}]*$/.test(before.slice(open)) && /^[^;]*?\bfrom\s*['"]@disgmetidev\/ristrel-icons['"]/.test(text.slice(offset, offset + 400).replace(/^[\w\s,]*\}/, '}'))) {
    return { kind: 'export', prefix: word, start: offset - word.length };
  }
  return null;
}

// The icon named at a column: the name after # in <use href="...#name">, or an exported identifier such as cartIcon.
function iconAt(line, column, index) {
  for (const m of line.matchAll(/(?:<use[^>]*?href\s*=\s*["']|\.svg)[^"'\s#]*#([\w-]+)/g)) {
    const end = m.index + m[0].length;
    const start = end - m[1].length;
    const icon = index.find(m[1]);
    if (icon && column >= start && column <= end) return { icon, start, end };
  }
  for (const m of line.matchAll(/(?<![\w$])[a-z][A-Za-z0-9]*Icon(?![\w$])/g)) {
    const icon = index.byExport.get(m[0]);
    if (icon && column >= m.index && column <= m.index + m[0].length) return { icon, start: m.index, end: m.index + m[0].length };
  }
  return null;
}

const STYLE = 'fill="none" stroke="#7f8790" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4"';
const previewSvg = (icon, size = 48) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" ${STYLE}><path d="${icon.path}"/></svg>`;
const dataUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

function iconMarkdown(index, icon, site) {
  const also = [...icon.aliases, ...icon.tags];
  return [
    `![${icon.name}](${dataUri(previewSvg(icon, 64))})`,
    `**\`${icon.name}\`** icon, ${index.categories.get(icon.category)}`,
    also.length ? `Also found as: ${also.join(', ')}.` : '',
    `Module export: \`${icon.export}\`.`,
    `[Icons](${site}icons/#${icon.name})`,
  ].filter(Boolean).join('\n\n');
}

// What goes into the file: a sprite reference, the whole SVG, or a call of the module function.
function iconText(icon, mode, spritePath = '/sprite.svg') {
  if (mode === 'module') return `svg(${icon.export})`;
  if (mode === 'inline') return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" aria-hidden="true" focusable="false"><path d="${icon.path}"/></svg>`;
  return `<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="${spritePath}#${icon.name}"/></svg>`;
}

const SCRIPT_LANGUAGES = ['javascript', 'typescript', 'javascriptreact', 'typescriptreact'];
const resolveMode = (setting, languageId) => (setting === 'auto' ? (SCRIPT_LANGUAGES.includes(languageId) ? 'module' : 'sprite') : setting);

module.exports = { createIconIndex, iconContext, iconAt, previewSvg, dataUri, iconMarkdown, iconText, resolveMode };
