// Writes a sprite: a symbol for each entry { id, path } or { id, solid }. Lines are painted with the width of the element
// that uses the symbol, so one sprite serves every width.
export const symbol = ({ id, path, solid }) => (solid
  ? `<symbol id="${id}" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="${solid}"/></symbol>`
  : `<symbol id="${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></symbol>`);
export const sprite = (entries) => `<svg xmlns="http://www.w3.org/2000/svg">\n${entries.map(symbol).join('\n')}\n</svg>\n`;

/** Finds an icon by name, alias or former name; a name that ends in -solid is the solid variant. Returns null for a word that is none of them. */
export function resolve(data, word) {
  const old = data.former?.[word];
  if (old) return pick(data, old[0], old[1] === 'solid');
  const found = pick(data, word, false);
  return found ?? (word.endsWith('-solid') ? pick(data, word.slice(0, -6), true) : null);
}
function pick(data, word, solid) {
  const icon = data.icons.find((i) => i.name === word) ?? data.icons.find((i) => i.aliases.includes(word));
  if (!icon || (solid && !icon.solid)) return null;
  return solid ? { name: icon.name, variant: 'solid', solid: icon.solid } : { name: icon.name, variant: 'outline', path: icon.path };
}
