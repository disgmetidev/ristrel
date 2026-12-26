// The one table of the files of the package: the name in dist, the path to import, the exact CDN address,
// the gzip weight of the build and what each file holds. Everything is read from package.json and dist/;
// only the one-line description of each file is written here, and a test checks that none is missing.
import { readFileSync } from 'node:fs';
import { writeText } from './write.js';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const pkgUrl = new URL('../packages/ristrel/', import.meta.url);
const read = (path) => readFileSync(new URL(path, pkgUrl));
export const NAME = '@disgmetidev/ristrel';

// What a file holds. The themes line counts the looks in tokens/themes.json.
const lookCount = () => Object.keys(JSON.parse(read('tokens/themes.json'))).length;
const CONTENTS = {
  'dist/ristrel.css': () => 'The core, not minified',
  'dist/ristrel.min.css': () => 'The core: tokens, base styles, layout and the components',
  'dist/ristrel-utilities.min.css': () => 'The static utility classes; the generator writes the rest',
  'dist/ristrel-primitives.min.css': () => 'Display type, band, rule, quote, avatar, ratio, grid options',
  'dist/ristrel-columns.min.css': () => 'Columns, spans, starts and order by size',
  'dist/ristrel-labels.min.css': () => 'Badge, pill, rating, icon',
  'dist/ristrel-surfaces.min.css': () => 'Surface, elevation, glass',
  'dist/ristrel-overlay.min.css': () => 'Media, overlay, scroll row',
  'dist/ristrel-patterns.min.css': () => 'Header, menu button, theme button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder',
  'dist/ristrel-extras.min.css': () => 'Toast, spinner, pagination, list group',
  'dist/ristrel-screens.min.css': () => 'Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes',
  'dist/ristrel-interactive.min.css': () => 'Navigation as a menu, dialog parts, close button, button group, tooltip, carousel, steps, notice tones',
  'dist/ristrel-motion.min.css': () => 'Hover effects, transitions, entry of blocks, dialogs, popovers and toasts, and reveal on scroll',
  'dist/ristrel-content.min.css': () => 'Titles of level four to six, quote, rule, meter, slider with a filled track, larger targets for a finger',
  'dist/ristrel-stage.min.css': () => 'Free composition: stage, templates of areas, cut bands, giant type, marquee, masks, bento, masonry, stacked cards, case study',
  'dist/ristrel-motion-scroll.min.css': () => 'Motion that follows the scroll: presets, parallax, pinned scene, reading progress, timed sequence',
  'dist/ristrel-apps.min.css': () => 'Command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue',
  'dist/ristrel-themes.min.css': () => `${lookCount()} looks and classic, set by data-rl-look`,
  'dist/ristrel-all.min.css': () => 'The core and the optional files above, in layer order, in one file',
  'behavior/index.js': () => 'The entry of the optional behavior: it imports the modules beside it',
  'tokens/tokens.json': () => 'The design tokens as JSON',
};

const gz = (path) => gzipSync(read(path), { level: 9 }).length;
const target = (entry) => (typeof entry === 'string' ? entry : entry.import?.default ?? entry.default).replace(/^\.\//, '');

// One row per file the package exports. The unminified optional files are in dist but are not exports.
export function fileRows(version = JSON.parse(read('package.json')).version) {
  const { exports } = JSON.parse(read('package.json'));
  const rows = [];
  for (const [key, entry] of Object.entries(exports)) {
    const path = target(entry);
    if (!/^(dist\/.+\.css|behavior\/index\.js|tokens\/tokens\.json)$/.test(path)) continue;
    const describe = CONTENTS[path];
    rows.push({
      key,
      path,
      file: path.split('/').pop(),
      importPath: `${NAME}${key.slice(1)}`,
      cdn: `https://cdn.jsdelivr.net/npm/${NAME}@${version}/${path}`,
      gzip: gz(path),
      contents: describe ? describe() : null,
    });
  }
  const order = Object.keys(CONTENTS);
  return rows.sort((a, b) => order.indexOf(a.path) - order.indexOf(b.path));
}

export const linkTag = (row) => `<link rel="stylesheet" href="${row.cdn}">`;

// The table written between the markers of the README and the guide.
export function filesMarkdown(version) {
  const rows = fileRows(version);
  const head = '| File | Import | CDN address | gzip | Holds |\n| --- | --- | --- | ---: | --- |';
  const body = rows.map((r) => `| \`${r.path}\` | \`${r.importPath}\` | \`${r.cdn}\` | ${r.gzip.toLocaleString('en-US')} B | ${r.contents} |`);
  return `${head}\n${body.join('\n')}`;
}

export const MARKERS = ['<!-- files:start -->', '<!-- files:end -->'];
export const TARGETS = ['README.md', 'docs/getting-started.md'];

export function withTable(text, version) {
  const [start, end] = MARKERS;
  const from = text.indexOf(start);
  const to = text.indexOf(end);
  if (from < 0 || to < from) throw new Error(`the markers ${start} and ${end} are missing`);
  return `${text.slice(0, from + start.length)}\n\n${filesMarkdown(version)}\n\n${text.slice(to)}`;
}

export function writeTables() {
  const { version } = JSON.parse(read('package.json'));
  for (const target of TARGETS) {
    const url = new URL(`../${target}`, import.meta.url);
    writeText(url, withTable(readFileSync(url, 'utf8'), version));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeTables();

// Every jsDelivr or unpkg address in a text, checked against the files that npm would pack.
// `packed` maps a package name to { version, paths }. A version written as an editor placeholder ("${1:0.3.1}") is not checked.
export function cdnProblems(text, packed) {
  const problems = [];
  const address = /(?:cdn\.jsdelivr\.net\/npm|unpkg\.com)\/(@[\w-]+\/[\w-]+)@([^/\s"'`<>]+)\/([^\s"'`<>)\\]+)/g;
  for (const [, name, version, path] of text.matchAll(address)) {
    const own = packed[name];
    if (!own) { problems.push(`${name} is not a package of this repository`); continue; }
    if (!version.includes('${') && version !== own.version) problems.push(`${name}@${version} is not the current version ${own.version}`);
    if (!own.paths.includes(path)) problems.push(`${name}: ${path} is not in the package`);
  }
  return problems;
}
