// Icons: the index, the contexts where an icon name is typed or read, previews and the text to insert.
// Pure functions of data and text, so they run without VS Code.
const bundled = require('../data/icons.json');

function createIconIndex(data = bundled) {
  // A solid variant is an entry of its own after its outline, with the name the sprite gives it.
  const entries = data.icons.flatMap((icon) => {
    if (!icon.solid) return [icon];
    const { solid, path, ...rest } = icon;
    return [{ ...rest, path }, { ...rest, name: `${icon.name}-solid`, aliases: icon.aliases.map((a) => `${a}-solid`), export: icon.export.replace(/Icon$/, 'SolidIcon'), solid, of: icon.name }];
  });
  const byName = new Map(entries.map((icon) => [icon.name, icon]));
  const byAlias = new Map(entries.filter((icon) => !icon.of).flatMap((icon) => icon.aliases.map((alias) => [alias, icon])));
  // Names of before 0.3.0. They still work in the package.
  const former = Object.entries(data.former).map(([old, [name, variant]]) => [old, byName.get(variant === 'solid' ? `${name}-solid` : name)]);
  for (const [old, icon] of former) byAlias.set(old, icon);
  const exported = (name) => `${name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())}Icon`;
  return {
    version: data.version,
    icons: entries,
    count: data.icons.length,
    categories: new Map(data.categories.map((c) => [c.id, c.label])),
    byName,
    byExport: new Map([...former.map(([old, icon]) => [exported(old), icon]), ...entries.map((icon) => [icon.export, icon])]),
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

const LINE = 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const drawing = (icon, color = 'currentColor') => (icon.solid ? `<path fill="${color}" stroke="none" d="${icon.solid}"/>` : `<path d="${icon.path}"/>`);
const previewSvg = (icon, size = 48) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#7f8790" ${LINE}>${drawing(icon, '#7f8790')}</svg>`;
const dataUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

function iconMarkdown(index, icon, site) {
  return [
    `![${icon.name}](${dataUri(previewSvg(icon, 64))})`,
    `**\`${icon.name}\`** ${icon.solid ? 'solid icon' : 'icon'}, ${index.categories.get(icon.category)}`,
    icon.aliases.length ? `Aliases: ${icon.aliases.join(', ')}.` : '',
    icon.tags.length ? `Tags: ${icon.tags.join(', ')}.` : '',
    index.byName.has(`${icon.name}-solid`) ? `Solid variant: \`${icon.name}-solid\`.` : '',
    `Module export: \`${icon.export}\`.`,
    `[Icons](${site}icons/#${icon.of ?? icon.name})`,
  ].filter(Boolean).join('\n\n');
}

// The forms of an icon in a file. The first two need the class rl-icon; the third needs nothing.
const FORMS = [
  { mode: 'sprite', label: 'Sprite', description: 'svg with a use that points to the sprite, class rl-icon' },
  { mode: 'class', label: 'Inline with rl-icon', description: 'svg with its path; the class sets size, stroke and color' },
  { mode: 'inline', label: 'Whole SVG', description: 'svg with its path and every attribute, no stylesheet needed' },
  { mode: 'module', label: 'ES module', description: 'a call of svg() with the exported name' },
];
function iconText(icon, mode, spritePath = '/sprite.svg') {
  if (mode === 'module') return `svg(${icon.export})`;
  if (mode === 'inline') return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" ${LINE} aria-hidden="true" focusable="false">${drawing(icon)}</svg>`;
  if (mode === 'class') return `<svg class="rl-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${drawing(icon)}</svg>`;
  return `<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="${spritePath}#${icon.name}"/></svg>`;
}

const SCRIPT_LANGUAGES = ['javascript', 'typescript', 'javascriptreact', 'typescriptreact'];
const resolveMode = (setting, languageId) => (setting === 'auto' || setting === 'ask' ? (SCRIPT_LANGUAGES.includes(languageId) ? 'module' : 'sprite') : setting);

module.exports = { createIconIndex, iconContext, iconAt, previewSvg, dataUri, iconMarkdown, iconText, resolveMode, FORMS };
