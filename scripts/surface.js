// Lists every public name from the sources, so SURFACE.md cannot fall behind.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sources, optionalSources } from './build.js';
import { properties } from './variables.js';
import { tokens } from './contrast.js';
import { utilities, STATIC_UTILITIES } from '../packages/ristrel/cli/utilities.js';

const read = (path) => readFileSync(new URL(`../packages/ristrel/${path}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// The script reads data-rl-message as dataset.rlMessage, so the literal name never appears in it.
const datasetNames = (text) => unique(text, /dataset\.rl([A-Z]\w*)/g).map((name) => `data-rl-${name.replace(/[A-Z]/g, (letter, i) => (i ? '-' : '') + letter.toLowerCase())}`);
const unique = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((m) => m[1]))].sort();

export function surfaceGroups() {
  const css = [...sources, ...optionalSources].map(read).join('\n');
  const behavior = ['index', 'tabs', 'validation', 'invokers'].map((name) => read(`behavior/${name}.js`)).join('\n');
  const classes = unique(css.match(/[^{};]+(?=\{)/g).join(' '), /\.(rl-[a-z-]+)/g);
  return {
    'Component and layout classes': classes,
    'Utility classes': [...utilities(tokens()).keys()],
    'Data attributes': [...new Set([...unique(`${css}\n${behavior}`, /(data-rl-[a-z]+)/g), ...datasetNames(behavior)])].sort(),
    'Custom properties': properties().map(({ name }) => name).sort(),
    'Exported functions': unique(behavior, /export (?:function |\{ )(\w+)/g),
    'CLI commands': ['ristrel utilities'],
  };
}

export function renderSurface() {
  const groups = surfaceGroups();
  const summary = Object.entries(groups).map(([name, list]) => `| ${name} | ${list.length} |`).join('\n');
  const detail = Object.entries(groups).map(([name, list]) => `## ${name}\n\n${list.map((item) => `\`${item}\``).join(', ')}\n`).join('\n');
  return `# Public surface

${STATIC_UTILITIES.length} utility classes ship in ristrel-utilities.min.css and in ristrel-all.min.css; the others exist only when the CLI generates them.
Three utility classes ship in ristrel-utilities.min.css; the others exist only when the CLI generates them.

| Group | Names |
|---|---:|
${summary}

${detail}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../docs/internal/SURFACE.md', import.meta.url), renderSurface());
}
