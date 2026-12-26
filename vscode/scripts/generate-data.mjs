// Builds vscode/data/ristrel.json from the library sources, so the extension cannot describe
// a name the package does not have. Run it with `npm run data -w vscode`; a test fails when the file is stale.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { surfaceGroups } from '../../scripts/surface.js';
import { properties } from '../../scripts/variables.js';
import { tokens } from '../../scripts/contrast.js';
import { STATIC_UTILITIES, categorized } from '../../packages/ristrel/cli/utilities.js';
import { sources, optionalSources } from '../../scripts/build.js';

export const SITE = 'https://disgmetidev.github.io/ristrel/';
const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const listing = (folder) => readdirSync(new URL(folder, root)).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3)).sort();

// The site maps a Markdown source to a page. These are the same rules as web/src/pages.js.
const FORMS = { 'forms-range': 'range', 'forms-group': 'input-group', 'forms-float': 'floating-labels', 'forms-overview': 'overview', 'forms-text': 'text-fields', 'forms-select': 'select', 'forms-choices': 'checks-and-radios', 'forms-layout': 'layout', 'forms-validation': 'validation' };
const NOT_PAGES = ['home', 'examples', 'form-index'];
const componentPage = (name) => (name === 'layout' ? 'docs/page-and-sections.html' : name === 'utilities' ? 'docs/utilities.html' : `components/${name}.html`);
const sitePage = (name) => (FORMS[name] ? `forms/${FORMS[name]}.html` : `docs/${name}.html`);
const PRIMARY = ['layout', 'form'];
const slugOf = (text) => text.toLowerCase().replaceAll(' ', '-');

function documents() {
  const component = listing('docs/components/').map((name) => ({ name, path: `docs/components/${name}.md`, page: componentPage(name) }));
  const site = listing('docs/site/').filter((name) => !NOT_PAGES.includes(name)).map((name) => ({ name, path: `docs/site/${name}.md`, page: sitePage(name) }));
  return [...component, ...site].map((doc) => {
    const text = read(doc.path);
    return { ...doc, text, title: text.match(/^# (.+)$/m)[1] };
  });
}

// Paragraphs outside code blocks, links reduced to their text.
function paragraphs(text) {
  const prose = text.replace(/```[\s\S]*?```/g, '');
  return prose.split(/\n{2,}/).map((block) => block.trim()).filter((block) => block && !/^(#|\||Example:)/.test(block))
    .flatMap((block) => block.split(/\n(?=- )/).map((item) => item.replace(/^- /, '')))
    .map((block) => block.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s*\n\s*/g, ' '));
}

// The sentence that names the symbol inside a code span: `rl-x`, `div.rl-x`, `ol.rl-row.rl-x`.
const sentences = (paragraph) => paragraph.split(/(?<=[.;])\s+(?=[A-Z`])/);
const names = (symbol, sentence) => new RegExp(`\`[^\`]*(?<![\\w-])${symbol}(?![\\w-])[^\`]*\``).test(sentence);

// First sentence that names the symbol, the component pages before the site pages.
function describe(docs, symbol) {
  for (const doc of docs) {
    for (const paragraph of paragraphs(doc.text)) {
      const found = sentences(paragraph).find((sentence) => names(symbol, sentence));
      if (found) return { doc, text: found.trim() };
    }
  }
  return null;
}

// Values each data attribute takes, read from the selectors that style it.
function attributeValues(name) {
  const css = [...sources, ...optionalSources].map((path) => read(`packages/ristrel/${path}`)).join('\n');
  return [...new Set([...css.matchAll(new RegExp(`\\[${name}~?="([^"]+)"\\]`, 'g'))].map((m) => m[1]))].sort();
}

export function build() {
  const docs = documents();
  const groups = surfaceGroups();
  // Layout and Form name the shared classes (row, stack, label); the other pages come after them.
  const first = (doc) => (PRIMARY.includes(doc.name) ? 0 : doc.path.includes('/components/') ? 1 : 2);
  const ranked = [...docs].sort((a, b) => first(a) - first(b));
  const utility = categorized(tokens());

  const components = groups['Component and layout classes'].map((name) => {
    const hit = describe(ranked, name);
    return { name, kind: 'component', text: hit?.text ?? '', title: hit?.doc.title ?? '', page: hit?.doc.page ?? '' };
  });
  const utilities = [...utility].map(([name, { category, declaration }]) => ({
    name, kind: 'utility', category, declaration, static: STATIC_UTILITIES.includes(name), page: `docs/utilities-${slugOf(category)}.html`,
  }));
  const attributes = groups['Data attributes'].map((name) => {
    const hit = describe(ranked, name);
    return { name, values: attributeValues(name), text: hit?.text ?? '', title: hit?.doc.title ?? '', page: hit?.doc.page ?? '' };
  });
  const props = properties().map(({ name, level, effect, value }) => ({ name, level, effect, value }));
  const pages = docs.map(({ title, page }) => ({ title, page })).sort((a, b) => a.title.localeCompare(b.title));
  const examples = readdirSync(new URL('docs/examples/', root)).filter((file) => file.endsWith('.html')).map((file) => file.slice(0, -5)).sort();

  return {
    ristrel: JSON.parse(read('packages/ristrel/package.json')).version,
    site: SITE,
    classes: [...components, ...utilities],
    attributes,
    properties: props,
    pages,
    examples,
    packageExamples: readdirSync(new URL('packages/ristrel/examples/', root)).filter((file) => file.endsWith('.html')).map((file) => file.slice(0, -5)).sort(),
  };
}

// The icons: names, tags and paths come from the built icon package; the class, the sizes and the custom
// properties are read from its stylesheet.
export function buildIcons() {
  const built = new URL('packages/ristrel-icons/dist/icons.json', root);
  if (!existsSync(built)) throw new Error('run: node packages/ristrel-icons/scripts/build.mjs');
  const data = JSON.parse(readFileSync(built, 'utf8'));
  const css = read('packages/ristrel-icons/css/icons.css');
  const sizes = [...css.matchAll(/\[data-rl-size="([^"]+)"\]/g)].map((m) => m[1]);
  const strokes = [...css.matchAll(/\[data-rl-stroke="([^"]+)"\]/g)].map((m) => m[1]);
  const defaults = Object.fromEntries([...css.matchAll(/var\((--rl-icon-[a-z]+), ([^)]+)\)/g)].map((m) => [m[1], m[2]]));
  const summary = css.match(/^\/\* (.+?) \*\//)[1];
  return {
    version: data.version,
    site: SITE,
    categories: data.categories,
    former: data.former,
    icons: data.icons.map(({ name, category, tags, aliases, export: exported, path, solid }) => ({ name, category, tags, aliases, export: exported, path, ...(solid ? { solid } : {}) })),
    classes: [{ name: 'rl-icon', kind: 'component', package: 'icons', text: summary, title: 'Using icons', page: 'docs/icons.html' }],
    attributes: [
      { name: 'data-rl-size', values: [...new Set(sizes)].sort(), text: 'Icon size: sm, md, lg and xl are 16, 20, 24 and 32 px, and text is the size of the surrounding text.', title: 'Using icons', page: 'docs/icons.html' },
      { name: 'data-rl-stroke', values: strokes, text: 'Line of an icon: thin is 1 and bold is 2, in units of its 24 unit grid. Without it, 1.5.', title: 'Using icons', page: 'docs/icons.html' }],
    properties: [
      { name: '--rl-icon-size', level: 'icons', effect: 'Width and height of an icon', value: defaults['--rl-icon-size'] },
      { name: '--rl-icon-stroke', level: 'icons', effect: 'Stroke width of an icon, in units of its 24 unit grid', value: defaults['--rl-icon-stroke'] },
    ],
  };
}

// Two groups of snippets are not written by hand. The components of an application and of a stage come from the first code of their page,
// which the site tests run; the whole pages come from the recipes, without the notice and the scripts of the demonstration.
const FROM_DOCS = [
  ['rl:stage', 'stage', 0, 'Blocks placed in twelve columns by a template'], ['rl:stage-cells', 'stage', 1, 'Blocks placed by hand, one over the other'],
  ['rl:marquee', 'marquee', 0, 'A moving line with its pause'], ['rl:case', 'case-study', 0, 'A case study: cover, facts, gallery and the next project'],
  ['rl:motion', 'scroll-motion', 0, 'Blocks that enter as the page is scrolled'], ['rl:scene', 'scroll-motion', 1, 'A picture that stays while the text passes'],
  ['rl:sequence', 'scroll-motion', 2, 'Parts that enter in order'], ['rl:split-text', 'motion-module', 0, 'A title that enters by letters or words'],
  ['rl:command', 'command', 0, 'A command palette'], ['rl:combobox', 'combobox', 0, 'A list that can be searched'],
  ['rl:datepicker', 'datepicker', 0, 'A date with a calendar'], ['rl:date-range', 'datepicker', 1, 'Two dates with one calendar'],
  ['rl:data-table', 'data-table', 0, 'A table that sorts, filters and has pages'], ['rl:kanban', 'kanban', 0, 'A board of cards in columns'],
  ['rl:tree', 'tree', 0, 'A tree of folders or pages'], ['rl:split-pane', 'split-pane', 0, 'Two panels with a line that moves'],
  ['rl:stepper', 'stepper', 0, 'A form in steps'],
];
const RECIPES = ['studio', 'kinetic', 'scrollstory', 'taskboard', 'inbox', 'booking-admin'];
const literal = (text) => text.replace(/[\\$}]/g, '\\$&').split('\n');

function page(html) {
  return html
    .replace(/<aside class="rl-notice" aria-label="Simulation">[\s\S]*?<\/aside>\n/, '')
    .replace(/^ *<!-- Everything on this page is sample[^\n]*\n/m, '')
    .replace(/^ *<link rel="icon" href="data:,">\n/m, '')
    .replace(/^ *<script(?: type="module")? src="(?:theme|simulation)\.js"><\/script>\n/gm, '')
    .replace(/ data-(?:sim[a-z-]*|rl-sample)(?:="[^"]*")?/g, '')
    // The photographs are files of the repository: each one gives its place to a placeholder with the same description.
    .replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/g, (_, alt) => `<div class="rl-placeholder" role="img" aria-label="${alt}"></div>`)
    .trim();
}

export function buildSnippets(current = JSON.parse(read('vscode/snippets/ristrel.json'))) {
  const made = FROM_DOCS.map(([prefix, doc, at, description]) => {
    const block = [...read(`docs/components/${doc}.md`).matchAll(/```html\n([\s\S]*?)\n```/g)][at][1];
    return [`Ristrel ${prefix.slice(3)}`, { prefix, description, body: literal(block) }];
  });
  const pages = RECIPES.map((name) => {
    const html = read(`docs/recipes/${name}.html`);
    return [`Ristrel recipe ${name}`, { prefix: `rl:recipe-${name}`, description: html.match(/<meta name="description" content="([^"]+)"/)[1], body: literal(page(html)) }];
  });
  const names = new Set([...made, ...pages].map(([name]) => name));
  return Object.fromEntries([...Object.entries(current).filter(([name]) => !names.has(name)), ...made, ...pages]);
}
export const renderSnippets = () => `${JSON.stringify(buildSnippets(), null, 2)}\n`;

export const renderIcons = () => `${JSON.stringify(buildIcons(), null, 1)}\n`;

export const render = () => `${JSON.stringify(build(), null, 1)}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../data/ristrel.json', import.meta.url), render());
  writeFileSync(new URL('../data/icons.json', import.meta.url), renderIcons());
  writeFileSync(new URL('../snippets/ristrel.json', import.meta.url), renderSnippets());
}
