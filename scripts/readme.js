// The README of the repository and the one npm shows are the same file. README.md is the source: the build fills its generated
// blocks (badges, the example page, sizes, engines) and copies it to the package. Every link in it is absolute, because npm has no repository around it.
import { readFileSync } from 'node:fs';
import { writeText } from './write.js';
import { gzipSync } from 'node:zlib';

import { CATEGORIES, load } from '../packages/ristrel-icons/src/set.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const gz = (path) => gzipSync(readFileSync(new URL(`packages/ristrel/${path}`, root)), { level: 9 }).length;
const bytes = (n) => `${n.toLocaleString('en-US')} B`;
const version = () => JSON.parse(read('packages/ristrel/package.json')).version;

export const page = (v = version()) => read('web/src/page.html').replaceAll('{{version}}', v);

function badges() {
  const badge = (alt, src, href) => `<a href="${href}"><img src="${src}" alt="${alt}"></a>`;
  const kb = (gz('dist/ristrel-all.min.css') / 1000).toFixed(1);
  return `<p align="center">
${badge('Version on npm', 'https://img.shields.io/npm/v/@disgmetidev/ristrel?color=00616B', 'https://www.npmjs.com/package/@disgmetidev/ristrel')}
${badge(`All the CSS: ${kb} kB gzip`, `https://img.shields.io/badge/all%20the%20CSS-${kb}%20kB%20gzip-00616B`, 'https://github.com/disgmetidev/ristrel#size')}
${badge('MIT license', 'https://img.shields.io/badge/license-MIT-00616B', 'https://github.com/disgmetidev/ristrel/blob/main/LICENSE')}
</p>`;
}

// The whole behavior is the bundle that `npm run benchmark` makes and measures; the entry alone only imports the modules beside it.
function sizes() {
  const { ristrel } = JSON.parse(read('benchmarks/results/compare.json'));
  return `| What | gzip |
| --- | ---: |
| \`ristrel-all.min.css\`, every stylesheet in one file | ${bytes(gz('dist/ristrel-all.min.css'))} |
| \`ristrel.min.css\`, the core alone | ${bytes(gz('dist/ristrel.min.css'))} |
| The whole behavior, bundled and minified | ${bytes(ristrel.js.gzip)} |
| \`behavior/index.js\` alone, which imports the other modules | ${bytes(gz('behavior/index.js'))} |`;
}

// The versions that the last run of the engine matrix wrote (npm run test:engines).
export function engines() {
  const all = Object.values(JSON.parse(read('benchmarks/results/support.json')));
  const of = (name) => all.filter((e) => e.engine === name).map((e) => e.version).join(' and ');
  return `Tested in Edge (Chromium ${of('chromium')}), Firefox ${of('firefox')} and WebKit ${of('webkit')}, the builds of the last run of\n\`npm run test:engines\`. Older versions are not tested.`;
}

function icons() {
  const set = load();
  return `[![A sample of the icons](https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/icons.png)](https://disgmetidev.github.io/ristrel/icons/)

\`@disgmetidev/ristrel-icons\` has ${set.length} outline icons in ${CATEGORIES.length} categories, ${set.filter((i) => i.solid).length} of them with a solid variant, drawn for Ristrel on a 24 by 24 grid. They come as SVG files, a sprite and an ES module, and do not need the core package.`;
}

const blocks = { badges, icons, page: () => `\`\`\`html\n${page()}\`\`\``, sizes, engines };

export function fill(text) {
  for (const [name, write] of Object.entries(blocks)) {
    const [start, end] = [`<!-- ${name}:start -->`, `<!-- ${name}:end -->`];
    const from = text.indexOf(start);
    if (from < 0) continue;
    text = `${text.slice(0, from + start.length)}\n${write()}\n${text.slice(text.indexOf(end))}`;
  }
  return text;
}

export function writeReadme() {
  const guide = 'docs/getting-started.md';
  writeText(new URL(guide, root), fill(read(guide)));
  const text = fill(read('README.md'));
  writeText(new URL('README.md', root), text);
  writeText(new URL('packages/ristrel/README.md', root), text);
}
