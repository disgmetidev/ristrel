// The new site. Output: web/dist-next/. Every page is made from a source in the repository (see pages.js).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { BASE } from '../config.js';
import { escape, table } from '../lib/markdown.js';
import { vocabulary } from '../../scripts/llms.js';
import { path, read } from '../lib/sources.js';
import { icon } from './blocks.js';
import { home } from './home.js';
import { AREAS, opening } from './front.js';
import { MINIS } from './minis.js';
import { componentsContents, componentsIndex, docsIndex, notFound } from './indexes.js';
import { changelogBody, examplesBody, examplesContents, recipesBody } from './gallery.js';
import { contentPages, demoFiles, REPO } from './pages.js';
import { iconFiles, iconsPage } from './icons.js';
import { builderPage } from './builder.js';
import { recipeList } from '../../scripts/recipes.js';

export const PAGES = { home: '', install: 'docs/installation.html', components: 'components/', icons: 'icons/', builder: 'theme-builder/', button: 'components/button.html', examples: 'examples/', changelog: 'changelog.html', notFound: '404.html', optimize: 'docs/optimize.html', layers: 'docs/layers.html', typography: 'docs/typography.html', textFields: 'forms/text-fields.html', helpers: 'docs/helpers.html', spacing: 'docs/utilities-spacing.html' };
// Where the site is served; the sitemap needs whole addresses.
const SITE = process.env.SITE_ORIGIN ?? 'https://disgmetidev.github.io';
// Five groups in the side navigation. The pages keep the finer group they are written in; it only orders them inside a group.
const GROUPS = ['Getting started', 'Customize', 'Layout', 'Components', 'Reference'];
// The color at the top of the pages of each group. The components have the one of their index.
const TINTS = { 'Getting started': 4, Customize: 1, Layout: 3, Components: 2, Reference: 4 };
const FINER = ['Getting started', 'Customize', 'Layout', 'Content', 'Components', 'Forms', 'Helpers', 'Utilities', 'Reference'];
const GROUP_OF = { Content: 'Layout', Forms: 'Components', Helpers: 'Components', Utilities: 'Reference' };
const groupOf = (page) => GROUP_OF[page.group] ?? page.group;
const MAIN = [['Docs', 'docs/', 'docs'], ['Examples', PAGES.examples, 'examples'], ['Components', PAGES.components, 'components'], ['Icons', PAGES.icons, 'icons'], ['Recipes', 'recipes/', 'recipes'], ['Changelog', PAGES.changelog, 'changelog']];

const brand = (name) => readFileSync(path(`docs/brand/${name}.svg`), 'utf8');
// The logo is one cached file, drawn through <use>. The ink follows the text color and the bar follows the
// fill of .logo in site.css, which is a computed color: WebKit reads light-dark() in a variable as light inside <use>.
const logoFile = brand('ristrel-logo')
  .replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg"><symbol id="logo" viewBox="10 22 291 82">')
  .replace(/<\/svg>\s*$/, '</symbol></svg>\n')
  .replace(/<rect width="343" height="140"[^>]*\/>/, '')
  .replace('fill="#00616B"', '')
  .replaceAll('#15181A', 'currentColor')
  .replace(/\d+\.\d{2,}/g, (n) => Number(n).toFixed(1)); // the outlines are drawn at 22 px, more digits only weigh
// A page of a folder is reached by the folder.
const addressOf = (file) => file.replace(/(^|\/)index\.html$/, '$1');
const DESCRIPTION = 'Complete web pages from native HTML, with no CSS of your own: layout, components, looks and a small behavior module.';
const logo = `<svg class="logo" width="78" height="22" role="img" aria-label="ristrel"><use href="${BASE}assets/logo.svg#logo"/></svg>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 0 82 82"><style>.o{fill:none;stroke:#15181A;stroke-width:12}.b{fill:#00616B}@media (prefers-color-scheme:dark){.o{stroke:#ECEFF1}.b{fill:#4FD6DE}}</style>${brand('ristrel-mark').match(/<g [^>]*>([\s\S]*)<\/g>/)[1].replace('fill="none" stroke="#15181A" stroke-width="12"', 'class="o"').replace('fill="#00616B"', 'class="b"')}</svg>\n`;

const links = (list, area) => list.map(([label, url, id]) => `<li><a href="${BASE}${url}"${id && id === area ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
const header = (area) => `<a class="rl-skip" href="#content">Skip to content</a>
<header class="rl-header" data-rl-collapse="large">
<a class="rl-brand" href="${BASE}">${logo}</a>
<nav class="rl-nav" aria-label="Main"><ul class="rl-row rl-gap-2">${links(MAIN, area)}</ul></nav>
<div class="rl-row">
<button type="button" class="rl-button" id="open-search" aria-haspopup="dialog" aria-label="Search Ctrl K">${icon('search')}<span class="rl-hide-md-down">Search <kbd class="rl-kbd">Ctrl K</kbd></span></button>
<span class="rl-chip rl-hide-md-down">VERSION</span>
<button type="button" class="rl-button rl-theme-button" id="theme" role="switch" aria-checked="false" aria-label="Dark theme" data-rl-theme-toggle></button>
<button type="button" class="rl-button rl-menu-button" command="show-modal" commandfor="menu">Menu</button>
</div>
</header>`;

// The footer lists only pages that exist.
const FOOT = (version) => [
  ['Docs', [['All pages', 'docs/'], ['Installation', PAGES.install], ['Theming', 'docs/theming.html'], ['Browser support', 'docs/browsers.html'], ['Accessibility', 'docs/accessibility.html']]],
  ['Library', [['Recipes', 'recipes/'], ['Examples', PAGES.examples], ['Components', PAGES.components], ['Icons', PAGES.icons]]],
  ['Tools', [['Theme builder', PAGES.builder], ['VS Code extension', 'docs/editor.html'], ['For AI agents', 'docs/ai.html'], ['ristrel check', 'docs/ai.html#check-the-page']]],
  ['Project', [['What is new', 'docs/whats-new.html'], ['Changelog', PAGES.changelog], ['Limitations', 'docs/limitations.html'], ['Repository', REPO, true], ['License', REPO + '/blob/main/LICENSE', true]]],
];
const footer = (version) => `<footer class="rl-band" data-rl-theme="dark"><div class="rl-footer">
<div class="rl-stack"><a class="rl-brand" href="${BASE}">${logo}</a><p>Whole pages on native HTML, with no CSS of your own.</p></div>
${FOOT(version).map(([name, list]) => `<nav aria-label="${name}" class="rl-stack"><h2>${name}</h2><ul class="rl-stack">${list.map(([label, url, external]) => `<li><a href="${external ? url : BASE + url}">${label}</a></li>`).join('')}</ul></nav>`).join('\n')}
</div>
<hr class="rl-rule">
<p class="rl-muted rl-text-sm">ristrel ${version}. MIT license. No analytics. Two parts make a request to another host: the recipes load the package from jsDelivr, as your page would, and the examples with a photo load it from Unsplash.</p></footer>`;

const dialog = `<dialog class="rl-dialog" id="find" aria-labelledby="find-title"><div class="rl-stack">
<div class="rl-dialog-head"><h2 id="find-title">Search</h2><button class="rl-close" type="button" command="close" commandfor="find" aria-label="Close"></button></div>
<label class="rl-label" for="query">Pages and headings</label>
<input class="rl-input" id="query" type="search" role="combobox" aria-expanded="false" aria-controls="results" aria-autocomplete="list" autocomplete="off">
<ul id="results" role="listbox" aria-label="Results"></ul>
<p class="rl-visually-hidden" id="count" role="status"></p>
</div></dialog>`;

const navList = (entries, current) => `<ul class="rl-stack rl-gap-0">${entries.map(([label, href, drawing]) => `<li><a href="${href}"${href === BASE + current ? ' aria-current="page"' : ''}>${drawing ? icon(drawing) : ''}${escape(label)}</a></li>`).join('')}</ul>`;
const navGroups = (current, pages) => `<div class="rl-stack rl-gap-6">${GROUPS.map((name) => `<div class="rl-stack rl-gap-2"><h2 class="rl-text-sm rl-muted">${name}</h2>${navList(pages.filter((p) => groupOf(p) === name).map((p) => [p.label, BASE + p.file]), current)}</div>`).join('\n')}</div>`;
// The menu of a narrow window: the areas of the site and, on a documentation page, its sections.
const menu = (current, version, pages) => `<dialog class="rl-dialog" data-rl-side="start" id="menu" aria-labelledby="menu-title"><div class="rl-stack">
<div class="rl-dialog-head"><h2 id="menu-title">ristrel ${version}</h2><button class="rl-close" type="button" command="close" commandfor="menu" aria-label="Close"></button></div>
<nav class="rl-nav" aria-label="Menu">${navList([...MAIN.map(([l, u, id]) => [l, BASE + u, AREAS[id].icon]), ['Repository', REPO, 'branch']], current)}
${pages ? navGroups(current, pages) : ''}</nav>
</div></dialog>`;
const side = (current, pages) => `<nav id="side" class="rl-nav" aria-label="Documentation">${navGroups(current, pages)}</nav>`;


// A page of the documentation: title, text, the attributes it uses, a link to the neighbours and the contents.
const VOCABULARY = JSON.parse(read('packages/ristrel/tokens/vocabulary.json'));
const VALUES = vocabulary().attributes;
function attributeTable(body) {
  if (/<h2 id="attributes"/.test(body)) return '';
  const used = [...new Set([...body.matchAll(/data-rl-[a-z-]+/g)].map((m) => m[0]))].filter((name) => VOCABULARY.attributes[name]).sort();
  if (!used.length) return '';
  const rows = used.map((name) => [`<code>${name}</code>`, (VALUES.find((v) => v.name === name)?.values ?? []).map((v) => `<code>${escape(v)}</code>`).join(' ') || 'No value', escape(VOCABULARY.attributes[name])]);
  return `<h2 id="attributes">Attributes on this page</h2>${table(['Attribute', 'Values', 'Effect'], rows, 'Attributes on this page')}`;
}
// Every page that shows HTML shows it running: a page with no live preview of its own gets one for its first block.
function preview(body) {
  if (/<iframe|class="first"|class="playground/.test(body)) return body;
  return body.replace(/<div class="rl-code" data-language="html"(?![^>]*data-fragment)[^>]*>[\s\S]*?<code>([\s\S]*?)<\/code><\/pre><\/div>/, (block, code) => {
    const source = code.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    // A whole document is not a piece to preview: it brings its own stylesheet.
    if (/<!doctype|<link\b/i.test(source)) return block;
    // In a frame written with srcdoc, "#" and a form point at the page around it, which would load inside the frame. A link stays
    // in the frame and a form does nothing. The code shown under the preview keeps what the example wrote.
    const kept = source.replace(/(<a\b[^>]*?\shref=")([^"]*)"/g, (_, start, href) => `${start}about:srcdoc${href.startsWith('#') ? href : '#'}"`)
      .replace(/<form\b[^>]*>/g, (tag) => tag.replace(/\s(?:method|action)="[^"]*"/g, '').replace('<form', '<form method="dialog"'));
    const page = `<!doctype html><html lang="en"><head><title>Preview</title><link rel="stylesheet" href="${BASE}lib/dist/ristrel-all.min.css"></head><body class="rl-p-4">${kept}</body></html>`;
    return `<iframe class="demo" data-rl-preview title="Live preview" loading="lazy" srcdoc="${escape(page)}"></iframe>${block}`;
  });
}

function reading(p, previous, next, nav) {
  const source = p.edit.endsWith('/') ? `<a href="${REPO}/tree/main/${p.edit}">View the sources in the repository</a>` : `<a href="${REPO}/edit/main/${p.edit}">Edit this page in the repository</a>`;
  const neighbour = (page, word) => (page ? `<a class="rl-surface rl-stack" href="${BASE}${page.file}" rel="${word === 'Next' ? 'next' : 'prev'}"><span class="rl-muted rl-text-sm">${word}</span><strong>${escape(page.label)}</strong></a>` : '<span></span>');
  const attributes = attributeTable(p.body);
  const toc = attributes ? [...p.toc, { id: 'attributes', text: 'Attributes on this page' }] : p.toc;
  const component = p.area === 'components' ? p.file.match(/components\/(.*)\.html/)[1] : '';
  // The first paragraph goes under the title, unless it is long or has to keep its place.
  const [first, lead = ''] = p.body.match(/^\s*<p>((?:(?!<\/p>)[\s\S]){1,420})<\/p>/) ?? [''];
  const trail = p.area === 'components' ? [['Components', `${BASE}${PAGES.components}`]] : [['Docs', `${BASE}docs/`], [escape(p.group)]];
  return `<div data-rl-motion="progress" aria-hidden="true"></div><div class="rl-docs-layout">
${nav}
<main id="content" tabindex="-1"><article class="rl-stack">
${opening(TINTS[groupOf(p)], { trail: [...trail, [escape(p.label)]], title: escape(p.title), lead, needs: p.needs, drawing: MINIS[component] })}
${preview(p.body.slice(first.length))}
${attributes}
<p class="rl-muted rl-text-sm">${source}</p>
${previous || next ? `<nav aria-label="Previous and next" class="rl-grid" data-rl-columns="2">${neighbour(previous, 'Previous')}${neighbour(next, 'Next')}</nav>` : ''}
</article></main>
${toc.length > 1 ? `<nav class="rl-toc" aria-label="On this page"><strong>On this page</strong>${toc.map((h) => `<a href="#${h.id}">${escape(h.text)}</a>`).join('')}</nav>` : ''}
</div>`;
}

export function build(out = path('web/dist-next'), from = (specifier) => import.meta.resolve(specifier)) {
  // The library is reached only through its public exports.
  const exported = (name) => fileURLToPath(from(`@disgmetidev/ristrel${name}`));
  const { version } = JSON.parse(readFileSync(exported('/package.json'), 'utf8'));
  const tokens = JSON.parse(readFileSync(exported('/tokens.json'), 'utf8'));
  rmSync(out, { recursive: true, force: true });
  const write = (file, content) => {
    mkdirSync(dirname(resolve(out, file)), { recursive: true });
    writeFileSync(resolve(out, file), content);
  };
  const withThemesPage = (file) => file === 'components/themes.html';
  const withIcons = (file) => file === PAGES.icons + 'index.html' || file === 'docs/icons.html' || file === PAGES.button;
  // The ground of the page in each mode, for the bar of the browser: the same tokens the stylesheet reads.
  const [groundLight, groundDark] = tokens.color.ground.map((name) => tokens.palette[name]);
  const shell = (area, title, content, file = '', drawer = menu('', version), canonical = file) => `<!doctype html>
<html lang="en" data-base="${BASE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${DESCRIPTION}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${DESCRIPTION}">
${canonical === PAGES.notFound ? '' : `<link rel="canonical" href="${SITE}${BASE}${addressOf(canonical)}">
<meta property="og:url" content="${SITE}${BASE}${addressOf(canonical)}">`}
<meta property="og:type" content="website">
<meta name="theme-color" content="${groundLight}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${groundDark}" media="(prefers-color-scheme: dark)">
<meta property="og:image" content="${SITE}${BASE}assets/social.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${BASE}favicon.ico" sizes="32x32">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<script>document.documentElement.dataset.js = '';</script>
<script>${read('web/src/theme.js')}</script>
<link rel="stylesheet" href="${BASE}lib/dist/ristrel-all.min.css">
<link rel="stylesheet" href="${BASE}assets/site.css">
${withThemesPage(file) ? `<link rel="stylesheet" href="${BASE}assets/theme-samples.css">` : ''}
${withIcons(file) ? `<link rel="stylesheet" href="${BASE}lib/icons.css">` : ''}
<script type="module" src="${BASE}assets/site.js"></script>
${file === PAGES.icons + 'index.html' ? `<script type="module" src="${BASE}assets/icons-page.js"></script>` : ''}
${file === PAGES.button ? `<script type="module" src="${BASE}assets/button-page.js"></script>` : ''}
${withThemesPage(file) ? `<script type="module" src="${BASE}assets/themes-page.js"></script>` : ''}
${file === PAGES.builder + 'index.html' ? `<script type="module" src="${BASE}assets/builder-page.js"></script>` : ''}
</head>
<body>
${header(area).replace('VERSION', version)}
${content}
${drawer}
${dialog}
<p class="rl-visually-hidden" id="said" role="status"></p>
${footer(version)}
</body>
</html>
`;

  const set = iconFiles(from);
  const spriteText = readFileSync(set.sprite);
  const icons = { count: set.data.icons.length, solids: set.data.icons.filter((i) => i.solid).length, spriteBytes: spriteText.length, spriteGzip: gzipSync(spriteText, { level: 9 }).length, cssGzip: gzipSync(readFileSync(set.css), { level: 9 }).length };
  const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
  const iconSizes = { sprite: icons.spriteGzip.toLocaleString('en-US'), one: gz(set.one), render: gz(set.render) };
  const themeCount = Object.keys(JSON.parse(readFileSync(path('packages/ristrel/tokens/themes.json'), 'utf8'))).length;
  const list = [['ristrel.min.css', 'Components, tokens, base styles', '/css/min'], ['primitives.css', 'Display type, band, rule, quote, avatar, ratio, grid options', '/primitives.css'], ['columns.css', 'Columns, spans, starts and order by size', '/columns.css'], ['labels.css', 'Badge, pill, rating, icon', '/labels.css'], ['surfaces.css', 'Surface, elevation, glass', '/surfaces.css'], ['overlay.css', 'Media, overlay, scroll row', '/overlay.css'], ['patterns.css', 'Header, menu button, theme button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder', '/patterns.css'], ['extras.css', 'Toast, spinner, pagination, list group', '/extras.css'], ['screens.css', 'Metric, segmented control, plan, shell, docs layout, timeline, empty state, charts, releases', '/screens.css'], ['interactive.css', 'Navigation as a menu, dialog parts, close button, button group, tooltip, carousel, steps, notice tones', '/interactive.css'], ['motion.css', 'Hover effects, transitions, entry of blocks and dialogs, reveal on scroll', '/motion.css'], ['content.css', 'Titles of level four to six, quote, rule, meter, slider with a filled track, larger targets for a finger', '/content.css'], ['stage.css', 'Stage, cut bands, giant type, marquee, masks, bento, masonry, stacked cards, case study', '/stage.css'], ['motion-scroll.css', 'Motion that follows the scroll, pinned scene, reading progress, sequence', '/motion-scroll.css'], ['apps.css', 'Command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue', '/apps.css'], ['themes.css', `${themeCount} looks set by data-rl-look`, '/themes.css']]
    .map(([name, adds, entry]) => ({ name, adds, gzip: gz(exported(entry)) }));
  const { docs, comp, reference, changelog, overview, examples, recipes } = contentPages({ tokens, icons, files: { version, list } });
  // The order of the side navigation is the order of Previous and Next.
  const ordered = [...docs, ...comp, ...reference, changelog].sort((a, b) => GROUPS.indexOf(groupOf(a)) - GROUPS.indexOf(groupOf(b)) || FINER.indexOf(a.group) - FINER.indexOf(b.group));
  const gallery = { file: PAGES.icons + 'index.html', group: null, area: 'icons', label: 'Icons', title: 'Icons', edit: 'packages/ristrel-icons/', toc: set.data.categories.map((c) => ({ id: `group-${c.id}`, text: c.label })), body: '' };
  const n = (v) => v.toLocaleString('en-US');
  Object.assign(examples, { body: examplesBody(), toc: examplesContents() });
  recipes.body = recipesBody();
  // The weights of the release being written beside the ones published in 0.6.0 (measured then, kept in the changelog test).
  const before = { 'ristrel.min.css': 6046, 'patterns.css': 2111, 'themes.css': 1785, 'ristrel-all.min.css': 12210 };
  const after = { ...Object.fromEntries(list.map((f) => [f.name, f.gzip])), 'ristrel-all.min.css': gz(exported('/all.css')) };
  const weightTable = table(['File', '0.6.0', version], Object.keys(before).map((name) => [`<code>${name}</code>`, `${n(before[name])} B`, `${n(after[name])} B`]), 'Sizes, gzip');
  Object.assign(changelog, changelogBody(weightTable));
  Object.assign(overview, { body: '', toc: componentsContents });
  const pages = [...ordered, overview, examples, recipes, gallery];
  const main = (body) => `<main id="content" tabindex="-1">${body}</main>`;
  const drawerFor = (current) => menu(current, version, ordered);
  const behaviorGzip = JSON.parse(read('benchmarks/results/compare.json')).ristrel.js.gzip;
  const themeData = JSON.parse(readFileSync(path('packages/ristrel/tokens/themes.json'), 'utf8'));
  const dependencies = Object.keys(JSON.parse(readFileSync(exported('/package.json'), 'utf8')).dependencies ?? {}).length;
  const homeFacts = {
    looks: Object.entries(themeData).map(([slug, t]) => [slug, t.title]),
    icons: { count: icons.count, names: ['cart', 'truck', 'search', 'menu', 'filter', 'close', 'plus', 'minus', 'star', 'home', 'user', 'bell'].filter((name) => set.data.icons.some((i) => i.name === name)) },
    figures: [[`${n(list[0].gzip)} B`, 'Core stylesheet, gzip', 'file-code'], [`${n(behaviorGzip)} B`, 'Behavior module, gzip', 'bolt'], [String(dependencies), 'Runtime dependencies', 'package-check'], [String(icons.count), 'Icons in the set', 'grid']],
  };
  const files = {
    'index.html': shell('', 'ristrel', main(home({ version, examples: examples.toc.length, components: comp.length, icons: icons.count, looks: homeFacts.looks, figures: homeFacts.figures })), 'index.html'),
    [PAGES.notFound]: shell('', 'Page not found, ristrel', main(notFound()), PAGES.notFound),
  };
  ordered.forEach((p, i) => { files[p.file] = shell(p.area, `${escape(p.title)}, ristrel`, reading(p, ordered[i - 1], ordered[i + 1], side(p.file, ordered)), p.file, drawerFor(p.file)); });
  files[gallery.file] = shell('icons', 'Icons, ristrel', main(iconsPage({ ...set.data, sizes: iconSizes })), gallery.file);
  // The two folders a person types: the list of the documentation, and the changelog under its other address.
  files['docs/index.html'] = shell('docs', 'Documentation, ristrel', main(docsIndex(ordered)), 'docs/index.html', drawerFor('docs/'));
  files['changelog/index.html'] = shell('changelog', 'Changelog, ristrel', main(changelog.body), 'changelog/index.html', undefined, changelog.file);
  const builderFile = PAGES.builder + 'index.html';
  files[builderFile] = shell('builder', 'Theme builder, ristrel', main(builderPage({ version })), builderFile);
  for (const p of [examples, recipes]) files[p.file] = shell(p.area, `${escape(p.title)}, ristrel`, main(p.body), p.file);
  files[overview.file] = shell(overview.area, 'Components, ristrel', main(componentsIndex(comp)), overview.file, drawerFor(overview.file));
  files[changelog.file] = shell('changelog', 'Changelog, ristrel', main(changelog.body), changelog.file);
  for (const [file, html] of Object.entries(files)) write(file, html);
  for (const [file, html] of demoFiles()) write(file, html);

  cpSync(path('docs/brand/social.jpg'), resolve(out, 'assets/social.jpg'));
  cpSync(exported('/css/min'), resolve(out, 'lib/ristrel.min.css'));
  cpSync(exported('/css'), resolve(out, 'lib/dist/ristrel.css'));
  cpSync(exported('/utilities.css'), resolve(out, 'lib/dist/ristrel-utilities.min.css'));
  cpSync(exported('/primitives.css'), resolve(out, 'lib/dist/ristrel-primitives.min.css'));
  cpSync(exported('/columns.css'), resolve(out, 'lib/dist/ristrel-columns.min.css'));
  cpSync(exported('/interactive.css'), resolve(out, 'lib/dist/ristrel-interactive.min.css'));
  cpSync(exported('/labels.css'), resolve(out, 'lib/dist/ristrel-labels.min.css'));
  cpSync(exported('/surfaces.css'), resolve(out, 'lib/dist/ristrel-surfaces.min.css'));
  cpSync(exported('/overlay.css'), resolve(out, 'lib/dist/ristrel-overlay.min.css'));
  cpSync(exported('/patterns.css'), resolve(out, 'lib/dist/ristrel-patterns.min.css'));
  cpSync(exported('/extras.css'), resolve(out, 'lib/dist/ristrel-extras.min.css'));
  cpSync(exported('/screens.css'), resolve(out, 'lib/dist/ristrel-screens.min.css'));
  cpSync(exported('/motion.css'), resolve(out, 'lib/dist/ristrel-motion.min.css'));
  for (const name of ['content', 'stage', 'motion-scroll', 'apps']) cpSync(exported(`/${name}.css`), resolve(out, `lib/dist/ristrel-${name}.min.css`));
  cpSync(exported('/themes.css'), resolve(out, 'lib/dist/ristrel-themes.min.css'));
  cpSync(exported('/all.css'), resolve(out, 'lib/dist/ristrel-all.min.css'));
  // The files for AI agents are at the root of the site, as the package ships them.
  for (const file of ['llms.txt', 'llms-full.txt']) cpSync(resolve(dirname(exported('/package.json')), file), resolve(out, file));
  cpSync(dirname(exported('/behavior')), resolve(out, 'lib/behavior'), { recursive: true });
  cpSync(set.css, resolve(out, 'lib/icons.css'));
  cpSync(set.sprite, resolve(out, 'assets/icons.svg'));
  cpSync(set.json, resolve(out, 'assets/icons.json'));
  for (const file of ['site.css', 'site.js', 'icons-page.js']) cpSync(path(`web/src/${file}`), resolve(out, 'assets', file));
  // The builder runs the same color code as the build. Whole-line comments and indentation are dropped from the copies it loads.
  const lean = (text) => text.split('\n').filter((l) => !/^\s*\/\//.test(l) && l.trim()).map((l) => l.trim()).join('\n') + '\n';
  cpSync(path('web/src/theme-samples.css'), resolve(out, 'assets/theme-samples.css'));
  for (const file of ['web/src/builder-page.js', 'scripts/theme-core.js', 'web/src/button-page.js', 'web/src/playground.js', 'web/src/themes-page.js']) write(`assets/${file.split('/').pop()}`, lean(readFileSync(path(file), 'utf8')));
  cpSync(path('web/assets/builder-hero.svg'), resolve(out, 'assets/builder-hero.svg'));
  cpSync(path('web/assets/screenshots'), resolve(out, 'assets/screenshots'), { recursive: true });
  cpSync(path('web/assets/thumbs'), resolve(out, 'assets/thumbs'), { recursive: true });
  // The recipes load their pictures from ../photos and their demonstration script from their own folder.
  cpSync(path('docs/photos'), resolve(out, 'photos'), { recursive: true });
  for (const file of ['simulation.js', 'motion.js', 'theme.js']) cpSync(path(`docs/recipes/${file}`), resolve(out, 'recipes', file));
  // The images of the extension are kept with it and served from here, so the site makes no request elsewhere.
  cpSync(path('vscode/images'), resolve(out, 'assets/editor'), { recursive: true });

  const index = [{ section: 'Home', page: 'ristrel', title: 'ristrel', url: BASE }, ...pages.flatMap((p) => {
    const section = p.group ? groupOf(p) : MAIN.find(([, , id]) => id === p.area)[0];
    const url = BASE + p.file.replace(/(^|\/)index\.html$/, '$1');
    return [{ section, page: p.title, title: p.title, url }, ...p.toc.map((h) => ({ section, page: p.title, title: h.text, url: `${url}#${h.id}`, keywords: h.keywords }))];
  })];
  index.push({ section: 'Tools', page: 'Theme builder', title: 'Theme builder', url: BASE + PAGES.builder }, ...['Contrast of every pair', 'Export', 'The themes of this build'].map((t) => ({ section: 'Tools', page: 'Theme builder', title: t, url: `${BASE}${PAGES.builder}#${{ 'Contrast of every pair': 'contrast', Export: 'export' }[t] ?? 'eight'}` })));
  // One entry per custom property, found by its name and sent to the table of the page that lists it.
  for (const p of pages) {
    const table = p.body?.split('id="custom-properties"')[1]?.split('<h2')[0] ?? '';
    for (const m of table.matchAll(/<td><code>(--rl-[a-z0-9-]+)<\/code><\/td>/g)) index.push({ section: 'Variables', page: p.title, title: m[1], url: `${BASE}${p.file}#custom-properties` });
  }
  // One entry per icon, found by its name, its aliases and its tags.
  for (const i of set.data.icons) index.push({ section: 'Icons', page: 'Icons', title: i.name, url: `${BASE}icons/#${i.name}`, keywords: [...i.aliases, ...i.tags].join(' ') });
  // One entry per recipe, found by its name and by what it is for.
  for (const r of recipeList()) index.push({ section: 'Recipes', page: 'Recipes', title: r.title.split(':')[0], url: `${BASE}recipes/${r.name}`, keywords: `${r.kind} ${r.look ?? ''}` });
  write('assets/search.json', JSON.stringify(index));
  // Every page of the site, the pages of the demos excluded, as the address a visitor reaches.
  const address = (url) => `${SITE}${url}`;
  const urls = [BASE, `${BASE}docs/`, ...pages.map((p) => BASE + p.file.replace(/(^|\/)index\.html$/, '$1'))];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `<url><loc>${address(url)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${address(BASE)}sitemap.xml\n`);
  write('favicon.svg', favicon);
  cpSync(path('docs/brand/favicon.ico'), resolve(out, 'favicon.ico'));
  write('assets/logo.svg', logoFile);
  write('.nojekyll', '');
  return pages;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? 'dist-next';
  console.log(`${build(path(`web/${out}`)).length + 2} pages, web/${out}, base ${BASE}`);
}
