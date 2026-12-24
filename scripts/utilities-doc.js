// Rewrites the part of docs/components/utilities.md that lists the classes, from the generator and the static file.
import { readFileSync } from 'node:fs';
import { writeText } from './write.js';
import { categorized, MEDIA, STATIC_UTILITIES } from '../packages/ristrel/cli/utilities.js';

const root = new URL('../', import.meta.url);
const START = '<!-- utilities:start -->';
const END = '<!-- utilities:end -->';

export function utilitiesTable() {
  const tokens = JSON.parse(readFileSync(new URL('packages/ristrel/tokens/tokens.json', root), 'utf8'));
  const list = categorized(tokens);
  const shipped = new Set(STATIC_UTILITIES);
  // One row per category and declaration property, the classes in the order the generator writes them.
  const rows = new Map();
  for (const [name, { category, declaration }] of list) {
    const key = `${category}: \`${MEDIA[name] ? `display, ${MEDIA[name]}` : declaration.split(':')[0]}\``;
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key).push(name);
  }
  const groups = new Set([...list.values()].map((v) => v.category)).size;
  const lines = [...rows].map(([key, names]) => {
    const count = names.filter((n) => shipped.has(n)).length;
    const where = count === names.length ? 'all' : count ? 'some' : 'on demand';
    return `| ${names.map((n) => `\`${n}\``).join(', ')} | ${key} | ${where} |`;
  });
  return `${list.size} classes in ${groups} groups. The first column lists every class that sets the property in the second. The last column says whether ristrel-utilities.min.css holds it: ${STATIC_UTILITIES.length} classes ship in the file, the CLI writes the others when a project uses them. The rl-hide classes are the only ones that depend on the viewport: they use a media query, not a container, so the same class means the same width everywhere.

| Classes | Property | In \`ristrel-utilities.min.css\` |
|---|---|---|
${lines.join('\n')}`;
}

export function writeUtilitiesDoc() {
  const file = new URL('docs/components/utilities.md', root);
  const text = readFileSync(file, 'utf8');
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < 0) throw new Error('docs/components/utilities.md has no utilities markers');
  writeText(file, `${text.slice(0, start + START.length)}\n${utilitiesTable()}\n${text.slice(end)}`);
}
