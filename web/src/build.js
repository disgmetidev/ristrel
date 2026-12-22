// The new site. Output: web/dist-next/. Every page is made from a source in the repository (see pages.js).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { startTabs } from './installation.js';
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { path, read } from '../lib/sources.js';
import { copy, quiet } from './blocks.js';
import { contentPages, demoFiles, REPO } from './pages.js';
import { highlight } from './highlight.js';
import { iconFiles, iconsPage } from './icons.js';
import { builderPage } from './builder.js';

export const PAGES = { home: '', install: 'docs/installation.html', components: 'components/', icons: 'icons/', builder: 'theme-builder/', button: 'components/button.html', examples: 'examples/', changelog: 'changelog.html', notFound: '404.html', optimize: 'docs/optimize.html', layers: 'docs/layers.html', typography: 'docs/typography.html', textFields: 'forms/text-fields.html', helpers: 'docs/helpers.html', spacing: 'docs/utilities-spacing.html' };
// [folder, family, weight, preload]. Preloaded are the faces that draw the first screen.
export const FONTS = [
  ['ibm-plex-sans', 'IBM Plex Sans', 400, true], ['ibm-plex-sans', 'IBM Plex Sans', 600, true],
  ['ibm-plex-sans-condensed', 'IBM Plex Sans Condensed', 600, true],
  ['ibm-plex-mono', 'IBM Plex Mono', 400, false],
];
// Where the site is served; the sitemap needs whole addresses.
const SITE = process.env.SITE_ORIGIN ?? 'https://disgmetidev.github.io';
// Five groups in the side navigation. The pages keep the finer group they are written in; it only orders them inside a group.
const GROUPS = ['Getting started', 'Customize', 'Layout', 'Components', 'Reference'];
const FINER = ['Getting started', 'Customize', 'Layout', 'Content', 'Components', 'Forms', 'Helpers', 'Utilities', 'Reference'];
const GROUP_OF = { Content: 'Layout', Forms: 'Components', Helpers: 'Components', Utilities: 'Reference' };
const groupOf = (page) => GROUP_OF[page.group] ?? page.group;
const MAIN = [['Docs', PAGES.install, 'docs'], ['Examples', PAGES.examples, 'examples'], ['Components', PAGES.components, 'components'], ['Icons', PAGES.icons, 'icons'], ['Changelog', PAGES.changelog, 'changelog']];

const brand = (name) => readFileSync(path(`docs/brand/${name}.svg`), 'utf8');
// The logo is one cached file, drawn through <use>. The ink follows the text color and the bar follows the
// color mode (--logo-bar in site.css); both are inherited by the file's shapes.
const logoFile = brand('ristrel-logo')
  .replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg"><symbol id="logo" viewBox="10 22 291 82">')
  .replace(/<\/svg>\s*$/, '</symbol></svg>\n')
  .replace(/<rect width="343" height="140"[^>]*\/>/, '')
  .replace('fill="#00616B"', 'style="fill:var(--logo-bar)"')
  .replaceAll('#15181A', 'currentColor')
  .replace(/\d+\.\d{2,}/g, (n) => Number(n).toFixed(1)); // the outlines are drawn at 22 px, more digits only weigh
const logo = `<svg class="logo" width="78" height="22" role="img" aria-label="ristrel"><use href="${BASE}assets/logo.svg#logo"/></svg>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 0 82 82"><style>.o{fill:none;stroke:#15181A;stroke-width:12}.b{fill:#00616B}@media (prefers-color-scheme:dark){.o{stroke:#ECEFF1}.b{fill:#4FD6DE}}</style>${brand('ristrel-mark').match(/<g [^>]*>([\s\S]*)<\/g>/)[1].replace('fill="none" stroke="#15181A" stroke-width="12"', 'class="o"').replace('fill="#00616B"', 'class="b"')}</svg>\n`;

const header = (area) => `<a class="rl-skip" href="#content">Skip to content</a>
<header class="top">
<button type="button" class="rl-button narrow" data-rl-emphasis="quiet" data-rl-size="small" popovertarget="side">Menu</button>
<a class="brand" href="${BASE}">${logo}</a>
<nav class="rl-nav wide" aria-label="Main"><ul class="rl-row">${MAIN.map(([label, url, id]) => `<li><a href="${BASE}${url}"${id === area ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>
<button type="button" class="find" id="open-search" aria-haspopup="dialog"><svg class="narrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" d="M11 11l4 4M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10z"/></svg><span class="narrow hidden-text">Search</span><span class="wide">Search</span><kbd class="rl-kbd wide">Ctrl K</kbd></button>
<a class="wide plain" href="${REPO}">Repository</a>
<span class="version wide">VERSION</span>
<button type="button" ${quiet} id="theme">Dark</button>
</header>`;

// The footer lists only pages that exist.
const FOOT = (version) => [
  ['Docs', [['Installation', PAGES.install], ['Theming', 'docs/theming.html'], ['Browser support', 'docs/browsers.html'], ['Accessibility', 'docs/accessibility.html']]],
  ['Library', [['Components', PAGES.components], ['Icons', PAGES.icons], ['Examples', PAGES.examples]]],
  ['Tools', [['Theme builder', PAGES.builder], ['VS Code extension', 'docs/editor.html'], ['Changelog', PAGES.changelog]]],
  ['Project', [['Repository', REPO, true], ['Limitations', 'docs/limitations.html'], ['License', REPO + '/blob/main/LICENSE', true]]],
];
const footer = (version) => `<footer class="foot"><div class="foot-in">
<div class="foot-about"><a class="brand" href="${BASE}">${logo}</a><p>CSS components, layout primitives and themes on native HTML. MIT license. No analytics, no third party requests.</p></div>
${FOOT(version).map(([name, links]) => `<nav aria-label="${name}"><h2>${name}</h2><ul>${links.map(([label, url, external]) => `<li><a href="${external ? url : BASE + url}">${label}</a></li>`).join('')}</ul></nav>`).join('\n')}
</div><p class="foot-end">ristrel ${version}. Sizes and versions on this site are read from the build.</p></footer>`;

const dialog = `<dialog class="rl-dialog" id="find" aria-labelledby="find-title"><div class="rl-stack">
<h2 id="find-title">Search</h2>
<label class="rl-label" for="query">Pages and headings</label>
<input class="rl-input" id="query" type="search" role="combobox" aria-expanded="false" aria-controls="results" aria-autocomplete="list" autocomplete="off">
<ul id="results" role="listbox" aria-label="Results"></ul>
<p class="hidden-text" id="count" role="status"></p>
<form method="dialog"><button class="rl-button" data-rl-size="small">Close</button></form>
</div></dialog>`;

function side(current, version, pages) {
  const list = (links) => `<ul class="rl-stack">${links.map(([label, href]) => `<li><a href="${href}"${href === BASE + current ? ' aria-current="page"' : ''}>${escape(label)}</a></li>`).join('')}</ul>`;
  const group = (name) => `<h2>${name}</h2>${list(pages.filter((p) => groupOf(p) === name).map((p) => [p.label, BASE + p.file]))}`;
  return `<nav id="side" class="rl-nav" popover aria-label="Documentation"><div class="rail">
<div class="in-menu"><h2>ristrel ${version}</h2>${list([...MAIN.map(([l, u]) => [l, BASE + u]), ['Repository', REPO]])}</div>
${GROUPS.map(group).join('\n')}
</div></nav>`;
}

// Weights come from the file being served and from the last benchmark run, never typed.
function weights(cssFile) {
  const css = gzipSync(readFileSync(cssFile), { level: 9 }).length;
  const { js } = JSON.parse(read('benchmarks/results/compare.json')).ristrel;
  return `CSS ${css.toLocaleString('en-US')} B and JavaScript ${js.gzip.toLocaleString('en-US')} B, gzip.`;
}

// The body of every panel is the same string. The panels differ only in custom properties (site.css).
const SAMPLE = `<label class="rl-field"><span class="rl-label">Delivery contact</span><input class="rl-input" type="email" placeholder="name@example.com"></label>
<label class="rl-field"><span class="rl-label">Yard</span><select class="rl-input"><option>North</option><option>Harbour</option></select></label>
<div class="rl-row"><button class="rl-button" type="button" data-rl-emphasis="solid">Save delivery</button><button class="rl-button" type="button">Clear</button></div>
<p class="rl-notice">Delivery saved. The driver receives it today.</p>`;

function home(version, cssFile, facts) {
  const [, title, lede, heading, note] = read('docs/site/home.md').match(/^# (.+)\n\n(.+)\n\n## (.+)\n\n(.+)/);
  const [, editorTitle, editorText] = read('docs/site/home.md').match(/\n## (Use it in [^\n]+)\n\n(.+)\s*$/);
  const sample = ([slug, name]) => `<article class="sample${slug ? '' : ' is-on'}" id="look-${slug || 'default'}"${slug ? ` data-rl-look="${slug}"` : ''}>
<header><h3>${name}</h3><span>${slug ? `data-rl-look="${slug}"` : 'library defaults'}</span></header>
<div class="sample-body rl-stack">${SAMPLE}</div>
<p class="spec"></p>
</article>`;
  const looks = [['', 'Default'], ...facts.looks];
  const figure = ([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  const use = (name) => `<svg class="rl-icon" aria-hidden="true" focusable="false"><use href="${BASE}assets/icons.svg#${name}"/></svg>`;
  return `<div class="hero">
<div class="rl-stack">
<h1 class="rl-display">${title}</h1>
<p class="lede">${lede}</p>
</div>
<div class="rl-stack">
<div class="install"><code>${highlight('npm install @disgmetidev/ristrel', 'sh')}</code>${copy('install command')}</div>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}${PAGES.install}">Read the documentation</a><a class="rl-button" data-rl-emphasis="quiet" href="${BASE}${PAGES.examples}">Browse examples</a><a class="rl-button" data-rl-emphasis="quiet" href="${BASE}recipes/">Recipes</a></div>
<p class="meta">For an AI agent: <a href="${BASE}llms.txt">llms.txt</a> holds the rules and the vocabulary, and <a href="${BASE}docs/ai.html">ristrel check</a> checks the page it wrote.</p>
</div>
</div>
<section class="quick rl-stack" aria-labelledby="quick">
<h2 id="quick">Start a page</h2>
<p>A complete page that needs nothing installed. <a href="${BASE}docs/first-page.html">Your first page</a> builds on it, and the <a href="${BASE}docs/layout-guide.html">layout guide</a> says which piece to use for what.</p>
${startTabs(version, 'home')}
</section>
<section class="live" aria-labelledby="themes">
<div class="rl-stack live-text"><h2 id="themes">${heading}</h2><p>${note}</p>
<div class="live-chips rl-row" role="group" aria-label="Theme">${looks.map(([slug, name]) => `<button type="button" class="rl-button" data-rl-size="small" data-look="${slug || 'default'}" aria-pressed="${!slug}">${name}</button>`).join('')}</div>
<div class="live-tools rl-row"><div class="rl-row" role="group" aria-label="Color mode">${['auto', 'light', 'dark'].map((m) => `<button type="button" class="rl-button" data-rl-size="small" data-mode="${m}" aria-pressed="${m === 'auto'}">${m[0].toUpperCase()}${m.slice(1)}</button>`).join('')}</div><button type="button" class="rl-button" data-rl-emphasis="solid" data-rl-size="small" id="copy-page">Copy a page with this look</button></div>
<p class="meta"><a href="${BASE}docs/theming.html">How theming works</a>. <a href="${BASE}${PAGES.builder}">Make your own in the Theme builder</a>.</p></div>
<div class="looks">${looks.map(sample).join('\n')}</div>
</section>
<section class="figures-band rl-stack" aria-labelledby="figures">
<h2 id="figures">Measured in this build</h2>
<dl class="figures">${facts.figures.map(figure).join('')}</dl>
<p class="meta">Read from the files of this build and from the last benchmark run when the site is made. ${weights(cssFile)}</p>
</section>
<section class="icons-band rl-stack" aria-labelledby="icons-home">
<h2 id="icons-home">${facts.icons.count} icons on one grid</h2>
<p>Outline icons with square caps and one stroke weight that you set from CSS. Search them, copy the name, the markup or the SVG.</p>
<ul class="icon-strip" aria-label="Some of the icons">${facts.icons.names.map((n) => `<li>${use(n)}<span>${n}</span></li>`).join('')}</ul>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}${PAGES.icons}">Browse the icons</a></div>
</section>
<section class="builder-band rl-stack" aria-labelledby="builder-home">
<h2 id="builder-home">Theme builder</h2>
<p>Pick one color. The builder derives the color roles for light and dark, checks every pair at 4.5:1 and writes the CSS and the JSON.</p>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="${BASE}${PAGES.builder}">Open the Theme builder</a></div>
</section>
<section class="editor-band rl-stack" aria-labelledby="editor">
<h2 id="editor">${editorTitle}</h2>
<p>${editorText}</p>
<div class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel">Install from the Marketplace</a><a class="rl-button" data-rl-emphasis="quiet" href="${BASE}docs/editor.html">See what it does</a></div>
</section>`;
}

// A page of the documentation: title, contents, text, and a link to the neighbours.
function reading(p, previous, next) {
  const source = p.edit.endsWith('/') ? `<a href="${REPO}/tree/main/${p.edit}">View the sources in the repository</a>` : `<a href="${REPO}/edit/main/${p.edit}">Edit this page in the repository</a>`;
  const neighbour = (page, word) => (page ? `<a class="step" href="${BASE}${page.file}" rel="${word === 'Next' ? 'next' : 'prev'}"><span>${word}</span><strong>${escape(page.label)}</strong></a>` : '');
  return `<div class="reading">
<header class="title rl-stack"><p class="crumb">${p.area === 'components' ? 'Components' : 'Docs'} / ${escape(p.group ? groupOf(p) : p.label)}</p><h1 class="rl-display">${escape(p.title)}</h1></header>
${p.toc.length > 1 ? `<nav class="toc rl-nav" aria-label="On this page"><div><h2>On this page</h2><ul class="rl-stack">${p.toc.map((h) => `<li><a href="#${h.id}">${escape(h.text)}</a></li>`).join('')}</ul></div></nav>` : ''}
<article class="content">${p.body}
<p class="meta edit">${source}</p>
${previous || next ? `<nav aria-label="Previous and next" class="rl-row pager">${neighbour(previous, 'Previous')}${neighbour(next, 'Next')}</nav>` : ''}</article>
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
  const preload = FONTS.filter(([, , , first]) => first).map(([folder, , weight]) => `<link rel="preload" href="${BASE}assets/fonts/${folder}-latin-${weight}-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
  // The icons stylesheet is loaded only by the pages that draw icons.
  const withHome = (file) => file === 'index.html';
  const withThemesPage = (file) => file === 'components/themes.html';
  const withOverlay = (file) => file === PAGES.builder + 'index.html';
  const withIcons = (file) => withHome(file) || file === PAGES.icons + 'index.html' || file === 'docs/icons.html' || file === PAGES.button;
  const shell = (area, title, content, file = '') => `<!doctype html>
<html lang="en" data-base="${BASE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<script>document.documentElement.dataset.js = '';</script>
<script>${read('web/src/theme.js')}</script>
${preload}
<link rel="stylesheet" href="${BASE}lib/ristrel.min.css">
<link rel="stylesheet" href="${BASE}lib/dist/ristrel-primitives.min.css">
<link rel="stylesheet" href="${BASE}assets/site.css">
${withThemesPage(file) ? `<link rel="stylesheet" href="${BASE}assets/theme-samples.css"><link rel="stylesheet" href="${BASE}lib/dist/ristrel-labels.min.css"><link rel="stylesheet" href="${BASE}lib/dist/ristrel-surfaces.min.css">` : ''}
${withHome(file) || withThemesPage(file) ? `<link rel="stylesheet" href="${BASE}lib/dist/ristrel-themes.min.css">` : ''}
${withOverlay(file) ? `<link rel="stylesheet" href="${BASE}lib/dist/ristrel-overlay.min.css">` : ''}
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
${dialog}
<p class="hidden-text" id="said" role="status"></p>
${footer(version)}
</body>
</html>
`;

  const set = iconFiles(from);
  const spriteText = readFileSync(set.sprite);
  const icons = { count: set.data.icons.length, spriteBytes: spriteText.length, spriteGzip: gzipSync(spriteText, { level: 9 }).length, cssGzip: gzipSync(readFileSync(set.css), { level: 9 }).length };
  const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
  const themeCount = Object.keys(JSON.parse(readFileSync(path('packages/ristrel/tokens/themes.json'), 'utf8'))).length;
  const list = [['ristrel.min.css', 'Components, tokens, base styles', '/css/min'], ['primitives.css', 'Display type, band, rule, quote, avatar, ratio, grid options', '/primitives.css'], ['labels.css', 'Badge, pill, rating', '/labels.css'], ['surfaces.css', 'Surface, elevation, glass', '/surfaces.css'], ['overlay.css', 'Media, overlay, scroll row', '/overlay.css'], ['patterns.css', 'Header, menu button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder', '/patterns.css'], ['extras.css', 'Toast, spinner, pagination, list group', '/extras.css'], ['themes.css', `${themeCount} looks set by data-rl-look`, '/themes.css']]
    .map(([name, adds, entry]) => ({ name, adds, gzip: gz(exported(entry)) }));
  const { docs, comp, reference, changelog, overview, examples, recipes } = contentPages({ tokens, icons, files: { version, list } });
  // The order of the side navigation is the order of Previous and Next.
  const ordered = [...docs, ...comp, ...reference, changelog].sort((a, b) => GROUPS.indexOf(groupOf(a)) - GROUPS.indexOf(groupOf(b)) || FINER.indexOf(a.group) - FINER.indexOf(b.group));
  const gallery = { file: PAGES.icons + 'index.html', group: null, area: 'icons', label: 'Icons', title: 'Icons', edit: 'packages/ristrel-icons/', toc: set.data.categories.map((c) => ({ id: `group-${c.id}`, text: c.label })), body: '' };
  const pages = [...ordered, overview, examples, recipes, gallery];
  const main = (body) => `<main id="content" tabindex="-1">${body}</main>`;
  const columns = (current, body) => `<div class="rl-sidebar docs">${side(current, version, ordered)}${main(body)}</div>`;
  const behaviorGzip = JSON.parse(read('benchmarks/results/compare.json')).ristrel.js.gzip;
  const themeData = JSON.parse(readFileSync(path('packages/ristrel/tokens/themes.json'), 'utf8'));
  const dependencies = Object.keys(JSON.parse(readFileSync(exported('/package.json'), 'utf8')).dependencies ?? {}).length;
  const n = (v) => v.toLocaleString('en-US');
  const homeFacts = {
    looks: Object.entries(themeData).map(([slug, t]) => [slug, t.title]),
    icons: { count: icons.count, names: ['cart', 'truck', 'search', 'menu', 'filter', 'close', 'plus', 'minus', 'star', 'home', 'user', 'bell'].filter((name) => set.data.icons.some((i) => i.name === name)) },
    figures: [[`${n(list[0].gzip)} B`, 'Core stylesheet, gzip'], [`${n(behaviorGzip)} B`, 'Behavior module, gzip'], [String(dependencies), 'Runtime dependencies'], [String(list.length), 'CSS files, one of them the core'], [String(themeCount), 'Themes in themes.css'], [String(icons.count), 'Icons in the set']],
  };
  const files = {
    'index.html': shell('', 'ristrel', `<div class="landing">${main(home(version, exported('/css/min'), homeFacts))}</div>${side('', version, ordered)}`, 'index.html'),
    [PAGES.notFound]: shell('', 'Page not found, ristrel', columns('', '<div class="content"><h1>Page not found</h1><p>This address has no page. Start from the <a href="' + BASE + '">home page</a>, or press Ctrl K to search.</p></div>')),
  };
  ordered.forEach((p, i) => { files[p.file] = shell(p.area, `${escape(p.title)}, ristrel`, columns(p.file, reading(p, ordered[i - 1], ordered[i + 1])), p.file); });
  files[gallery.file] = shell('icons', 'Icons, ristrel', `<div class="landing">${main(iconsPage({ version: set.data.version, ...set.data }))}</div>${side('', version, ordered)}`, gallery.file);
  const builderFile = PAGES.builder + 'index.html';
  files[builderFile] = shell('builder', 'Theme builder, ristrel', `<div class="landing">${main(builderPage({ version }))}</div>${side('', version, ordered)}`, builderFile);
  for (const p of [overview, examples, recipes]) files[p.file] = shell(p.area, `${escape(p.title)}, ristrel`, columns(p.file, reading(p)));
  for (const [file, html] of Object.entries(files)) write(file, html);
  for (const [file, html] of demoFiles()) write(file, html);

  cpSync(exported('/css/min'), resolve(out, 'lib/ristrel.min.css'));
  cpSync(exported('/css'), resolve(out, 'lib/dist/ristrel.css'));
  cpSync(exported('/utilities.css'), resolve(out, 'lib/dist/ristrel-utilities.min.css'));
  cpSync(exported('/primitives.css'), resolve(out, 'lib/dist/ristrel-primitives.min.css'));
  cpSync(exported('/labels.css'), resolve(out, 'lib/dist/ristrel-labels.min.css'));
  cpSync(exported('/surfaces.css'), resolve(out, 'lib/dist/ristrel-surfaces.min.css'));
  cpSync(exported('/overlay.css'), resolve(out, 'lib/dist/ristrel-overlay.min.css'));
  cpSync(exported('/patterns.css'), resolve(out, 'lib/dist/ristrel-patterns.min.css'));
  cpSync(exported('/extras.css'), resolve(out, 'lib/dist/ristrel-extras.min.css'));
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
  for (const [folder, , weight] of FONTS) {
    const file = `${folder}-latin-${weight}-normal.woff2`;
    mkdirSync(resolve(out, 'assets/fonts'), { recursive: true });
    cpSync(path(`node_modules/@fontsource/${folder}/files/${file}`), resolve(out, 'assets/fonts', file));
    cpSync(path(`node_modules/@fontsource/${folder}/LICENSE`), resolve(out, 'assets/fonts', `LICENSE-${folder}.txt`));
  }
  cpSync(path('web/assets/screenshots'), resolve(out, 'assets/screenshots'), { recursive: true });
  // The recipes load their pictures from ../photos and their demonstration script from their own folder.
  cpSync(path('docs/photos'), resolve(out, 'photos'), { recursive: true });
  cpSync(path('docs/recipes/simulation.js'), resolve(out, 'recipes/simulation.js'));
  // The images of the extension are kept with it and served from here, so the site makes no request elsewhere.
  cpSync(path('vscode/images'), resolve(out, 'assets/editor'), { recursive: true });

  const index = [{ section: 'Home', page: 'ristrel', title: 'ristrel', url: BASE }, ...pages.flatMap((p) => {
    const section = p.group ? groupOf(p) : MAIN.find(([, , id]) => id === p.area)[0];
    const url = BASE + p.file.replace(/(^|\/)index\.html$/, '$1');
    return [{ section, page: p.title, title: p.title, url }, ...p.toc.map((h) => ({ section, page: p.title, title: h.text, url: `${url}#${h.id}` }))];
  })];
  index.push({ section: 'Tools', page: 'Theme builder', title: 'Theme builder', url: BASE + PAGES.builder }, ...['Contrast of every pair', 'Export', 'The themes of this build'].map((t) => ({ section: 'Tools', page: 'Theme builder', title: t, url: `${BASE}${PAGES.builder}#${{ 'Contrast of every pair': 'contrast', Export: 'export' }[t] ?? 'eight'}` })));
  // One entry per custom property, found by its name and sent to the table of the page that lists it.
  for (const p of pages) {
    const table = p.body?.split('id="custom-properties"')[1]?.split('<h2')[0] ?? '';
    for (const m of table.matchAll(/<td><code>(--rl-[a-z0-9-]+)<\/code><\/td>/g)) index.push({ section: 'Variables', page: p.title, title: m[1], url: `${BASE}${p.file}#custom-properties` });
  }
  // One entry per icon, found by its name, its aliases and its tags.
  for (const i of set.data.icons) index.push({ section: 'Icons', page: 'Icons', title: i.name, url: `${BASE}icons/#${i.name}`, keywords: [...i.aliases, ...i.tags].join(' ') });
  write('assets/search.json', JSON.stringify(index));
  // Every page of the site, the pages of the demos excluded, as the address a visitor reaches.
  const address = (url) => `${SITE}${url}`;
  const urls = [BASE, ...pages.map((p) => BASE + p.file.replace(/(^|\/)index\.html$/, '$1'))];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `<url><loc>${address(url)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${address(BASE)}sitemap.xml\n`);
  write('favicon.svg', favicon);
  write('assets/logo.svg', logoFile);
  write('.nojekyll', '');
  return pages;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? 'dist-next';
  console.log(`${build(path(`web/${out}`)).length + 2} pages, web/${out}, base ${BASE}`);
}
