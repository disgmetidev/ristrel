// Writes llms.txt, llms-full.txt and AGENTS.md from what the package ships: the stylesheets, tokens/properties.json, tokens/themes.json,
// the table of files and tokens/vocabulary.json. The names and the values come from the CSS; only the one-line purpose of each class and
// attribute (vocabulary.json) and the rules below are written by hand, and a test fails when a name has no purpose or a purpose has no name.
import { readFileSync, readdirSync } from 'node:fs';
import { writeText } from './write.js';
import { fileURLToPath } from 'node:url';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';
import { CATEGORIES, exportName, load } from '../packages/ristrel-icons/src/set.js';
import { fileRows, NAME } from './files.js';
import { fenced } from './starter.js';
import { recipeList, recipeLines } from './recipes.js';
import { categorized, MEDIA, STATIC_UTILITIES } from '../packages/ristrel/cli/utilities.js';

const pkg = new URL('../packages/ristrel/', import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, pkg), 'utf8'));
export const SITE = 'https://disgmetidev.github.io/ristrel/';

// ---- what the package exposes ----
export function vocabulary() {
  const css = loadVocabulary();
  const described = readJson('tokens/vocabulary.json');
  // The utility classes of ristrel-utilities.min.css are described from the generator that writes them: one line each, never typed twice.
  const made = categorized(readJson('tokens/tokens.json'));
  for (const name of STATIC_UTILITIES) described.classes[name] ??= MEDIA[name] ? `Utility: hidden when the window matches ${MEDIA[name]}.` : `Utility: ${made.get(name)?.declaration ?? 'see the utilities page'}.`;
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
  'Link only the files in the table of files, and for a page load `ristrel-all.min.css`: it holds the core and every optional file, in layer order, in one request. A name that is not in the table is answered with 404, the browser ignores the link and the styles of that file are missing without any error on the page.',
  'Do not write CSS for what a class here already does. Look for the class in the list before you write a rule. If you need custom CSS, put it in `@layer user` after the Ristrel files, keep it to a few lines and say what it is for. Do not reset margins or box sizing: the stylesheet does it in its own layer.',
  'Set the look of the page with `data-rl-look` on `html`. Do not write colors, and do not set `color` or `background` on a Ristrel element: a look changes its own colors between light and dark with `light-dark()`, and a fixed `#fff` or `rgb()` stays the same in both, so the text is lost in one of them. A color of your own is written for both modes, `light-dark(#fff4e0, #2a1c00)`.',
  'Give each full-width section an `rl-band`: it keeps its own centered column. Use `rl-page` only for the content of a page that has no bands. Do not nest one in the other, it adds a second column.',
  'Do not invent the address of a picture. Use an address the user gave you, a file that is in the project, or `rl-placeholder`. Every picture has an `alt`, or `role="img"` with an `aria-label` on a placeholder.',
  'A child of `rl-stack` fills the line. Add `data-rl-justify="start"`, `center` or `end` to give it its own width on that side.',
];

export const EQUIVALENTS = [
  ['A side panel for a cart or a filter', '`dialog.rl-dialog` with `data-rl-side="end"`, opened by `command="show-modal"` and `commandfor`'],
  ['A button for light and dark', '`button.rl-button.rl-theme-button` with `role="switch"`, `aria-checked="false"`, `aria-label="Dark theme"` and `data-rl-theme-toggle`; needs `init`'],
  ['A navigation that marks the section being read', '`data-rl-spy` on the `nav`, with no `aria-current` written on its links; needs `init`'],
  ['A button with only an icon', '`rl-button rl-icon-button` with an `aria-label` and an `svg.rl-icon`'],
  ['An effect under the pointer', '`data-rl-hover="lift"`, `grow`, `zoom` or `glow` on the block'],
  ['Blocks that enter one after the other', '`data-rl-enter="stagger"` on their parent; `data-rl-reveal` on a block shows it as it is scrolled to'],
  ['A mobile menu', '`rl-header` with a `nav.rl-nav` that has `popover` and an `id`, and an `rl-menu-button` with `popovertarget`: the links are written once. `data-rl-side="end"` on the `nav` makes it a side panel'],
  ['A set number of columns at each size', '`rl-grid` with `data-rl-cols="1 sm:2 lg:4"`; for twelve columns `data-rl-cols="12"` and `data-rl-span="12 md:8"` on each child'],
  ['A centered block of text', '`rl-stack` with `data-rl-align="center"`'],
  ['A title at one end and a link at the other', '`rl-row` with `data-rl-justify="between"`'],
  ['A picture beside a short text, at any width', '`rl-item`, with the picture first'],
  ['Slides', '`rl-carousel` with an `rl-carousel-track` and an `rl-carousel-bar`; needs `init`'],
  ['A tooltip', '`rl-tip` around the control and a `span.rl-tooltip` with `role="tooltip"`'],
  ['A dropdown menu', '`div.rl-popover` with `popover` and a list, opened by `popovertarget`'],
  ['The steps of a process', '`ol.rl-steps` with `aria-current="step"`'],
  ['A list of what is included', '`ul.rl-checks`; the list of an `rl-plan` has the ticks already'],
  ['A message after an action', '`toast(text)` from the behavior module, or an `rl-notice` with `data-rl-tone="ok"`'],
  ['Filters', '`rl-pill` buttons with `aria-pressed` inside `rl-toolbar`'],
  ['A label such as New or Sold out', '`rl-badge`, with `data-rl-tone="accent"` or `"alert"`'],
  ['A star rating', '`rl-rating` with `data-rl-value` and an `aria-label`'],
  ['The main navigation', '`nav.rl-nav` with a `ul.rl-row` of links in it, and `aria-current="page"` on the current one'],
  ['A field with a button beside it', '`rl-group` with an `rl-input` and a button, and `data-rl-justify="center"` to center it. Put it straight in the band or the stack, not in an `rl-form`: a form puts a field with no label in its narrow label column'],
  ['A grid of products', '`ul.rl-catalog` of `li.rl-card`, each with its picture in an `rl-ratio` (`rl-ratio rl-media` when a button is over the photo), and with the price and the button in one `rl-stack` with `data-rl-anchor="end"`'],
  ['Categories with a picture', '`ul.rl-tiles` of `li > a.rl-media.rl-tile` with a title in an `rl-overlay`; not `rl-bento`, which is for blocks of text'],
  ['A picture that does not exist yet', '`rl-placeholder`, inside `rl-ratio`, `rl-media`, `rl-card` or `rl-split`'],
  ['A hero with a picture and text over it', '`rl-media rl-hero` with `data-rl-scrim="dark"` and an `rl-overlay`'],
  ['A hero in two columns', '`rl-split` with the text in an `rl-stack` and the picture in `rl-placeholder` or `img`'],
  ['A picture beside a text block', '`rl-split`, with `data-rl-order="reverse"` to put the picture last'],
  ['Three benefits in a row', '`ul.rl-features`'],
  ['Columns in the footer', '`footer.rl-band` with a `div.rl-footer` of one brand block and up to four link blocks'],
  ['A form', '`form.rl-form` of `rl-field`, each with `rl-label`, `rl-input`, `rl-help` and `rl-error`'],
  ['Questions and answers', '`details.rl-accordion` items with the same `name`'],
  ['A tag or a category in a list', '`rl-pill` or `rl-badge`'],
  ['Blocks in any place, one over the other', '`rl-stage` with `data-rl-areas="md:poster"`, `split`, `corner` or `stairs` and `data-rl-area` on its children; or `data-rl-cols="12"` with `data-rl-span`, `data-rl-start` and `data-rl-row` on each child, and `data-rl-layer` for what is on top'],
  ['Very large type', '`rl-mega`, with its lines broken by `<br>` and the number of characters of the longest one in `data-rl-fit`, from 4 to 16, to fill the width; `rl-outline-text` on a `span` inside it'],
  ['A band with a diagonal, a curve or teeth', '`data-rl-cut` on the `rl-band`, and a `data-rl-tint` or a `data-rl-fill` so that the edge is seen'],
  ['A moving line of words', '`rl-marquee` with an `rl-marquee-track` and its `rl-marquee-pause`: the pause is not optional'],
  ['Blocks of text of different sizes', '`rl-bento` with `data-rl-cell` on each child. A child that is an `rl-media` is a photo that fills its cell'],
  ['Photos of different heights in columns', '`rl-masonry` with `data-rl-cols="1 sm:2 lg:3"`'],
  ['A section read sideways', '`rl-hscroll` with `role="region"`, an `aria-label` and `tabindex="0"`'],
  ['A picture with a shape', '`rl-mask` with `data-rl-mask="arch"`, `circle`, `blob`, `pill` or `ring`, on the `img` or on a link or a block that holds only the `img`'],
  ['A case study', '`rl-case` with a cover, an `rl-facts`, an `rl-case-gallery` and an `rl-case-next`'],
  ['Motion that follows the scroll', '`data-rl-motion` with `fade`, `rise`, `scale`, `clip`, `slide-left`, `slide-right` or `parallax`; `data-rl-stagger` on a parent. Nothing is hidden where the browser lacks it'],
  ['A picture that stays while the text passes', '`rl-scene` with a child that has `data-rl-motion="pin"` and an `rl-scene-steps`'],
  ['A bar with how much has been read', '`<div data-rl-motion="progress" aria-hidden="true"></div>` as the first element of the body'],
  ['Letters or words that enter one by one, a figure that counts', '`data-rl-split` and `data-rl-count`; need `initMotion` from `behavior/motion.js`'],
  ['A command palette', '`dialog.rl-dialog.rl-command`; needs `initApps` from `behavior/apps.js`, as the next ones'],
  ['A list that can be searched, one value or several', '`rl-combobox` or `rl-multiselect` around a native `select`'],
  ['A date or two with a calendar', '`rl-datepicker` around one or two `input type="date"`'],
  ['A table that sorts, filters, selects and has pages', '`rl-grid-data` around a native table in its region'],
  ['A board of cards', '`rl-kanban`: cards move by dragging, with the keyboard and from a menu'],
  ['A tree of folders or pages', '`rl-tree`, nested lists with `details` for the branches'],
  ['Two panels with a line that moves', '`rl-split-pane` with two children'],
  ['A form in steps', '`form.rl-stepper` with a `fieldset.rl-step` for each one'],
  ['Several messages with an action', '`const toasts = toastQueue()` from `behavior/toastqueue.js`, then `toasts.add(text, { tone, ms, action })`; needs neither `init` nor `initApps`'],
  ['An icon', '`@disgmetidev/ristrel-icons`: `svg(bagIcon, { size: 20 })`, or the `path` of the icon in an `svg.rl-icon`'],
];

// ---- the patterns: markup to copy, in docs/patterns ----
export const PATTERNS = [
  { file: 'header', title: 'A header', note: 'The links are a list inside the `nav`. In a wide window the `nav` is on the line of the header; under 48rem it is the panel that the `rl-menu-button` opens, so the links are written once. The `rl-close` is only seen in the panel. With five links or more, `data-rl-collapse="large"` on the header keeps the menu button up to 64rem, so that a tablet does not break the line.' },
  { file: 'hero-photo', title: 'A hero over a photo', note: 'Break the title with `<br>` and write in `data-rl-fit` the number of characters of the longest line: "the forecast" is 12. The type then fills the column of the text at any width. The hero is as tall as the photo at the width of the window: use one of 3:2 or wider, an upright one makes it taller than the screen.' },
  { file: 'categories', title: 'Categories with a photo', note: '`rl-tiles` is for links that are a photo with a short title: categories, places, authors. All have the same size, whatever the photo. On a phone the row scrolls sideways, so it has `tabindex` and a name.' },
  { file: 'text-blocks', title: 'Blocks of text of different sizes', note: '`rl-bento` is for text: benefits, facts, how it works. `large`, `wide` and `small`, then `small` and `wide`, fill two lines with no gap. A child that is an `rl-media` is a photo that fills its cell, with a dark ground under its text. If every block is a photo with a title, use `rl-tiles`.' },
  { file: 'product-card', title: 'A product card', note: 'In an `rl-catalog`, with one `li` for each product. `rl-ratio` gives every photo the same shape and `rl-media` lets the button be over it. `data-rl-anchor="end"` lines up the prices of a row. `aria-pressed` holds the state of the favorite: change it in the script and the look follows.' },
  { file: 'bag', title: 'A bag in a side panel', note: '`command` and `commandfor` open and close it with no script. From a script, `document.getElementById(\'bag\').showModal()`. While it is open the rest of the page cannot be used, the messages of `toastQueue` too: say in the dialog what happens in it.' },
  { file: 'messages', title: 'Messages', note: '`toastQueue({ limit = 3, ms = 5000, messages, root = document })` returns an object, not a function: `{ element, add(text, { tone, ms, action }), clear(), remove() }`. `add` returns `{ close() }`. `tone` is `ok` or `warn`; `action` is `{ label, run }`; `ms: 0` keeps the message until it is closed. It adds its own list to the page and needs neither `init` nor `initApps`. `behavior/apps.js` exports it too, with the rest of its modules.' },
  { file: 'mask', title: 'A photo with a shape', note: 'The mask goes on the `img`, or on a link or a block whose only content is the `img`: both are the same size and shape. Text goes outside, or it is cut.' },
  { file: 'marquee', title: 'A line of words that moves', note: 'The list is written twice, the second time with `aria-hidden="true"`. The pause is not optional: what moves for more than five seconds needs a way to stop it.' },
  { file: 'masonry', title: 'Photos of different heights', note: '`data-rl-cols` sets the number of columns by width, with the syntax of `rl-grid`. Without it there is a column for each 16rem; one, two or three photos never leave one empty. The order goes down each column. A photo is not split between columns, so with photos of the same height four leave the last of three columns empty, and five, six or nine leave the last of four: choose another number.' },
  { file: 'icons', title: 'Icons from the CDN', note: 'See "Icons" for the names and for the other ways to write one.', icons: true },
];

const iconsVersion = () => JSON.parse(readFileSync(new URL('../ristrel-icons/package.json', pkg), 'utf8')).version;
export const ICONS = '@disgmetidev/ristrel-icons';

export const patterns = () => PATTERNS.map((pattern) => ({ ...pattern, html: readFileSync(new URL(`../docs/patterns/${pattern.file}.html`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').trim().replaceAll('{{version}}', readJson('package.json').version).replaceAll('{{icons}}', iconsVersion()) }));

// A fragment is checked as a page would be, and the file is not written with one that has an error or a warning.
export function checkFragment(name, html, known = loadVocabulary()) {
  const sheet = `https://cdn.jsdelivr.net/npm/${NAME}@${known.version}/dist/ristrel-all.min.css`;
  const page = `<!DOCTYPE html><html lang="en" data-rl-look="mono"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><link rel="stylesheet" href="${sheet}"></head><body>\n${html}\n</body></html>`;
  const problems = checkHtml(page, known).problems.filter((p) => p.level !== 'note');
  if (problems.length) throw new Error(`docs/patterns, ${name}: ${problems.map((p) => `${p.level} at line ${p.line - 1}, ${p.message}`).join('; ')}`);
}

function patternBlocks(filter) {
  const known = loadVocabulary();
  return patterns().filter(filter).map(({ file, title, note, html }) => {
    checkFragment(file, html, known);
    return `### ${title}\n\n${note}\n\n\`\`\`html\n${html}\n\`\`\``;
  }).join('\n\n');
}

// What pages written from this file had wrong. `code` is the warning that `ristrel check` gives for the wrong form, where it has one.
export const MISTAKES = [
  { why: 'The links of a header need the list, or they are one under the other.', wrong: '<header class="rl-header"><nav class="rl-nav"><a href="#shop">Shop</a></nav></header>', right: '<nav class="rl-nav"><ul class="rl-row"><li><a href="#shop">Shop</a></li></ul></nav>', code: 'nav-without-list' },
  { why: '`toastQueue()` returns an object, not a function.', wrong: "const notify = toastQueue(); notify('Saved')", right: "const toasts = toastQueue(); toasts.add('Saved', { tone: 'ok' })" },
  { why: '`data-rl-fit` is the number of characters of the longest line, not a size or a level.', wrong: '<h1 class="rl-mega" data-rl-fit="6">Dress for the forecast</h1>', right: '<h1 class="rl-mega" data-rl-fit="12">Dress for<br>the forecast</h1>', code: 'mega-fit' },
  { why: '`rl-bento` is for blocks of text; categories with a photo are `rl-tiles`.', wrong: '<div class="rl-bento"><a class="rl-tile" href="#rain">Rain</a></div>', right: '<ul class="rl-tiles" tabindex="0" aria-label="Kinds"><li><a class="rl-media rl-tile" data-rl-scrim="bottom" href="#rain"><img ...><span class="rl-overlay">Rain</span></a></li></ul>' },
  { why: 'A mask cuts everything in it, so it holds only the picture.', wrong: '<div class="rl-mask" data-rl-mask="arch"><img ...><h3>Ana</h3></div>', right: '<div class="rl-stack"><img class="rl-mask" data-rl-mask="arch" ...><h3>Ana</h3></div>' },
  { why: 'The columns of `rl-masonry` are set with `data-rl-cols`; it is not a grid.', wrong: '<ul class="rl-grid rl-masonry" data-rl-columns="3">...</ul>', right: '<section class="rl-band"><ul class="rl-masonry" data-rl-cols="1 sm:2 lg:3">...</ul></section>' },
  { why: 'A browser does not draw a `<use>` from another site, so the sprite of the CDN shows nothing.', wrong: `<svg class="rl-icon"><use href="https://cdn.jsdelivr.net/npm/${ICONS}/dist/sprite.svg#bag"/></svg>`, right: 'element.innerHTML = svg(bagIcon, { size: 20 })' },
  { why: 'A look has light and dark colors, and a fixed color is the same in both.', wrong: '<style>body { background: #fff; }</style>', right: '<html data-rl-look="mono">', code: 'fixed-colors' },
];
const mistakeLines = () => MISTAKES.map(({ why, wrong, right }) => `- ${why} Wrong: \`${wrong}\`. Right: \`${right}\`.`).join('\n');

// ---- the icons: a package of its own ----
function iconFacts() {
  const set = load();
  return { set, version: iconsVersion(), solid: set.filter((icon) => icon.solid).map((icon) => icon.name), module: `https://cdn.jsdelivr.net/npm/${ICONS}@${iconsVersion()}/dist/index.js` };
}
const iconSummary = () => {
  const { set, version, module } = iconFacts();
  return `${set.length} outline icons are a package of their own, \`npm install ${ICONS}\` (${version}). From the CDN: \`import { bagIcon, svg } from '${module}'\`.
\`element.innerHTML = svg(bagIcon, { size: 20 })\` draws one. The export is the name in camel case with \`Icon\` at the end: \`arrow-right\` is \`arrowRightIcon\`. The names are in llms-full.txt.
The sprite does not work from the CDN: a browser does not draw a \`<use>\` from another site.`;
};
function iconSection() {
  const { set, version, solid, module } = iconFacts();
  const byCategory = CATEGORIES.map(({ id, label }) => `- ${label}: ${set.filter((icon) => icon.category === id).map((icon) => `\`${icon.name}\``).join(', ')}.`).join('\n');
  return `${set.length} outline icons, ${solid.length} of them with a solid variant, in a package of their own: \`npm install ${ICONS}\`, version ${version}. A Ristrel page needs no stylesheet for them.

- The export is the name in camel case with \`Icon\` at the end: \`bag\` is \`bagIcon\`, \`arrow-right\` is \`${exportName('arrow-right')}\`, the solid \`star\` is \`${exportName('star-solid')}\`.
- \`svg(icon, { size, stroke, title, className })\` returns the markup. Without \`title\` the icon is decoration and is hidden from a screen reader.
- \`size\` is in pixels. With \`className: 'rl-icon'\` the size comes from the stylesheet and not from \`size\`.
- Without a script, write the \`path\` of the icon in \`<svg class="rl-icon" data-rl-size="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="..."/></svg>\`. The path is in \`dist/svg/<name>.svg\`: copy it from there, do not draw it.
- A button with only an icon is \`rl-button rl-icon-button\` with an \`aria-label\`.
- The sprite, \`dist/sprite.svg\`, works only from your own site: a browser does not draw a \`<use>\` from another one.
- \`${module}\` holds every icon. For two or three, load \`dist/icons/<name>.js\`, whose default export is the icon, and \`dist/render.js\`, which has \`svg\`.

${patternBlocks((p) => p.icons)}

### Names

${byCategory}
- With a solid variant: ${solid.map((name) => `\`${name}\``).join(', ')}.`;
}

const tick = (names) => names.map((name) => `\`${name}\``).join(', ');

function filesTable(v) {
  return v.files.map((row) => `- \`${row.path}\` (${row.gzip.toLocaleString('en-US')} B gzip): ${row.contents}. ${row.cdn}`).join('\n');
}

// The examples of the package and the screens of the repository are the markup to copy: read from their files, never retyped.
export function examples() {
  return [['packages/ristrel/examples', 'examples/ of the npm package'], ['docs/screens', 'docs/screens of the repository']].flatMap(([folder, where]) => {
    const directory = new URL(`../${folder}/`, import.meta.url);
    return readdirSync(directory).filter((name) => name.endsWith('.html')).sort().map((name) => {
      const html = readFileSync(new URL(name, directory), 'utf8').replaceAll('\r\n', '\n');
      return { name, where, path: `${folder}/${name}`, title: html.match(/<title>(.*?)<\/title>/)[1], body: html.match(/<body>\n([\s\S]*?)\n(?:<script[\s\S]*?<\/script>\n)?<\/body>/)[1] };
    });
  });
}

const exampleList = () => examples().map((e) => `- ${e.title}: \`${e.name}\` in ${e.where}`).join('\n');
const anatomy = () => readdirSync(new URL('../docs/anatomy/', import.meta.url)).sort().map((file) => `### ${file.replace('.html', '')}\n\n\`\`\`html\n${readFileSync(new URL(`../docs/anatomy/${file}`, import.meta.url), 'utf8').trim()}\n\`\`\``).join('\n\n');
const exampleMarkup = () => examples().map((e) => `### ${e.title} (${e.path})\n\n\`\`\`html\n${e.body}\n\`\`\``).join('\n\n');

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

## A complete page

Start every page from this one: it is valid, it needs nothing else, and it has no CSS of its own.

${fenced(v.version)}

## Icons

${iconSummary()}

## Read first

- [Full vocabulary for AIs](${SITE}llms-full.txt): markup to copy for a header, a hero, categories, a product card, a bag and messages, the common mistakes, the icons, and every class, attribute, value, custom property and file.
- [Recipes](${SITE}recipes/): ${recipeList().length} complete pages with no CSS of their own. Copy the one closest to the page you need, replace the content and the pictures, and remove the simulation notice and the demonstration script; see "Recipes" below.
- [Patterns](${SITE}components/patterns.html): the header, hero, card, catalog, tiles, toolbar, split, features, footer and placeholder.
- [Installation](${SITE}docs/installation.html): the files of the package and how to load them.
- [Layout guide](${SITE}docs/layout-guide.html): which piece to use, the widths and breakpoints read from the CSS, and how to adapt a component to its container.
- [Your first page](${SITE}docs/first-page.html): the starter, then a band, a grid, a form, a menu, a look and dark mode, one step at a time.
- [Browser support](${SITE}docs/browsers.html): what each tested engine has and what Ristrel does where a feature is missing.
- [For AI agents](${SITE}docs/ai.html): how to give an agent the rules and check what it wrote with \`ristrel check\`.

## Recipes

Each page is made with \`ristrel-all.min.css\` only. Its buttons, forms and links are a simulation (\`simulation.js\` and the notice at the top belong to the demonstration, not to the library). Its photographs are in the repository with their license in ASSETS.md and are not part of the npm package: replace them with pictures you are allowed to use.

Two things agents got wrong without a rule: a class that starts with \`rl-\` must be in this list, so a hook for a script gets a name without the prefix (or a \`data-\` attribute) and a thing that shows or hides uses the attribute \`hidden\`; and a table goes in a \`div\` with \`role="region"\`, \`tabindex="0"\` and an \`aria-label\`, as in the recipes, so a wide table scrolls inside it. A button that shows only an initial or an icon keeps its visible text inside its \`aria-label\`.

${recipeLines()}

## Examples

Each is a whole page with no CSS of its own.

${exampleList()}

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

## A complete page

Start every page from this one: it is valid, it needs nothing else, and it has no CSS of its own.

${fenced(v.version)}

## Patterns that work

Copy the closest one and change the content. Each is checked with \`ristrel check\` when this file is written, and opened in a browser by the tests of the repository. The addresses \`photos/...\` stand for pictures you have: with none, write \`<div class="rl-placeholder" role="img" aria-label="What it will show"></div>\` in the place of the \`img\`. A whole shop made of them is the recipe \`shop.html\`.

${patternBlocks((p) => !p.icons)}

## Common mistakes

Each of these was in a page written from an earlier version of this file.

${mistakeLines()}

## Icons

${iconSection()}

## Recipes

Each page is made with \`ristrel-all.min.css\` only. Its buttons, forms and links are a simulation (\`simulation.js\` and the notice at the top belong to the demonstration, not to the library). Its photographs are in the repository with their license in ASSETS.md and are not part of the npm package: replace them with pictures you are allowed to use.

Two things agents got wrong without a rule: a class that starts with \`rl-\` must be in this list, so a hook for a script gets a name without the prefix (or a \`data-\` attribute) and a thing that shows or hides uses the attribute \`hidden\`; and a table goes in a \`div\` with \`role="region"\`, \`tabindex="0"\` and an \`aria-label\`, as in the recipes, so a wide table scrolls inside it. A button that shows only an initial or an icon keeps its visible text inside its \`aria-label\`.

${recipeLines()}

## Events of the behavior module

\`rl:open\`, \`rl:close\` (dialog, popover, details, a region of \`data-rl-toggle\`, a notice with \`data-rl-dismiss\`) and \`rl:change\` (tabs, carousel, \`data-rl-spy\`). They bubble; the values are in \`event.detail\`: \`kind\`, \`returnValue\`, \`index\`, \`id\`.

\`behavior/apps.js\` sends \`rl:select\` (command palette, tree), \`rl:change\` (combobox, date picker, data table, split pane, form in steps) and \`rl:move\` (board).

## Two more modules

\`init\` does not start these. Load them only on a page that uses them, after the stylesheet, from the same version:

\`\`\`html
<script type="module">
  import { init } from 'https://cdn.jsdelivr.net/npm/${NAME}@${v.version}/behavior/index.js';
  import { initApps } from 'https://cdn.jsdelivr.net/npm/${NAME}@${v.version}/behavior/apps.js';
  import { initMotion } from 'https://cdn.jsdelivr.net/npm/${NAME}@${v.version}/behavior/motion.js';
  init(document);
  initApps(document);
  initMotion(document);
</script>
\`\`\`

\`toastQueue\` is a function of its own and is in "Messages", in the patterns.

Methods, on the element: \`show\`, \`hide\` and \`toggle\` (dialog, popover, details, a region of \`data-rl-toggle\`), \`select\` (tabs, carousel, combobox, date picker, tree, form in steps, theme button), \`next\` and \`previous\` (carousel), \`refresh\` and \`sort\` (data table), \`move\` and \`refresh\` (board).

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

## Anatomy

How the parts of the larger patterns nest.

- \`rl-header\` hides its \`nav\` and shows the \`rl-menu-button\` below 48rem by itself; \`data-rl-collapse\` moves that point.
- The menu of a header is its \`nav\` with \`popover\`. It closes with Escape and a click outside; with \`init\` also when a link to the same page is followed. A \`dialog\` does not close when a link in it is followed: give it an \`rl-close\`.
- \`command\` and \`commandfor\` are native HTML: a current browser works without init, and \`init\` adds them in older ones.
- \`rl-shell\` and \`rl-docs-layout\` stack their parts below 48rem of their own width, and the links of the first one run in rows. \`rl-toc\` is optional.
- \`data-rl-validate\` needs \`init\`. It gives each message an id and sets \`aria-describedby\`: write an empty \`rl-error\` in the \`rl-field\`.
- A split that is a direct child of \`main\` lines its text up with the column of the bands.

${anatomy()}

## Examples

The body of each page. The stylesheet is \`ristrel-all.min.css\`; a page with tabs, a carousel, a tooltip or a validated form also calls \`init\` of the behavior module.

${exampleMarkup()}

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

## A complete page

Start every page from this one: it is valid, it needs nothing else, and it has no CSS of its own.

${fenced(v.version)}

## What to use for what

| Need | Use |
| --- | --- |
${EQUIVALENTS.map(([need, use]) => `| ${need} | ${use} |`).join('\n')}

## Files

${filesTable(v)}

## Examples to copy

${exampleList()}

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
  for (const [path, render] of OUTPUTS) writeText(new URL(`../${path}`, import.meta.url), render());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeLlms();
