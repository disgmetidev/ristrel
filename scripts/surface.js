// Lists every public name from the sources, so SURFACE.md cannot fall behind.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sources, optionalSources } from './build.js';
import { properties } from './variables.js';
import { tokens } from './contrast.js';
import { categorized, STATIC_UTILITIES } from '../packages/ristrel/cli/utilities.js';

const read = (path) => readFileSync(new URL(`../packages/ristrel/${path}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// The script reads data-rl-message as dataset.rlMessage, so the literal name never appears in it.
const datasetNames = (text) => unique(text, /dataset\.rl([A-Z]\w*)/g).map((name) => `data-rl-${name.replace(/[A-Z]/g, (letter, i) => (i ? '-' : '') + letter.toLowerCase())}`);
const unique = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((m) => m[1]))].sort();

export function surfaceGroups() {
  const css = [...sources, ...optionalSources].map(read).join('\n');
  const behavior = readdirSync(new URL('../packages/ristrel/behavior/', import.meta.url)).filter((file) => file.endsWith('.js')).map((file) => read(`behavior/${file}`)).join('\n');
  const exported = (file) => [...read(`behavior/${file}.js`).matchAll(/^export (?:(?:async )?function|const) (\w+)|^export \{ ([^}]*) \}/gm)].flatMap((m) => (m[1] ? [m[1]] : m[2].split(', ')));
  const classes = unique(css.match(/[^{};]+(?=\{)/g).join(' '), /\.(rl-[a-z-]+)/g);
  return {
    'Component and layout classes': classes,
    'Utility classes': [...categorized(tokens()).keys()],
    'Data attributes': [...new Set([...unique(`${css}\n${behavior}`, /(data-rl-[a-z]+(?:-[a-z]+)*)/g), ...datasetNames(behavior)])].sort(),
    'Custom properties': properties().map(({ name }) => name).sort(),
    'Exported functions': [...new Set(['index', 'apps', 'motion'].flatMap(exported))].sort(),
    'CLI commands': ['ristrel check', 'ristrel utilities'],
  };
}

export function renderSurface() {
  const groups = surfaceGroups();
  const summary = Object.entries(groups).map(([name, list]) => `| ${name} | ${list.length} |`).join('\n');
  const detail = Object.entries(groups).map(([name, list]) => `## ${name}\n\n${list.map((item) => `\`${item}\``).join(', ')}\n`).join('\n');
  return `# Public surface

${STATIC_UTILITIES.length} utility classes ship in ristrel-utilities.min.css and in ristrel-all.min.css; the others exist only when the CLI generates them.

| Group | Names |
|---|---:|
${summary}

${detail}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../docs/internal/SURFACE.md', import.meta.url), renderSurface());
}
