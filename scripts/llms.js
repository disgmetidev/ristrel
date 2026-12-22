// Writes llms.txt, llms-full.txt and AGENTS.md from what the package ships: the stylesheets, tokens/properties.json, tokens/themes.json,
// the table of files and tokens/vocabulary.json. The names and the values come from the CSS; only the one-line purpose of each class and
// attribute (vocabulary.json) and the rules below are written by hand, and a test fails when a name has no purpose or a purpose has no name.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadVocabulary } from '../packages/ristrel/cli/check.js';
import { fileRows, NAME } from './files.js';

const pkg = new URL('../packages/ristrel/', import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, pkg), 'utf8'));
export const SITE = 'https://disgmetidev.github.io/ristrel/';

// ---- what the package exposes ----
export function vocabulary() {
  const css = loadVocabulary();
  const described = readJson('tokens/vocabulary.json');
  const properties = readJson('tokens/properties.json');
  const themes = readJson('tokens/themes.json');
  const attributes = [...css.values.keys()].sort();
  return {
    version: css.version,
    classes: [...css.classes].sort(),
    attributes: attributes.map((name) => ({ name, values: [...css.values.get(name)].sort(), bare: css.bare.has(name) })),
    markers: Object.keys(described.markers ?? {}),
    described,
    properties: Object.entries(properties).filter(([, [level]]) => level !== 'primitive').map(([name, [level, effect]]) => ({ name, level, effect })).sort((a, b) => a.name.localeCompare(b.name)),
    looks: Object.entries(themes).map(([slug, theme]) => ({ slug, title: theme.title })),
    files: fileRows(css.version),
  };
}

// ---- the rules, written once ----
export const RULES = [
  'Link only the files in the table of files. A name that is not in the table is answered with 404, the browser ignores the link and the styles of that file are missing without any error on the page.',
  'Load `ristrel-all.min.css` for a page. It holds the core and every optional file, in layer order, in one request.',
  'Do not write CSS for what a class here already does. Look for the class in the list before you write a rule.',
  'Set the look of the page with `data-rl-look` on `html`. Do not write colors, and do not set `color` or `background` on a Ristrel element.',
  'Use `rl-page` for the content of a page, and `rl-band` for each full-width section. Never put `rl-page` inside `rl-band`, and never put `rl-band` inside `rl-page`.',
  'Do not reset margins or box sizing globally. The stylesheet does it in its own layer.',
  'Do not hide the navigation on a narrow window unless a menu button opens a side panel with the same links. `rl-header` does it with no CSS of yours.',
  'Do not invent the address of a picture. Use an address the user gave you, a file that is in the project, or `rl-placeholder`. Every picture has an `alt`, or `role="img"` with an `aria-label` on a placeholder.',
  'A child of `rl-stack` fills the line. Add `data-rl-justify="start"`, `center` or `end` to give it its own width on that side.',
  'If you need custom CSS, put it in `@layer user` after the Ristrel files and keep it to a few lines. Say what it is for.',
];

export const EQUIVALENTS = [
  ['A side panel for a cart or a filter', '`dialog.rl-dialog` with `data-rl-side="end"`, opened by `command="show-modal"` and `commandfor`'],
  ['A mobile menu', '`rl-header` with `rl-menu-button` and a `dialog.rl-dialog` with `data-rl-side="start"`'],
  ['Filters', '`rl-pill` buttons with `aria-pressed` inside `rl-toolbar`'],
  ['A label such as New or Sold out', '`rl-badge`, with `data-rl-tone="accent"` or `"alert"`'],
  ['A star rating', '`rl-rating` with `data-rl-value` and an `aria-label`'],
  ['The main navigation', '`nav.rl-nav` with `aria-current="page"` on the current link'],
  ['A field with a button beside it', '`rl-group` with an `rl-input` and a button, and `data-rl-justify="center"` to center it. Put it straight in the band or the stack, not in an `rl-form`: a form puts a field with no label in its narrow label column'],
  ['A grid of products', '`ul.rl-catalog` of `li.rl-card`, with the price and the button in one `rl-stack` with `data-rl-anchor="end"`'],
  ['Categories with a picture', '`ul.rl-tiles` of `a.rl-media.rl-tile` with a title in an `rl-overlay`'],
  ['A picture that does not exist yet', '`rl-placeholder`, inside `rl-ratio`, `rl-media`, `rl-card` or `rl-split`'],
  ['A hero with a picture and text over it', '`rl-media rl-hero` with `data-rl-scrim="dark"` and an `rl-overlay`'],
  ['A hero in two columns', '`rl-split` with the text in an `rl-stack` and the picture in `rl-placeholder` or `img`'],
  ['A picture beside a text block', '`rl-split`, with `data-rl-order="reverse"` to put the picture last'],
  ['Three benefits in a row', '`ul.rl-features`'],
  ['Columns in the footer', '`footer.rl-band` with a `div.rl-footer` of one brand block and up to four link blocks'],
  ['A form', '`form.rl-form` of `rl-field`, each with `rl-label`, `rl-input`, `rl-help` and `rl-error`'],
  ['Questions and answers', '`details.rl-accordion` items with the same `name`'],
  ['A tag or a category in a list', '`rl-pill` or `rl-badge`'],
];

const tick = (names) => names.map((name) => `\`${name}\``).join(', ');

function filesTable(v) {
  return v.files.map((row) => `- \`${row.path}\` (${row.gzip.toLocaleString('en-US')} B gzip): ${row.contents}. ${row.cdn}`).join('\n');
}

// ---- llms.txt: short, with links ----
export function renderShort() {
  const v = vocabulary();
  const all = v.files.find((row) => row.path === 'dist/ristrel-all.min.css');
  return `# Ristrel

> A web UI library with its own look: layout, components and a few patterns, in plain CSS with no dependencies. Prefix \`rl-\`. Version ${v.version}.

To build a page with Ristrel, link one file and use the classes of the vocabulary. Do not write CSS for what is in it.

\`\`\`html
${all ? `<link rel="stylesheet" href="${all.cdn}">` : ''}
\`\`\`

## Read first

- [Full vocabulary for AIs](${SITE}llms-full.txt): every class, attribute, value, custom property and file, with the rules.
- [Recipes](${SITE}recipes/): eight complete pages with no CSS of their own, each with its own look: a store, an agency, a SaaS landing, a blog, game server hosting, a news site, a cooking site and a dashboard. Their buttons are a simulation; copy the structure, not the demonstration script.
- [Patterns](${SITE}components/patterns.html): the header, hero, card, catalog, tiles, toolbar, split, features, footer and placeholder.
- [Installation](${SITE}docs/installation.html): the files of the package and how to load them.
- [For AI agents](${SITE}docs/ai.html): how to give an agent the rules and check what it wrote with \`ristrel check\`.

## Rules

${RULES.map((rule) => `- ${rule}`).join('\n')}

## Check a page

\`npx ${NAME} check page.html\` reports a link to a file that does not exist, an unknown class or attribute, a value that is not valid, a nesting that collapses, a navigation hidden on mobile, a remote picture and the number of lines of CSS of your own. It only reads the file.
`;
}

// ---- llms-full.txt: the vocabulary ----
export function renderFull() {
  const v = vocabulary();
  const classLines = v.classes.map((name) => `- \`${name}\`: ${v.described.classes[name] ?? ''}`).join('\n');
  const attributeLines = v.attributes.map(({ name, values }) => `- \`${name}\`${values.length ? ` (${values.map((x) => `\`${x}\``).join(', ')})` : ''}: ${v.described.attributes[name] ?? v.described.markers?.[name] ?? ''}`).join('\n');
  const propertyLines = v.properties.map(({ name, effect }) => `- \`${name}\`: ${effect}`).join('\n');
  return `# Ristrel ${v.version}: vocabulary for AIs

> Everything the stylesheets of ${NAME} ${v.version} expose, generated from the build. A name that is not in this file does not exist.

## Rules

${RULES.map((rule) => `- ${rule}`).join('\n')}

## Files

Link only these. Each is a stylesheet except where it says otherwise. Load the core first, then the optional files, or load \`ristrel-all.min.css\` alone.

${filesTable(v)}

## What to use for what

| Need | Use |
| --- | --- |
${EQUIVALENTS.map(([need, use]) => `| ${need} | ${use} |`).join('\n')}

## Classes

${classLines}

## Attributes and their values

${attributeLines}

## Looks

Set on \`html\` with \`data-rl-look\`: ${v.looks.map((look) => `\`${look.slug}\` (${look.title})`).join(', ')}. Dark mode follows the system, or \`data-rl-theme="dark"\` forces it on a subtree.

## Custom properties

Set on any ancestor of the element to change it. Do not set them on \`:root\` unless you mean the whole page.

${propertyLines}

## Where things are

- Site: ${SITE}
- Recipes: ${SITE}recipes/ (source in docs/recipes of the repository)
- Patterns: ${SITE}components/patterns.html
- Check a page: \`npx ${NAME} check page.html\`
`;
}

// ---- AGENTS.md: the same rules, for an agent that works in a project that uses the library ----
export function renderAgents() {
  const v = vocabulary();
  return `# Building with Ristrel

For an AI agent that writes HTML with ${NAME} ${v.version}. The full vocabulary is in \`packages/ristrel/llms-full.txt\` (or ${SITE}llms-full.txt). Read it before you write markup.

## Rules

${RULES.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

## What to use for what

| Need | Use |
| --- | --- |
${EQUIVALENTS.map(([need, use]) => `| ${need} | ${use} |`).join('\n')}

## Files

${filesTable(v)}

## Before you finish

Run \`npx ${NAME} check page.html\`. Fix every error and every warning, or say why one stays. The command only reads the file.
`;
}

export const OUTPUTS = [
  ['packages/ristrel/llms.txt', renderShort],
  ['packages/ristrel/llms-full.txt', renderFull],
  ['AGENTS.md', renderAgents],
];

export function writeLlms() {
  for (const [path, render] of OUTPUTS) writeFileSync(new URL(`../${path}`, import.meta.url), render());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeLlms();
