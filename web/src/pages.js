// The content pages. Every page is made from a source in the repository: Markdown in docs/, the examples,
// tokens.json, the custom property registry, the changelog and the engine list. Nothing here restates them.
import { existsSync, readFileSync } from 'node:fs';
import { fileRows, linkTag } from '../../scripts/files.js';
import { BASE } from '../config.js';
import { escape, markdown, slug, table } from '../lib/markdown.js';
import { forSite, list, read, root } from '../lib/sources.js';
import { properties } from '../../scripts/variables.js';
import { engineSets } from '../../scripts/engines.js';
import { codeBlock } from './blocks.js';
import { buttonMarkup, DEFAULTS, CHOICES } from './playground.js';
import { loadThemes, hue, radiusClass, secondaryTable, hueTable, MIN_HUE_GAP } from '../../scripts/themes.js';
import { noticeRows } from '../../scripts/theme-core.js';
import { CATEGORIES } from '../../packages/ristrel/cli/utilities.js';
import { propertiesFor, utilityText, values } from './reference.js';
import { iconUse } from './icons.js';
import { installation } from './installation.js';
import { firstPage } from './first-page.js';
import { recipeList as recipesOf } from '../../scripts/recipes.js';
import { showcase } from './theme-samples.js';

const slugOf = (text) => text.toLowerCase().replaceAll(' ', '-');

export const REPO = 'https://github.com/disgmetidev/ristrel';
const NOT_COMPONENTS = ['layout', 'utilities'];
const components = () => list('docs/components/', '.md').map((file) => file.replace('.md', '')).filter((name) => !NOT_COMPONENTS.includes(name));
const title = (source) => source.match(/^# (.+)$/m)[1];

// Markdown links point at repository files; each one maps to a page, or is dropped when the site does not publish it.
const DOCS = {
  'getting-started': 'installation', installation: 'installation', approach: 'approach', 'variables': 'css-variables', 'css-variables': 'css-variables',
  javascript: 'javascript', browsers: 'browsers', accessibility: 'accessibility', theming: 'theming', 'color-modes': 'color-modes',
  tokens: 'tokens', utilities: 'utilities', layout: 'page-and-sections', 'page-and-sections': 'page-and-sections', grid: 'grid', sidebar: 'sidebar',
  limitations: 'limitations', design: 'design', icons: 'icons', ai: 'ai', 'layout-guide': 'layout-guide', 'first-page': 'first-page',
  customize: 'customize', optimize: 'optimize', breakpoints: 'breakpoints', containers: 'containers', layers: 'layers', rtl: 'rtl',
  typography: 'typography', 'base-styles': 'base-styles', helpers: 'helpers',
  'utilities-static': 'utilities-static', 'utilities-spacing': 'utilities-spacing', 'utilities-text': 'utilities-text',
  images: 'images', figures: 'figures', columns: 'columns', gutters: 'gutters',
  'helpers-hidden': 'helpers-hidden', 'helpers-focus': 'helpers-focus', 'helpers-clearfix': 'helpers-clearfix', 'helpers-icon-link': 'helpers-icon-link', 'helpers-ratio': 'helpers-ratio', 'helpers-stretched': 'helpers-stretched', 'helpers-truncate': 'helpers-truncate', 'helpers-vr': 'helpers-vr',
  ...Object.fromEntries(CATEGORIES.filter((c) => !['Spacing', 'Text'].includes(c)).map((c) => [`utilities-${slugOf(c)}`, `utilities-${slugOf(c)}`])),
};
// The forms pages live in their own folder.
const FORMS = { 'forms-range': 'range', 'forms-group': 'input-group', 'forms-float': 'floating-labels', 'forms-overview': 'overview', 'forms-text': 'text-fields', 'forms-select': 'select', 'forms-choices': 'checks-and-radios', 'forms-layout': 'layout', 'forms-validation': 'validation' };
function link(href) {
  if (/^https?:|^#/.test(href)) return href;
  if (href === '@icons') return `${BASE}icons/`;
  if (/^(\.\.\/)?(llms|llms-full)\.txt$/.test(href)) return `${BASE}${href.replace('../', '')}`;
  const [file, anchor = ''] = href.split('#');
  const name = file.split('/').pop().replace(/\.(md|html)$/, '').toLowerCase();
  const hash = anchor ? `#${anchor}` : '';
  if (file.includes('examples/')) return `${BASE}demo/${file.split('/').pop()}`;
  if (file.includes('internal/')) return null;
  if (file.includes('recipes/')) return `${BASE}recipes/${file.split('/').pop().replace(/^index\.html$/, '')}`;
  if (components().includes(name)) return `${BASE}components/${name}.html${hash}`;
  if (FORMS[name]) return `${BASE}forms/${FORMS[name]}.html${hash}`;
  if (DOCS[name]) return `${BASE}docs/${DOCS[name]}.html${hash}`;
  throw new Error(`no page for the link ${href}`);
}
const code = (source, heading, info) => codeBlock(source, heading, info);
const render = (source) => markdown(source, link, 0, code);

// An example file holds a whole page; the documentation shows its body and its script.
function exampleParts(example) {
  const html = read(`docs/examples/${example}`);
  const body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  const script = body.match(/<script type="module">\n([\s\S]*?)<\/script>/);
  return { markup: body.replace(/<script[\s\S]*?<\/script>\n?/g, '').trim(), script: script?.[1].replace(/^ {2}/gm, '').trim() ?? '' };
}

function showExample(example) {
  const { markup, script } = exampleParts(example);
  return `<h3 id="${slug(example)}">${escape(example)}</h3>
<iframe class="demo" title="Running ${escape(example)}" src="${BASE}demo/${example}" loading="lazy"></iframe>
<p class="meta"><a href="${BASE}demo/${example}">Open ${escape(example)} alone</a></p>
${codeBlock(markup, `HTML of ${example}`, 'html')}
${script ? codeBlock(script, `JavaScript of ${example}`, 'js') : ''}`;
}

// The property table comes from the registry, for the prefixes the page names under Properties.
function propertyTable(source) {
  const prefixes = [...(source.split('## Properties')[1] ?? '').split('\n## ')[0].matchAll(/`--rl-([a-z0-9-]+?)-\*`/g)].map((m) => m[1]);
  const rows = properties().filter((p) => prefixes.some((prefix) => p.name.startsWith(`--rl-${prefix}-`)));
  if (!rows.length) return '';
  return `<h2 id="custom-properties">Custom properties</h2>${table(['Property', 'Default', 'Effect'],
    rows.map((p) => [`<code>${p.name}</code>`, `<code>${escape(p.value)}</code>`, escape(p.effect)]), 'Custom properties')}`;
}

function page(file, group, area, label, edit, parts) {
  const { html, headings } = parts;
  return { file, group, area, label, title: headings[0].text, edit, body: html.slice(html.indexOf('</h1>') + 5), toc: headings.filter((h) => h.level === 2).map((h) => ({ id: h.id, text: h.text })) };
}

// {{name}} is replaced by a value written from the sources; {{properties:a,b}} by the table of those prefixes.
function fill(source, replace) {
  return source.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    if (key.startsWith('properties:')) return propertiesFor(key.slice(11).split(','));
    if (!(key in replace)) throw new Error(`no value for {{${key}}}`);
    return replace[key];
  });
}

function prose(file, group, area, label, edit, { replace = {}, name } = {}) {
  let source = read(edit);
  if (name) source = source.replace(/^# .+/, `# ${name}`);
  source = fill(source, replace);
  return page(file, group, area, label, edit, render(source));
}

// The extension page: the images are the ones of the extension's own README, copied into the site by the build.
const EDITOR_IMAGES = [
  ['completion', 'Class completion while typing rl-bu in a class attribute', 'Completion with documentation beside the list.'],
  ['attribute-values', 'Values offered for data-rl-emphasis', 'Each data attribute offers its own values.'],
  ['hover', 'Hover on rl-button', 'Hover shows the description and a link to the page.'],
  ['diagnostic', 'rl-buton underlined with the message Did you mean rl-button', 'An unknown name is reported with the closest one.'],
  ['quick-fix', 'Quick fix menu offering Change to rl-button', 'The quick fix replaces it.'],
  ['snippet', 'The rl:form snippet expanded', 'A snippet inserts a whole form.'],
  ['properties', 'The --rl-space properties listed inside var()', 'Custom properties in stylesheets, with their defaults.'],
  ['icon-completion', 'Icon names listed after the # of a sprite reference, with a drawing of truck', 'Icon names are completed with a drawing.'],
  ['icon-hover', 'Hover on truck inside a sprite reference showing its drawing', 'Hover shows the drawing and the module export.'],
  ['icon-picker', 'The Insert icon picker listing icons with a drawing', 'Insert icon opens a picker with drawings.'],
  ['icon-gallery', 'The icon gallery panel beside the editor', 'The gallery searches and copies, offline.'],
];
const editorImage = (name, alt, width, height) => `<img loading="lazy" src="${BASE}assets/editor/${name}" width="${width}" height="${height}" alt="${escape(alt)}">`;

function editorPage(file, group, area, label, edit) {
  const { html, headings } = render(read(edit));
  const demo = `<figure class="editor-demo">${editorImage('demo.gif', 'Film of the extension: class and attribute completion, hover, a misspelled class and its quick fix, a snippet and custom properties', 800, 475)}<figcaption>A 50 second film recorded in Visual Studio Code with the extension, on a page that links Ristrel 0.3.1.</figcaption></figure>`;
  const gallery = `<div class="editor-gallery">${EDITOR_IMAGES.map(([name, alt, caption]) => `<figure>${editorImage(`${name}.png`, alt, 1000, 594)}<figcaption>${escape(caption)}</figcaption></figure>`).join('')}</div>`;
  return page(file, group, area, label, edit, { html: html.replace('<p>@@demo@@</p>', demo).replace('<p>@@gallery@@</p>', gallery), headings });
}

// Using icons: the facts are the sizes of the built files and the control tokens; the samples are live icons.
function usingIconsPage(file, group, area, edit, { count, spriteBytes, spriteGzip, cssGzip }, tokens) {
  const rem = (value) => parseFloat(value) * 16;
  const row = (items) => `<div class="icon-row">${items.join('')}</div>`;
  const figure = (icon, label, attributes = '') => `<figure>${iconUse(icon, 'rl-icon').replace('class="rl-icon"', `class="rl-icon" ${attributes}`)}<figcaption>${label}</figcaption></figure>`;
  const samples = {
    sizes: row([16, 20, 24, 32].map((s) => figure('truck', `${s}`, `data-rl-size="${s}"`))),
    strokes: row([1, 1.5, 2, 2.5].map((s) => figure('truck', `${s}`, `style="--rl-icon-stroke: ${s}"`).replace('<figure>', '<figure class="stroke">'))),
    button: `<div class="icon-row"><button class="rl-button" type="button" aria-label="Add to cart">${iconUse('cart-add').replace('class="rl-icon"', 'class="rl-icon" data-rl-size="20"')}</button></div>`,
    text: `<div class="icon-row"><p class="rl-icon-sample">${iconUse('truck').replace('class="rl-icon"', 'class="rl-icon" data-rl-size="text"')} Delivery in two days</p></div>`,
  };
  const replace = { count, sprite: spriteBytes.toLocaleString('en-US'), spriteGzip: spriteGzip.toLocaleString('en-US'), cssGzip: cssGzip.toLocaleString('en-US'), controlMedium: rem(tokens.control.medium), controlLarge: rem(tokens.control.large) };
  const { html, headings } = render(fill(read(edit), replace));
  const filled = html.replace(/<p>@@(\w+)@@<\/p>/g, (_, name) => samples[name]);
  return page(file, group, area, 'Using icons', edit, { html: filled, headings });
}

// The themes page lists the themes of this build, with the numbers measured from tokens/themes.json.
function themesMeasured() {
  const themes = loadThemes();
  const slugs = Object.keys(themes);
  const rows = secondaryTable(themes);
  const code = (text) => `<code>${escape(text)}</code>`;
  const lowest = (slug, mode) => Math.min(...rows.find((r) => r.slug === slug && r.mode === mode).ratios).toFixed(1);
  const noticeLowest = (slug, label) => Math.min(...noticeRows(themes[slug]).filter((r) => r.label === label).map((r) => r.value)).toFixed(1);
  const first = (stack) => (stack ? stack.split(',')[0].replaceAll("'", '') : 'core');
  const last = (stack) => (stack ? stack.split(',').at(-1).trim() : 'core');
  const main = slugs.map((slug) => { const t = themes[slug]; return [code(slug), `${code(t.color.accent[0])} ${code(t.color.accent[1])}`, `${Math.round(hue(t.color.accent[0]))} and ${Math.round(hue(t.color.accent[1]))}`, radiusClass(t.radius?.button), t.edge.field, t.shadow, `${lowest(slug, 'light')} and ${lowest(slug, 'dark')}`, noticeLowest(slug, 'Text on notice'), noticeLowest(slug, 'Notice rule on ground')]; });
  const gap = Object.fromEntries(hueTable(themes).map((r) => [`${r.a}|${r.b}`, r.gap]));
  const matrix = slugs.map((x) => [code(x), ...slugs.map((y) => (x === y ? '-' : String(Math.round(gap[`${x}|${y}`] ?? gap[`${y}|${x}`]))))]);
  const fonts = slugs.map((slug) => { const t = themes[slug]; return [code(slug), escape(first(t.font?.heading)), escape(last(t.font?.heading)), escape(first(t.font?.body)), escape(last(t.font?.body))]; });
  return `<h2 id="measured">Measured in this build</h2><p>This build has ${slugs.length} themes. The tables are written from <code>tokens/themes.json</code> when the site is built. The soft ink color is also the color of a placeholder. Every contrast in the first table is at least 4.5:1, except the notice rule, which is at least 3:1.</p>${table(['Theme', 'Accent light and dark', 'Accent hue', 'Button radius class', 'Field bottom line, px', 'Shadow', 'Soft ink and placeholder', 'Notice text, lowest', 'Notice rule, lowest'], main, 'Themes of this build')}
<p>The least hue distance between two accents, in degrees, taking the smaller of light and dark. The build fails under ${MIN_HUE_GAP}.</p>${table(['Theme', ...slugs.map(code)], matrix, 'Hue distance between accents')}
<p>The faces of each theme are system stacks, so a theme loads no file and looks different on each platform: the first face is the one the theme asks for, the last is the generic family it ends in when no listed face is installed. Contrast does not depend on the face, and the examples on this page are tested at 320 px with only the generic family.</p>${table(['Theme', 'Heading, first', 'Heading, last', 'Body, first', 'Body, last'], fonts, 'Font stacks of the themes')}`;
}

// The playground of the Button page. Without script it shows the button of the default choices and its code.
function playground() {
  const select = (key) => `<div class="rl-field"><label class="rl-label" for="pg-${key}">${key[0].toUpperCase() + key.slice(1)}</label><select class="rl-input" id="pg-${key}">${CHOICES[key].map((v) => `<option${v === DEFAULTS[key] || (DEFAULTS[key] === 'default' && v === 'default') ? ' selected' : ''}>${v}</option>`).join('')}</select></div>`;
  const first = buttonMarkup(DEFAULTS, 'icons.svg');
  return `<h2 id="playground">Playground</h2><p>Choose what the button is. The button and the code come from the same function, so what you see is what the code makes.</p>
<div class="playground"><form class="playground-controls" aria-label="Button choices" onsubmit="return false">${Object.keys(CHOICES).map(select).join('')}<div class="rl-field"><label class="rl-label" for="pg-label">Label</label><input class="rl-input" id="pg-label" value="${DEFAULTS.label}" autocomplete="off"></div></form>
<div class="playground-out rl-stack"><div class="playground-stage" id="pg-preview">${buttonMarkup(DEFAULTS, BASE + 'assets/icons.svg')}</div>${codeBlock(first, 'the button of the playground', 'html fragment wrap').replace('<code>', '<code id="pg-code">')}</div></div>`;
}

// The components that live in an optional file say which file to load, with the exact link.
const LOADS = { 'components/primitives.html': './primitives.css', 'components/labels.html': './labels.css', 'components/surfaces.html': './surfaces.css', 'components/overlay.html': './overlay.css', 'components/themes.html': './themes.css' };
const loadLine = (file) => {
  const row = LOADS[file] && fileRows().find((r) => r.key === LOADS[file]);
  return row ? `<p class="load"><strong>Load:</strong> after the core, <code>${escape(linkTag(row))}</code></p>` : '';
};

function componentPage(file, group, area, edit, label) {
  const source = read(edit);
  const [intro, ...rest] = source.split('\n## ');
  const themed = file === 'components/themes.html';
  const examples = themed ? [] : [...new Set([...intro.matchAll(/\.\.\/examples\/([\w-]+\.html)/g)].map((m) => m[1]))];
  const lede = render(intro.split('\n').filter((line) => !/^Examples?:/.test(line)).join('\n'));
  const sections = render(`## ${rest.join('\n## ')}`);
  const html = `${lede.html}
${loadLine(file)}
${themed ? showcase(loadThemes(), { base: BASE, builder: `${BASE}theme-builder/` }) : `<h2 id="examples">Examples</h2>${examples.map(showExample).join('\n')}`}
${sections.html.replace('<h2 id="tokens">', `${propertyTable(source)}\n<h2 id="tokens">`).replace('<h2 id="states">', `${file === 'components/themes.html' ? themesMeasured() : ''}${file === 'components/button.html' ? playground() : ''}<h2 id="states">`)}`;
  const headings = [...lede.headings, { level: 2, id: 'examples', text: 'Examples' }, ...sections.headings.flatMap((h) => (h.level === 2 && h.id === 'states' && file === 'components/themes.html' ? [{ level: 2, id: 'measured', text: 'Measured in this build' }, h] : h.level === 2 && h.id === 'states' && file === 'components/button.html' ? [{ level: 2, id: 'playground', text: 'Playground' }, h] : [h])).flatMap((h) => (h.level === 2 && h.id === 'tokens' && propertyTable(source) ? [{ level: 2, id: 'custom-properties', text: 'Custom properties' }, h] : [h]))];
  return { ...page(file, group, area, label ?? title(source), edit, { html, headings }), examples };
}

function tokensPage(file, group, area, tokens) {
  const { palette, color, overlay, ...scales } = tokens;
  const code = (text) => `<code>${escape(text)}</code>`;
  const section = (heading, head, rows) => `<h2 id="${slug(heading)}">${heading}</h2>${table(head, rows, heading)}`;
  const html = `<p>The values behind every custom property that starts with <code>--rl-</code>, from <code>tokens.json</code>. The package exports the file as <code>@disgmetidev/ristrel/tokens.json</code>.</p>
${section('Palette', ['Property', 'Value'], Object.entries(palette).map(([n, v]) => [code(`--rl-color-${n}`), code(v)]))}
${section('Color roles', ['Property', 'Light', 'Dark'], Object.entries(color).map(([n, [light, dark]]) => [code(`--rl-${n}`), `${code(light)} ${code(palette[light])}`, `${code(dark)} ${code(palette[dark])}`]))}
${Object.entries(scales).map(([g, values]) => section(g[0].toUpperCase() + g.slice(1), ['Property', 'Value'], Object.entries(values).map(([n, v]) => [code(`--rl-${g}-${n}`), code(v)]))).join('\n')}
${section('Overlay', ['Property', 'Value'], Object.entries(overlay).map(([n, v]) => [code(`--rl-${n}`), code(v)]))}`;
  const headings = [{ level: 1, text: 'Tokens' }, ...[...html.matchAll(/<h2 id="([^"]+)">([^<]+)/g)].map((m) => ({ level: 2, id: m[1], text: m[2] }))];
  return { ...page(file, group, area, 'Tokens', 'packages/ristrel/tokens/tokens.json', { html: `<h1>Tokens</h1>${html}`, headings }) };
}

function enginesList() {
  const pinned = (engine) => engineSets.map((set) => set.pinned[engine].browserVersion);
  return [
    '- Chromium, as Microsoft Edge, in the current stable channel at the time of the run.',
    `- Firefox ${pinned('firefox').join(' and ')}.`,
    `- WebKit ${pinned('webkit').join(' and ')}, Playwright builds for Windows.`,
  ].join('\n');
}

// The feature table: what each engine of the matrix has, as measured by tests/support.test.js in the last run of the matrix.
function supportTable() {
  const file = new URL('benchmarks/results/support.json', root);
  if (!existsSync(file)) return 'The feature table is written when the engine matrix runs (`npm run test:engines`).';
  const all = JSON.parse(readFileSync(file, 'utf8'));
  const columns = Object.values(all).sort((a, b) => a.engine.localeCompare(b.engine) || Number(a.older) - Number(b.older));
  const names = Object.keys(columns[0].features);
  const head = ['Feature', ...columns.map((c) => `${c.engine[0].toUpperCase()}${c.engine.slice(1)} ${c.version}${c.older ? ' (older build)' : ''}`)];
  const rows = names.map((name) => [name, ...columns.map((c) => (c.features[name] ? 'yes' : 'no'))]);
  return [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.join(' | ')} |`)].join('\n');
}

// The rows of the browser support table: the engines and versions the suites are pinned to.
const engineRows = () => {
  const pinned = (engine) => engineSets.map((set) => set.pinned[engine].browserVersion).join(' and ');
  return [['Chromium (Edge)', 'Current stable at the time of the run'], ['Firefox', pinned('firefox')], ['WebKit', `${pinned('webkit')}, Playwright builds for Windows`]];
};

function accessibilityPage(file, group, area) {
  const base = prose(file, group, area, 'Accessibility', 'docs/accessibility.md');
  const scripts = list('docs/a11y/', '.md').map((name) => {
    const component = read(`docs/components/${name}`);
    return render(`### ${title(component)}\n${read(`docs/a11y/${name}`).replace(/^# .+\n/, '')}`).html;
  });
  return { ...base, body: `${base.body}\n<h2 id="manual-scripts">Manual scripts</h2>\n${scripts.join('\n')}`, toc: [...base.toc, { id: 'manual-scripts', text: 'Manual scripts' }] };
}

// Captures taken by web/scripts/screenshots.js; the manifest says what drew each one.
const manifest = () => (existsSync(new URL('web/assets/screenshots/manifest.json', root)) ? JSON.parse(read('web/assets/screenshots/manifest.json')) : []);
export const CAPTURE_WIDTHS = [320, 1280];
const shot = (s, theme) => `<img class="shot-${theme}" loading="lazy" src="${BASE}assets/screenshots/${s.file}" width="${s.width}" height="${s.height}" alt="${escape(`${s.example.replace('.html', '')}, ${s.state}, ${s.width}px, ${theme}`)}">`;

// The complete screens come first, then the examples of the components.
const PLACES = [['web/examples/', 'Complete screen', 'examples/'], ['docs/recipes/', 'Recipe', 'recipes/'], ['docs/examples/', 'Example', 'demo/']];
const exampleList = () => PLACES.flatMap(([folder, kind, served]) => list(folder, '.html').map((example) => ({ folder, kind, served, example })));
const titleOf = ({ folder, example }) => read(`${folder}${example}`).match(/<h1[^>]*>([^<]+)/)[1];

function examplesPage(file, group, area, componentPages) {
  const shots = manifest();
  const usedBy = (example) => componentPages.filter((p) => p.examples?.includes(example)).map((p) => `<a href="${BASE}${p.file}">${escape(p.label)}</a>`);
  const entries = exampleList();
  const items = entries.map((entry) => {
    const { example, kind, served } = entry;
    const mine = shots.filter((s) => s.example === example);
    const pick = (theme, width = 1280) => mine.find((s) => s.width === width && s.state === 'default' && s.theme === theme);
    const [main, dark] = [pick('light'), pick('dark')];
    const more = [...mine.filter((s) => s.state !== 'default' && s.width === 1280), ...[320, 768].flatMap((w) => mine.filter((s) => s.width === w && s.state === 'default'))];
    const meta = `Captured with ${main.engine} on ${main.date}, library ${main.library}, source hash ${main.hash}.`;
    const used = usedBy(example);
    return `<h2 id="${slug(example)}">${escape(titleOf(entry))}</h2>
<p class="meta">${kind}: <code>${example}</code>${used.length ? `. Used in ${used.join(', ')}.` : ''} <a href="${BASE}${served}${example}">Run it</a>.</p>
<figure class="capture">${shot(main, 'light')}${shot(dark, 'dark')}<figcaption>Default state at 1280 px. ${escape(meta)}</figcaption></figure>
${more.length ? `<details class="rl-accordion"><summary>Other states and widths (${more.length})</summary><div class="rl-grid more">${more.map((s) => `<figure class="capture shot-${s.theme}">${shot(s, s.theme)}<figcaption>${escape(`${s.state}, ${s.width}px, ${s.theme}`)}</figcaption></figure>`).join('')}</div></details>` : ''}`;
  });
  const html = `<h1>Examples</h1><p>Each example is a page made only with the library. The captures are taken in a real browser from the built package; the check that they are current fails when the library or the example changes.</p>${items.join('\n')}`;
  const headings = [{ level: 1, text: 'Examples' }, ...entries.map((entry) => ({ level: 2, id: slug(entry.example), text: titleOf(entry) }))];
  return page(file, group, area, 'Examples', 'docs/examples/', { html, headings });
}

function overviewPage(file, group, area, componentPages) {
  const cards = componentPages.map((p) => `<li class="card rl-stack"><h2 id="${slug(p.label)}"><a href="${BASE}${p.file}">${escape(p.label)}</a></h2><p>${escape(p.summary)}</p></li>`);
  const html = `<h1>Components</h1><ul class="rl-grid">${cards.join('')}</ul>`;
  return page(file, group, area, 'Components', 'docs/components/', { html, headings: [{ level: 1, text: 'Components' }] });
}

// The text of the theme and Ledger blocks is read from the files that run, so the page cannot drift from them.
const LEDGER = `.ledger {
  --rl-ground: light-dark(#fffcf0, #211c12);
  --rl-raised: light-dark(#fffcf0, #211c12);
  --rl-accent: light-dark(#8a4b00, #f2b866);
  --rl-action-border: light-dark(#86734d, #93825f);
  --rl-field-border: light-dark(#86734d, #93825f);
  --rl-radius-button: 0;
  --rl-radius-field: 0;
}`;

// A page written wholly from a source in code: the text is the Markdown given here.
const generated = (file, group, area, label, edit, text) => page(file, group, area, label, edit, render(text));

export function contentPages({ tokens, icons, files }) {
  const names = components();
  const v = values(tokens);
  const made = utilityText(tokens);
  const comp = names.map((name) => {
    const edit = `docs/components/${name}.md`;
    const file = `components/${name}.html`;
    // The form page is an index; the parts of the form have pages of their own.
    const result = name === 'form' ? prose(file, 'Components', 'components', 'Form', 'docs/site/form-index.md') : componentPage(file, 'Components', 'components', edit);
    return { ...result, summary: read(edit).split('\n\n')[1].replace(/`/g, '') };
  });
  const site = (file, group, label, edit, replace = {}) => prose(file, group, 'docs', label, edit, { replace: { ...v, ...replace } });
  const forms = [
    ['overview', 'Forms overview', 'forms-overview'], ['text-fields', 'Text fields', 'forms-text'], ['select', 'Select', 'forms-select'],
    ['checks-and-radios', 'Checks and radios', 'forms-choices'], ['range', 'Range', 'forms-range'], ['input-group', 'Input group', 'forms-group'], ['floating-labels', 'Floating labels', 'forms-float'],
    ['layout', 'Form layout', 'forms-layout'], ['validation', 'Validation', 'forms-validation'],
  ].map(([slugged, label, source]) => site(`forms/${slugged}.html`, 'Forms', label, `docs/site/${source}.md`));
  const docs = [
    installation(page, { version: files.version, files: files.list, themes: Object.keys(loadThemes()).length, engines: engineRows() }),
    firstPage(page, { version: files.version, shots: manifest() }),
    prose('docs/approach.html', 'Getting started', 'docs', 'Approach', 'docs/site/approach.md'),
    site('docs/ai.html', 'Getting started', 'For AI agents', 'docs/site/ai.md', { recipes: `| You need | Copy | Look |\n| --- | --- | --- |\n${recipesOf().map((r) => `| ${r.kind} | [${r.title.split(':')[0]}](../recipes/${r.name}) | \`${r.look}\` |`).join('\n')}`, count: String(recipesOf().length) }),
    prose('docs/css-variables.html', 'Getting started', 'docs', 'CSS variables', 'docs/VARIABLES.md', { name: 'CSS variables' }),
    prose('docs/javascript.html', 'Getting started', 'docs', 'JavaScript', 'docs/site/javascript.md'),
    editorPage('docs/editor.html', 'Getting started', 'docs', 'Editor extension', 'docs/site/editor.md'),
    usingIconsPage('docs/icons.html', 'Utilities', 'docs', 'docs/site/icons.md', icons, tokens),
    prose('docs/browsers.html', 'Getting started', 'docs', 'Browser support', 'docs/site/browsers.md', { replace: { engines: enginesList(), support: supportTable() } }),
    accessibilityPage('docs/accessibility.html', 'Getting started', 'docs'),
    site('docs/customize.html', 'Customize', 'Overview', 'docs/site/customize.md'),
    prose('docs/theming.html', 'Customize', 'docs', 'Theming', 'docs/site/theming.md', { replace: { ledger: LEDGER } }),
    prose('docs/color-modes.html', 'Customize', 'docs', 'Color modes', 'docs/site/color-modes.md', { replace: { theme: read('web/src/theme.js').trim() } }),
    tokensPage('docs/tokens.html', 'Customize', 'docs', tokens),
    site('docs/optimize.html', 'Customize', 'Optimize', 'docs/site/optimize.md'),
    componentPage('docs/page-and-sections.html', 'Layout', 'docs', 'docs/site/page-and-sections.md'),
    componentPage('docs/grid.html', 'Layout', 'docs', 'docs/site/grid.md'),
    componentPage('docs/sidebar.html', 'Layout', 'docs', 'docs/site/sidebar.md'),
    site('docs/layout-guide.html', 'Layout', 'Layout guide', 'docs/site/layout-guide.md'),
    site('docs/breakpoints.html', 'Layout', 'Breakpoints and container queries', 'docs/site/breakpoints.md'),
    site('docs/containers.html', 'Layout', 'Containers', 'docs/site/containers.md'),
    site('docs/columns.html', 'Layout', 'Columns', 'docs/site/columns.md'),
    site('docs/gutters.html', 'Layout', 'Gutters', 'docs/site/gutters.md'),
    site('docs/layers.html', 'Layout', 'Layers and z-index', 'docs/site/layers.md'),
    site('docs/rtl.html', 'Layout', 'Writing direction', 'docs/site/rtl.md'),
    site('docs/base-styles.html', 'Content', 'Base styles', 'docs/site/base-styles.md'),
    site('docs/typography.html', 'Content', 'Typography', 'docs/site/typography.md'),
    site('docs/images.html', 'Content', 'Images', 'docs/site/images.md'),
    site('docs/blocks.html', 'Content', 'Blocks', 'docs/site/blocks.md'),
    site('docs/figures.html', 'Content', 'Figures', 'docs/site/figures.md'),
    ...forms,
    site('docs/helpers.html', 'Helpers', 'Overview', 'docs/site/helpers.md'),
    site('docs/helpers-focus.html', 'Helpers', 'Focus ring', 'docs/site/helpers-focus.md'),
    site('docs/helpers-hidden.html', 'Helpers', 'Visually hidden', 'docs/site/helpers-hidden.md'),
    site('docs/helpers-clearfix.html', 'Helpers', 'Clearfix', 'docs/site/helpers-clearfix.md'),
    site('docs/helpers-icon-link.html', 'Helpers', 'Icon link', 'docs/site/helpers-icon-link.md'),
    site('docs/helpers-ratio.html', 'Helpers', 'Ratio', 'docs/site/helpers-ratio.md'),
    site('docs/helpers-stretched.html', 'Helpers', 'Stretched link', 'docs/site/helpers-stretched.md'),
    site('docs/helpers-truncate.html', 'Helpers', 'Text truncation', 'docs/site/helpers-truncate.md'),
    site('docs/helpers-vr.html', 'Helpers', 'Vertical rule', 'docs/site/helpers-vr.md'),
    { ...componentPage('docs/utilities.html', 'Utilities', 'docs', 'docs/components/utilities.md', 'Utilities generator') },
    generated('docs/utilities-static.html', 'Utilities', 'docs', 'Static file', 'packages/ristrel/cli/utilities.js', `# Static file\n\n${made.staticPage}`),
    generated('docs/utilities-spacing.html', 'Utilities', 'docs', 'Spacing', 'packages/ristrel/cli/utilities.js', `# Spacing\n\n${made.spacing}`),
    generated('docs/utilities-text.html', 'Utilities', 'docs', 'Text', 'packages/ristrel/cli/utilities.js', `# Text\n\n${made.text}`),
    ...Object.entries(made.groups).map(([category, text]) => generated(`docs/utilities-${slugOf(category)}.html`, 'Utilities', 'docs', category, 'packages/ristrel/cli/utilities.js', `# ${category}\n\n${text}`)),
  ];
  const reference = [
    prose('docs/limitations.html', 'Reference', 'docs', 'Limitations', 'docs/LIMITATIONS.md'),
    prose('docs/design.html', 'Reference', 'docs', 'Design', 'docs/DESIGN.md'),
  ];
  // One page for every published package; each one's file is the source of its section.
  const versions = (file) => read(file).replace(/^# .+\n+/, '').replace(/^## /gm, '### ');
  const changelog = generated('changelog.html', 'Reference', 'changelog', 'Changelog', 'packages/ristrel/CHANGELOG.md',
    `# Changelog\n\nThe changes of each package, newest first. Each package has its own version.\n\n## @disgmetidev/ristrel\n\n${versions('packages/ristrel/CHANGELOG.md')}\n## @disgmetidev/ristrel-icons\n\n${versions('packages/ristrel-icons/CHANGELOG.md')}\n## Visual Studio Code extension\n\n${versions('vscode/CHANGELOG.md')}`);
  const overview = overviewPage('components/index.html', null, 'components', comp);
  const examples = examplesPage('examples/index.html', null, 'examples', [...comp, ...docs]);
  const recipes = generated('recipes/index.html', null, 'examples', 'Recipes', 'docs/recipes/', `# Recipes

${recipesOf().length} complete pages made only with \`ristrel-all.min.css\`: no CSS of their own, content invented for the example, and photographs in the public domain or under CC0 that are in the repository. The eight looks are all used, none more than twice, and each page is the starting point for an agent or a person: copy one and change the content.

**These pages are a simulation.** Their buttons, links and forms do not work, and nothing is sent or saved; what moves (filters, counters, sliders, figures) is a small script of the demonstration, not part of Ristrel. The vocabulary they are made from is on the [patterns](../components/patterns.md) page.

${recipesOf().map((r) => `- [${r.title}](../recipes/${r.name}): ${r.kind}. Look \`${r.look}\`. ${r.about}`).join('\n')}

Check a page of your own with \`npx @disgmetidev/ristrel check page.html\`.`);
  return { docs, comp, reference, changelog, overview, examples, recipes };
}

// The examples are also served alone, in the frames of the component pages.
export const demoFiles = () => exampleList().map(({ folder, served, example }) => [`${served}${example}`, forSite(read(`${folder}${example}`))]);
