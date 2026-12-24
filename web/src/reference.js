// Pages whose facts come from the built stylesheet, the tokens, the generator and the registry of custom
// properties. The prose around the facts is in docs/site/*.md; every number and every table is written here
// from the source, so a page cannot say something the library does not do.
import { gzipSync } from 'node:zlib';
import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { read } from '../lib/sources.js';
import { properties } from '../../scripts/variables.js';
import { utilities, categorized, CATEGORIES, utilityCss, STATIC_UTILITIES } from '../../packages/ristrel/cli/utilities.js';
import { RTL_CHECKS } from './rtl-checks.js';

const gz = (text) => gzipSync(text, { level: 9 }).length;
const num = (n) => n.toLocaleString('en-US');
const code = (text) => `\`${text}\``;
const cell = (text) => String(text).replaceAll('|', '\\|');
const md = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n');
const fence = (language, text) => `\`\`\`${language}\n${text.trim()}\n\`\`\``;

// A small reader of the stylesheet: nested blocks, from the text between a pair of braces.
function blocks(text) {
  const out = [];
  let depth = 0;
  let start = 0;
  let head = '';
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '{') {
      if (depth === 0) { head = text.slice(start, i).split(';').pop().trim(); start = i + 1; }
      depth += 1;
    } else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) { out.push({ head, body: text.slice(start, i) }); start = i + 1; }
    }
  }
  return out;
}
const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

// Every rule with the at-rules around it, in the order of the file.
function rules(css) {
  const found = [];
  const walk = (text, context) => {
    for (const { head, body } of blocks(text)) {
      if (head.startsWith('@layer') || head.startsWith('@container') || head.startsWith('@media')) walk(body, [...context, head]);
      else found.push({ selector: head, body: body.trim(), context });
    }
  };
  walk(withoutComments(css), []);
  return found;
}

const full = () => read('packages/ristrel/dist/ristrel.css');
const minified = () => read('packages/ristrel/dist/ristrel.min.css');
// Split a selector list at its top-level commas; :is(a, b) stays whole.
function selectors(selector) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < selector.length; i += 1) {
    if ('([' .includes(selector[i])) depth += 1;
    else if (')]'.includes(selector[i])) depth -= 1;
    else if (selector[i] === ',' && depth === 0) { out.push(selector.slice(from, i).trim()); from = i + 1; }
  }
  out.push(selector.slice(from).trim());
  return out;
}

function facts() {
  const all = rules(full());
  const containerRules = all.filter((r) => r.context.some((c) => c.startsWith('@container')));
  const containers = all.filter((r) => /container-type\s*:/.test(r.body)).map((r) => ({ selector: r.selector, type: r.body.match(/container-type\s*:\s*([^;]+)/)[1].trim() }));
  return { all, containerRules, containers };
}

function queries() {
  const { containerRules } = facts();
  const byCondition = new Map();
  for (const r of containerRules) {
    const condition = r.context.find((c) => c.startsWith('@container')).replace('@container', '').trim();
    byCondition.set(condition, [...(byCondition.get(condition) ?? []), ...selectors(r.selector)]);
  }
  return byCondition;
}

const classOf = (selector) => selector.match(/^\.[\w-]+/)?.[0].slice(1) ?? selector;

function propertyTable(prefixes) {
  const rows = properties().filter((p) => prefixes.some((prefix) => p.name === `--rl-${prefix}` || p.name.startsWith(`--rl-${prefix}-`)));
  if (!rows.length) throw new Error(`no custom properties for ${prefixes}`);
  return md(['Property', 'Default', 'Effect'], rows.map((p) => [code(p.name), code(p.value), p.effect]));
}

function levelsTable() {
  const setOn = { primitive: '`:root`', semantic: '`:root`, or any element', component: 'Any element' };
  const rows = ['primitive', 'semantic', 'component'].map((level) => {
    const own = properties().filter((p) => p.level === level);
    return [level[0].toUpperCase() + level.slice(1), own.length, own.slice(0, 3).map((p) => code(p.name)).join(', '), setOn[level]];
  });
  return md(['Level', 'Properties', 'Examples', 'Set it on'], rows);
}

function sizesTable(tokens) {
  const value = (name) => properties().find((p) => p.name === name)?.value;
  const rows = [['body', '--rl-body-size'], ['h1', '--rl-h1-size'], ['h2', '--rl-h2-size'], ['h3', '--rl-h3-size']].map(([element, property]) => {
    const step = value(property).match(/--rl-text-(\w+)/)[1];
    return [code(element), code(property), code(value(property)), tokens.text[step]];
  });
  return md(['Element', 'Property', 'Default', 'Size'], rows);
}

function scalesTable(tokens) {
  const group = (name, label) => md([label, 'Value'], Object.entries(tokens[name]).map(([n, v]) => [code(`--rl-${name}-${n}`), code(v)]));
  return [group('text', 'Size'), group('weight', 'Weight'), group('leading', 'Line height'), group('measure', 'Measure')].join('\n\n');
}

function layersFacts() {
  const css = withoutComments(full());
  const order = css.match(/@layer\s+([\w.,\s]+);/)[1].split(',').map((s) => s.trim());
  const min = blocks(minified());
  const sizeOf = (layer) => min.filter((b) => b.head === `@layer ${layer}`).map((b) => gz(`@layer ${layer}{${b.body}}`)).reduce((a, b) => a + b, 0);
  const inLayer = (layer) => rules(full()).filter((r) => r.context[0] === `@layer ${layer}`);
  return { order, sizeOf, inLayer };
}

function holds(layer, rs) {
  if (layer === 'rl.tokens') return `${num(rs.flatMap((r) => r.body.match(/--rl-[\w-]+(?=\s*:)/g) ?? []).length)} custom properties, written from tokens.json`;
  if (layer === 'rl.reset') return 'Element selectors: box sizing, color scheme, `body`, `h1` to `h3`, `p`, `a`, `nav`, the focus ring';
  if (layer === 'rl.utilities') return 'The `hidden` attribute rule';
  return [...new Set(rs.flatMap((r) => selectors(r.selector)).map(classOf).filter((n) => /^rl-/.test(n)))].map(code).join(', ');
}

function layersPage() {
  const { order, inLayer } = layersFacts();
  const rows = order.map((layer) => [code(layer), holds(layer, inLayer(layer)), inLayer(layer).length]);
  const important = (minified().match(/!important/g) ?? []).length;
  const zs = facts().all.filter((r) => /z-index\s*:/.test(r.body)).map((r) => [code(r.selector.replace(/\s+/g, ' ')), code(r.body.match(/z-index\s*:\s*([^;]+)/)[1].trim())]);
  const layerProperty = properties().find((p) => p.name === '--rl-layer-skip');
  return {
    order: fence('css', `@layer ${order.join(', ')};`),
    holds: md(['Layer', 'Holds', 'Rules'], rows),
    important: important === 0 ? 'The stylesheet contains no `!important`.' : `The stylesheet contains ${important} uses of \`!important\`.`,
    stacking: zs.length
      ? `${md(['Selector', 'z-index'], zs)}\n\nThat is every \`z-index\` in the stylesheet. ${layerProperty ? `\`--rl-layer-skip\` defaults to \`${layerProperty.value}\`.` : ''}`
      : 'The stylesheet sets no `z-index`.',
  };
}

function mediaTable() {
  const { all } = facts();
  const counts = new Map();
  for (const r of all) for (const c of r.context.filter((x) => x.startsWith('@media'))) counts.set(c.replace('@media', '').trim(), [...(counts.get(c.replace('@media', '').trim()) ?? []), r.selector]);
  if (!counts.size) return 'The stylesheet contains no media query.';
  const widths = [...counts.keys()].filter((c) => /width|height/.test(c));
  const table = md(['Condition', 'Rules', 'Selectors'], [...counts].map(([c, s]) => [code(c), s.length, [...new Set(s)].map((x) => code(x.replace(/\s+/g, ' '))).join(', ')]));
  return `${table}\n\n${widths.length ? 'Some of these read the size of the window.' : 'None of them reads the size of the window.'}`;
}

function optimizeFacts() {
  const file = (name) => read(`packages/ristrel/dist/${name}`);
  const rows = ['ristrel.css', 'ristrel.min.css', 'ristrel-utilities.min.css', 'ristrel-primitives.min.css', 'ristrel-columns.min.css', 'ristrel-labels.min.css', 'ristrel-surfaces.min.css', 'ristrel-overlay.min.css', 'ristrel-patterns.min.css', 'ristrel-extras.min.css', 'ristrel-screens.min.css', 'ristrel-interactive.min.css', 'ristrel-motion.min.css', 'ristrel-themes.min.css'].map((name) => [code(name), num(Buffer.byteLength(file(name))), num(gz(file(name)))]);
  const bundle = (source) => {
    const out = buildSync({ stdin: { contents: source, resolveDir: fileURLToPath(new URL('../../packages/ristrel/behavior/', import.meta.url)), loader: 'js' }, bundle: true, minify: true, write: false, format: 'esm' });
    return gz(out.outputFiles[0].text);
  };
  const parts = [['init', "import { init } from './index.js'; init(document);"], ['initTabs', "import { initTabs } from './index.js'; initTabs(document);"], ['initValidation', "import { initValidation } from './index.js'; initValidation(document);"], ['initInvokers', "import { initInvokers } from './index.js'; initInvokers(document);"], ['initScroll', "import { initScroll } from './index.js'; initScroll(document);"], ['toast', "import { toast } from './index.js'; toast('Saved');"]];
  const script = md(['Import', 'Bundled, minified, gzip bytes'], parts.map(([name, source]) => [code(`import { ${name} }`), num(bundle(source))]));
  return { files: md(['File', 'Bytes', 'Gzip bytes'], rows), script: `Each function bundled alone with a bundler that drops what is not imported (esbuild):\n\n${script}` };
}

const NOTES = {
  Display: { text: 'Set how an element takes part in the layout. `rl-d-grid` is the display; the component `rl-grid` is the grid of equal columns.', example: '<div class="rl-d-flex rl-gap-3">\n  <span>Orders</span>\n  <span>Invoices</span>\n</div>', after: 'A utility is in the last layer, so it also wins over the `hidden` attribute. Do not set both on one element.' },
  Flex: { text: 'Direction, wrapping, growth and alignment of a flex line. Put `rl-d-flex` or `rl-d-inline-flex` on the container first. `rl-row` is already a wrapping flex line.', example: '<div class="rl-d-flex rl-flex-wrap rl-justify-between rl-items-center rl-gap-3">\n  <p>Order 2041</p>\n  <button class="rl-button" type="button">Open</button>\n</div>' },
  Float: { text: 'Float an element to the start or end of its line. The side follows the writing direction.', example: '<div class="rl-clearfix">\n  <p class="rl-float-start rl-p-3">Note</p>\n  <p>The text wraps around the note.</p>\n</div>', after: 'Use [Clearfix](helpers-clearfix.md) on the box that holds a float.' },
  Sizing: { text: 'Width and height in logical terms: `inline-size` runs along the line, `block-size` across it. The two measures are the ones of the tokens.', example: '<p class="rl-max-w-prose">A line of text no longer than the reading measure.</p>' },
  Borders: { text: 'One line on any side in the line color, and the two corners of the tokens. The sides are logical: start and end follow the writing direction.', example: '<p class="rl-border-block-end rl-p-3">A heading line under the text.</p>' },
  Shadows: { text: 'One flat shadow: a line of the line color offset below the box, in the manner of the heavy bottom border of a field. There is no blur.', example: '<p class="rl-shadow rl-p-3">A raised block.</p>' },
  Opacity: { text: 'Three levels. Text at 50 percent opacity may fall below the contrast the page needs; check it.', example: '<p class="rl-opacity-50">Faded text</p>' },
  Overflow: { text: 'What happens to content larger than its box. `rl-overflow-x-auto` makes a wide table scroll inside its box; give the box a name and `tabindex="0"` so it can be reached with the keyboard.', example: '<div class="rl-overflow-x-auto" tabindex="0" role="region" aria-label="Wide content">\n  <p class="rl-text-nowrap">A line that is longer than the box that holds it keeps its length and scrolls.</p>\n</div>' },
  Position: { text: 'The `position` property and one inset. An absolutely positioned element is placed against the nearest positioned ancestor.', example: '<div class="rl-position-relative rl-p-6">\n  <span class="rl-position-absolute rl-inset-0"></span>\n  <p>Content</p>\n</div>' },
  Interactions: { text: 'Pointer and selection behavior. `rl-pointer-none` makes an element ignore the pointer only; it stays focusable and is not disabled for the keyboard.', example: '<p class="rl-select-all">ORD-2041-N</p>' },
  'Object fit': { text: 'How an image or video fills its own box when the box has a different shape. See [Ratio](helpers-ratio.md) for a box with a set shape.', example: '<img class="rl-fit-cover rl-w-full" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 3\'%3E%3Crect width=\'4\' height=\'3\' fill=\'%2355737a\'/%3E%3C/svg%3E" width="400" height="300" alt="Stacked boards">' },
  'Vertical align': { text: 'Vertical alignment of inline and table cell content.', example: '<p>Text <img class="rl-valign-middle" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\'%3E%3Crect width=\'16\' height=\'16\' fill=\'%2355737a\'/%3E%3C/svg%3E" width="16" height="16" alt="Boards"> beside a picture.</p>' },
  Visibility: { text: '`rl-invisible` hides an element and keeps its space, from sight and from assistive technology. `rl-visually-hidden` hides it on screen only; see [Visually hidden](helpers-hidden.md).', example: '<p class="rl-invisible">Kept in the layout, not shown.</p>' },
  'Z-index': { text: 'The library has one layer above the page: the skip link, at the value of `--rl-layer-skip`. Both classes follow the tokens.', example: '<div class="rl-position-relative rl-z-skip">Above the page</div>' },
  Colors: { text: 'Text colors from the roles. A link takes the color of the class, because the utilities are in the last layer. The accent is not offered as a text color: it is the color of links and of the current item.', example: '<p>A <a class="rl-text-ink" href="#">link in the ink color</a> and <span class="rl-text-alert">an alert</span>.</p>', after: '`rl-muted` is the secondary text color.' },
  Background: { text: 'Fills from the surfaces. Text on a fill keeps its contrast only with the pairs the library measures: ink on ground, plane and raised.', example: '<p class="rl-bg-plane rl-p-3">Text on the plane surface.</p>' },
};

function utilityPages(tokens) {
  const list = utilities(tokens);
  const space = ['0', ...Object.keys(tokens.space)];
  const spacing = `Every step of the spacing scale in \`tokens.json\` has three classes. Generate the ones a project uses with the command in [Utilities generator](utilities.md).

${md(['Step', 'Value', 'Gap', 'Margin above', 'Padding'], space.map((s) => [s, s === '0' ? '0' : tokens.space[s], code(`rl-gap-${s}`), code(`rl-mbs-${s}`), code(`rl-p-${s}`)]))}

The steps above 0 also have classes for one direction: \`rl-gap-x-N\` and \`rl-gap-y-N\` for the column and row gap, \`rl-mbe-N\` for the margin below, \`rl-px-N\` and \`rl-py-N\` for the padding along and across.

${md(['Class', 'Declaration'], [...categorized(tokens)].filter(([, v]) => v.category === 'Spacing').map(([n, v]) => [code(n), code(v.declaration)]))}`;
  const text = `The size classes change the font size only. Use a heading element for a heading.

${md(['Class', 'Declaration', 'Size'], Object.keys(tokens.text).map((s) => [code(`rl-text-${s}`), code(list.get(`rl-text-${s}`)), tokens.text[s]]))}

Alignment, weight, leading and wrapping:

${md(['Class', 'Declaration'], [...categorized(tokens)].filter(([n, v]) => v.category === 'Text' && !/^rl-text-(sm|md|lg|xl|2xl)$/.test(n)).map(([n, v]) => [code(n), code(v.declaration)]))}`;
  const staticFile = read('packages/ristrel/dist/ristrel-utilities.min.css');
  const staticPage = `The package ships ${STATIC_UTILITIES.length} utility classes in \`ristrel-utilities.min.css\`, the ones the examples use. It is ${num(Buffer.byteLength(staticFile))} bytes, ${num(gz(staticFile))} gzip. Any other utility is written by the generator.

${md(['Class', 'Declaration'], STATIC_UTILITIES.map((n) => [code(n), code(list.get(n))]))}

The file in full:

${fence('css', utilityCss(tokens, STATIC_UTILITIES))}

Import it after the stylesheet:

${fence('js', "import '@disgmetidev/ristrel/css/min';\nimport '@disgmetidev/ristrel/utilities.css';")}

A project that uses other classes generates its own file; see [Utilities generator](utilities.md). There are ${list.size} utility classes in all.`;
  const groups = Object.fromEntries(CATEGORIES.filter((c) => !['Spacing', 'Text'].includes(c)).map((category) => {
    const rows = [...categorized(tokens)].filter(([, v]) => v.category === category);
    const note = NOTES[category];
    const body = `${note.text}

${md(['Class', 'Declaration'], rows.map(([n, v]) => [code(n), code(v.declaration)]))}

${fence('html', note.example)}${note.after ? `\n\n${note.after}` : ''}

All of these are generated on demand; see [Utilities generator](utilities.md).`;
    return [category, body];
  }));
  return { spacing, text, staticPage, groups };
}

const rtlChecks = () => RTL_CHECKS.map((c) => `- ${c.description}`).join('\n');

// The values the Markdown sources ask for, by name.
export function values(tokens) {
  const { holds: layerHolds, order, important, stacking } = layersPage();
  const q = queries();
  const { containers } = facts();
  const hiddenRule = rules(full()).filter((r) => r.selector.startsWith('[hidden]')).map((r) => `${r.selector} { ${r.body} }`).join('\n');
  const optimize = optimizeFacts();
  const { sizeOf, order: layerOrder } = layersFacts();
  const formWidth = [...q].find(([, s]) => s.some((x) => x.startsWith('.rl-form')))[0].match(/[\d.]+rem/)[0];
  return {
    levels: levelsTable(),
    files: optimize.files,
    script: optimize.script,
    layers: md(['Layer', 'Gzip bytes'], layerOrder.map((l) => [code(l), num(sizeOf(l))])),
    queries: md(['Condition', 'Selectors'], [...q].map(([c, s]) => [code(c), [...new Set(s)].map(code).join(', ')])),
    media: mediaTable(),
    containers: md(['Selector', 'container-type'], containers.map((c) => [code(c.selector), code(c.type)])),
    measured: md(['Rule', 'Condition', 'Measures'], [...q].flatMap(([c, s]) => [...new Set(s)].map((sel) => {
      const first = classOf(sel);
      const isContainer = containers.some((k) => k.selector === `.${first}`);
      return [code(sel), code(c), /[ >+~]/.test(sel.trim()) && isContainer ? code(`.${first}`) : `A container around ${code(`.${first}`)}`];
    }))),
    order,
    holds: layerHolds,
    important,
    stacking,
    'form-width': formWidth,
    fonts: md(['Property', 'Stack'], Object.entries(tokens.font).map(([n, v]) => [code(`--rl-font-${n}`), code(v)])),
    sizes: sizesTable(tokens),
    scales: scalesTable(tokens),
    base: fence('css', read('packages/ristrel/css/base.css')),
    'hidden-css': fence('css', utilityCss(tokens, ['rl-visually-hidden'])),
    'hidden-rule': fence('css', hiddenRule),
    checks: rtlChecks(),
    'static-count': String(STATIC_UTILITIES.length),
  };
}

export const propertiesFor = (prefixes) => propertyTable(prefixes);
export const utilityText = (tokens) => utilityPages(tokens);
