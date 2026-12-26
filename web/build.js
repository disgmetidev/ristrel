// Generates the static site from docs/, the examples and the built package. No dependencies.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE } from './config.js';
import { codeBlock, escape, markdown, slug, table } from './lib/markdown.js';
import { forSite, list, path, read, root } from './lib/sources.js';
import { properties } from '../scripts/variables.js';

const COMPONENTS = {
  accordion: 'components/accordion', breadcrumb: 'components/trail', button: 'components/button', code: 'components/code', dialog: 'components/dialog',
  form: 'components/form', navigation: 'base', notice: 'components/notice', popover: 'components/popover',
  progress: 'components/progress', 'helper-classes': 'components/helpers', media: 'base', 'skip-link': 'components/skip', primitives: 'primitives', labels: 'labels', surfaces: 'surfaces', overlay: 'overlay', patterns: 'patterns', themes: 'themes', extras: 'extras', screens: 'screens', navbar: 'interactive', carousel: 'interactive', tooltip: 'interactive', steps: 'interactive', 'button-group': 'interactive', scrollspy: 'screens', motion: 'motion', table: 'components/table', tabs: 'components/tabs',
  stage: 'stage', marquee: 'stage', 'case-study': 'stage', looks: 'themes', content: 'content', 'scroll-motion': 'motion-scroll', 'motion-module': 'motion-scroll',
  command: 'apps', combobox: 'apps', datepicker: 'apps', 'data-table': 'apps', kanban: 'apps', tree: 'apps', 'split-pane': 'apps', stepper: 'apps', 'toast-queue': 'apps',
};
const APPS = {
  'first-page-1': ['First page, step 1', 'A band with content.', 'band'],
  'first-page-2': ['First page, step 2', 'A band and a grid.', 'band, grid, card'],
  'first-page-3': ['First page, step 3', 'A form added.', 'form, field, button'],
  'first-page-4': ['First page, step 4', 'A header and a menu added.', 'header, nav, dialog'],
  'first-page-5': ['First page, step 5', 'A look chosen.', 'look'],
  'first-page-6': ['First page, step 6', 'Dark mode set.', 'color mode'],
  'delivery-request': ['Delivery request', 'A long form with validation.', 'form, choice, notice, breadcrumb, button'],
  orders: ['Orders', 'A table filtered from a side drawer.', 'table, drawer, form, popover, button'],
  checkout: ['Checkout', 'Three steps with a confirmation dialog.', 'step navigation, form, sidebar, dialog'],
  handbook: ['Handbook', 'A documentation page to read.', 'skip link, breadcrumb, sidebar, navigation, accordion, table'],
};

const doc = (name) => read(`docs/components/${name}.md`);
const title = (source) => source.match(/^# (.+)$/m)[1];
const summary = (source) => source.split('\n\n')[1].replace(/`/g, '');
const link = (url, label) => `<a href="${url}">${escape(label)}</a>`;

const NAV = () => [
  ['Start', [['', 'Home'], ['getting-started.html', 'Getting started'], ['docs/', 'Docs']]],
  ['Components', [['components/', 'Overview'], ...Object.keys(COMPONENTS).map((name) => [`components/${name}.html`, title(doc(name))])]],
  ['Page', [['layouts/', 'Layouts'], ['utilities/', 'Utilities'], ['examples/', 'Examples']]],
  ['Reference', [['design-system/', 'Design system'], ['design-system/variables.html', 'Custom properties'], ['accessibility/', 'Accessibility'],
    ['docs/limitations.html', 'Limitations'], ['changelog.html', 'Changelog'], ['about.html', 'About']]],
];

// Markdown links point at repository files; each one maps to a page or is dropped.
function resolveLink(from) {
  const pages = {
    'VARIABLES.md': 'design-system/variables.html', 'DESIGN.md': 'design-system/', 'LIMITATIONS.md': 'docs/limitations.html',
    'accessibility.md': 'accessibility/', 'getting-started.md': 'getting-started.html',
  };
  return (href) => {
    if (/^https?:|^#/.test(href)) return href;
    const name = href.split('/').pop();
    if (href.includes('examples/')) return `${BASE}demo/${name}`;
    if (name === 'utilities.md') return `${BASE}utilities/`;
    if (name === 'layout.md') return `${BASE}layouts/`;
    const component = name.replace('.md', '');
    if (from === 'components' && COMPONENTS[component]) return `${BASE}components/${component}.html`;
    if (pages[name]) return BASE + pages[name];
    if (href.includes('internal/')) return null;
    // This generator does not build the recipes; nor the pages of the later components; the newer one does, and they are on the published site.
    if (href.includes('recipes/')) return `https://disgmetidev.github.io/ristrel/recipes/${name.replace(/^index\.html$/, '')}`;
    if (/\.md$/.test(name)) return `https://disgmetidev.github.io/ristrel/${href.includes('site/') ? 'docs' : 'components'}/${component}.html`;
    throw new Error(`no page for the link ${href}`);
  };
}

const manifest = () => {
  const file = new URL('web/assets/screenshots/manifest.json', root);
  return existsSync(file) ? JSON.parse(read('web/assets/screenshots/manifest.json')) : [];
};

const figure = (shot) => `<figure><img loading="lazy" src="${BASE}assets/screenshots/${shot.file}" width="${shot.width}" height="${shot.height}" alt="${escape(`${shot.example.replace('.html', '')}, ${shot.state}, ${shot.width}px, ${shot.theme}`)}"><figcaption>${escape(`${shot.state}, ${shot.width}px, ${shot.theme}`)}</figcaption></figure>`;

function captures(example) {
  const shots = manifest().filter((shot) => shot.example === example);
  if (!shots.length) return '';
  return `<details class="rl-accordion"><summary>Captures of ${escape(example)}</summary><div class="rl-grid shots">${shots.map(figure).join('')}</div></details>`;
}

// The frame and the code blocks come from the same file, so what is shown is what runs.
export function demoParts(example) {
  const html = forSite(read(`docs/examples/${example}`));
  const body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  const script = body.match(/<script type="module">\n([\s\S]*?)<\/script>/);
  return { markup: body.replace(/<script[\s\S]*?<\/script>\n?/g, '').trim(), script: script?.[1].replace(/^ {2}/gm, '').trim() ?? '' };
}

function demo(example, headingLevel = 3) {
  const { markup, script } = demoParts(example);
  const h = `h${headingLevel}`;
  return `<${h} id="${slug(example)}">${escape(example)}</${h}>
<iframe class="demo" title="Running ${escape(example)}" src="${BASE}demo/${example}" loading="lazy"></iframe>
<p>${link(`${BASE}demo/${example}`, `Open ${example} alone`)}</p>
<h4>HTML</h4>${codeBlock(markup, `HTML of ${example}`)}
${script ? `<h4>JavaScript</h4>${codeBlock(script, `JavaScript of ${example}`)}` : ''}
${captures(example)}`;
}

function propertyTable(source) {
  const prefixes = [...(source.split('## Properties')[1] ?? '').split('\n## ')[0].matchAll(/`--rl-([a-z0-9-]+?)-\*`/g)].map((m) => m[1]);
  const rows = properties().filter((p) => prefixes.some((prefix) => p.name.startsWith(`--rl-${prefix}-`)));
  if (!rows.length) return '';
  return `<h3 id="custom-properties">Custom properties</h3>${table(['Property', 'Default', 'Effect'],
    rows.map((p) => [`<code>${p.name}</code>`, `<code>${escape(p.value)}</code>`, escape(p.effect)]), 'Custom properties')}`;
}

function componentBody(name, stylesheet) {
  const source = doc(name);
  const [intro, ...rest] = source.split('\n## ');
  const examples = [...new Set([...intro.matchAll(/\.\.\/examples\/([\w-]+\.html)/g)].map((m) => m[1]))];
  const sections = markdown(`## ${rest.join('\n## ')}`, resolveLink('components')).html
    .replace(/<h2 id="tokens">/, `${propertyTable(source)}\n<h2 id="tokens">`);
  const manual = existsSync(new URL(`docs/a11y/${name}.md`, root))
    ? `<h2 id="manual-test">Manual screen reader test</h2>${markdown(read(`docs/a11y/${name}.md`).replace(/^# .+\n/, ''), resolveLink('a11y'), 1).html}` : '';
  return `<h1>${escape(title(source))}</h1>
<p>${escape(summary(source))}</p>
<h2 id="examples">Examples</h2>${examples.map((example) => demo(example)).join('\n')}
${sections}
<h2 id="css">CSS</h2><p>The rules of this page in the library.</p>${codeBlock(read(`packages/ristrel/css/${stylesheet}.css`), `CSS source, ${stylesheet}.css`)}
${manual}`;
}

function evidence() {
  const r = JSON.parse(read('benchmarks/results/compare.json'));
  const bytes = (n) => n.toLocaleString('en-US');
  const rows = [
    ['CSS, gzip bytes', bytes(r.ristrel.css.gzip), bytes(r.bootstrap.css.gzip), bytes(r.bootstrapEquivalentsCss.gzip), 'Ristrel'],
    ['JavaScript, gzip bytes', bytes(r.ristrel.js.gzip), bytes(r.bootstrap.js.gzip), bytes(r.bootstrapEquivalentsJs.gzip), 'Ristrel'],
    ['Order screen, elements', r.ristrel.markup.screen.elements, r.bootstrap.markup.screen.elements, r.bootstrap.markup.screen.elements, 'Ristrel'],
    ['Order form, class names', r.ristrel.markup.form.classNames, r.bootstrap.markup.form.classNames, r.bootstrap.markup.form.classNames, 'Ristrel'],
    ['Fields marked aria-invalid after an empty submit', r.ristrel.behavior.controlsWithAriaInvalidAttribute, r.bootstrap.behavior.controlsWithAriaInvalidAttribute, r.bootstrapSubset.behavior.controlsWithAriaInvalidAttribute, 'Ristrel'],
    ['Custom properties (the count does not measure quality)', r.ristrel.customPropertiesSettable, r.bootstrap.customPropertiesDeclared, r.bootstrapSubset.customPropertiesDeclared, 'Bootstrap has more'],
    ['Column counts per breakpoint, offsets, ordering', 'no', 'yes', 'yes', 'Bootstrap'],
    ['Component events and methods', 'no', 'yes', 'yes', 'Bootstrap'],
    ['Popover placement without CSS anchors', 'centered', 'placed by Popper', 'placed by Popper', 'Bootstrap'],
    ['Number of components and documented history', 'fewer, new', 'more, years of use', '-', 'Bootstrap'],
    ['Third party themes, templates and answers', 'none', 'many', '-', 'Bootstrap'],
  ];
  return `${table(['Measure', 'Ristrel', 'Bootstrap 5.3.9 as shipped', 'Bootstrap cut to the same components', 'Ahead'], rows, 'Measured comparison with Bootstrap')}
<p>Measured in Chromium by <code>npm run benchmark</code>. We wrote the Bootstrap markup used for the comparison; it is in <code>benchmarks/compare/</code>.</p>`;
}

function home() {
  return `<h1>Ristrel</h1>
<p>CSS components and a small behavior module built on native HTML: the shape of an element says whether it is pressed, typed in or only read.</p>
<h2 id="install">Install</h2>
<p>Install from npm:</p>
${codeBlock('npm install @disgmetidev/ristrel', 'Install command')}
<p>${link(`${BASE}getting-started.html`, 'Getting started')}</p>
<h2 id="running">Running</h2>
<p>An order screen built only with the library.</p>
<iframe class="demo" title="Running order screen" src="${BASE}demo/screen.html"></iframe>
<h2 id="evidence">Compared with Bootstrap</h2>
${evidence()}`;
}

const page = (source, from = 'docs') => markdown(read(source), resolveLink(from)).html;

function pages() {
  const componentCards = Object.keys(COMPONENTS).map((name) => {
    const source = doc(name);
    const example = source.match(/\.\.\/examples\/([\w-]+\.html)/)[1];
    const shot = manifest().find((s) => s.example === example && s.width === 320 && s.theme === 'light' && s.state === 'default');
    return `<li class="rl-stack shots"><h2 id="${name}">${link(`${BASE}components/${name}.html`, title(source))}</h2><p>${escape(summary(source))}</p>${shot ? figure(shot) : ''}</li>`;
  });
  const scripts = list('docs/a11y/', '.md').map((file) => file.replace('.md', '')).map((name) => `<li>${link(`${BASE}components/${name}.html#manual-test`, title(doc(name)))}</li>`);
  const apps = Object.entries(APPS).map(([name, [label, what, uses]]) => `<li class="rl-stack"><h2 id="${name}">${link(`${BASE}examples/${name}.html`, label)}</h2><p>${what} Uses: ${uses}.</p></li>`);
  return {
    'index.html': ['Ristrel', home()],
    'getting-started.html': ['Getting started', page('docs/getting-started.md')],
    'docs/index.html': ['Docs', `<h1>Docs</h1><ul>${[['getting-started.html', 'Getting started'], ['design-system/', 'Design system'], ['design-system/variables.html', 'Custom properties'],
      ['components/', 'Components'], ['layouts/', 'Layouts'], ['utilities/', 'Utilities'], ['accessibility/', 'Accessibility'], ['docs/limitations.html', 'Limitations']]
      .map(([url, label]) => `<li>${link(BASE + url, label)}</li>`).join('')}</ul>`],
    'docs/limitations.html': ['Limitations', page('docs/LIMITATIONS.md')],
    'components/index.html': ['Components', `<h1>Components</h1><ul class="rl-grid">${componentCards.join('')}</ul>`],
    ...Object.fromEntries(Object.entries(COMPONENTS).map(([name, css]) => [`components/${name}.html`, [title(doc(name)), componentBody(name, css)]])),
    'layouts/index.html': ['Layouts', componentBody('layout', 'layout')],
    'utilities/index.html': ['Utilities', markdown(doc('utilities'), resolveLink('components')).html],
    'examples/index.html': ['Examples', `<h1>Examples</h1><p>Complete screens that load only the library: no added stylesheet and no inline style.</p><ul class="rl-stack">${apps.join('')}</ul>`],
    'design-system/index.html': ['Design system', page('docs/DESIGN.md')],
    'design-system/variables.html': ['Custom properties', page('docs/VARIABLES.md')],
    'accessibility/index.html': ['Accessibility', `${page('docs/accessibility.md')}<h2 id="manual-scripts">Manual scripts</h2><ul>${scripts.join('')}</ul>`],
    'changelog.html': ['Changelog', page('packages/ristrel/CHANGELOG.md')],
    'about.html': ['About', page('docs/about.md')],
    '404.html': ['Page not found', `<h1>Page not found</h1><p>This address has no page. Start from the ${link(BASE, 'home page')} or search above.</p>`],
  };
}

function shell(file, name, content) {
  const current = file.replace(/index\.html$/, '');
  const anchor = (url, label) => `<a href="${BASE}${url}"${url === current ? ' aria-current="page"' : ''}>${label}</a>`;
  const headings = [...content.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, '')]);
  const toc = headings.length >= 3 && !file.startsWith('components/index')
    ? `<nav class="toc" aria-label="On this page"><ul>${headings.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ul></nav>` : '';
  return `<!doctype html>
<html lang="en" data-base="${BASE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${file === 'index.html' ? 'Ristrel' : `${escape(name)}, Ristrel`}</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="${BASE}lib/dist/ristrel.css">
<link rel="stylesheet" href="${BASE}assets/site.css">
<script type="module" src="${BASE}assets/site.js"></script>
</head>
<body>
<a class="rl-skip" href="#content">Skip to content</a>
<header class="site-header rl-row">
<button class="rl-button menu-button" type="button" data-rl-size="small" popovertarget="site-nav">Menu</button>
<a class="brand" href="${BASE}">Ristrel</a>
<nav aria-label="Main"><ul class="rl-row">${[['docs/', 'Docs'], ['components/', 'Components'], ['examples/', 'Examples'], ['design-system/', 'Design system']].map(([url, label]) => `<li>${anchor(url, label)}</li>`).join('')}</ul></nav>
<div class="search">
<label class="visually-hidden" for="search">Search the documentation</label>
<input class="rl-input" id="search" type="search" role="combobox" aria-expanded="false" aria-controls="search-results" aria-autocomplete="list" autocomplete="off" placeholder="Search">
<ul id="search-results" role="listbox" aria-label="Results" hidden></ul>
<p class="visually-hidden" id="search-status" role="status"></p>
</div>
<button class="rl-button" type="button" id="theme" data-rl-size="small">Switch light or dark</button>
</header>
<div class="rl-page">
<div class="rl-sidebar">
<nav id="site-nav" popover aria-label="Documentation">
${NAV().map(([group, links]) => `<h2>${group}</h2><ul>${links.map(([url, label]) => `<li>${anchor(url, escape(label))}</li>`).join('')}</ul>`).join('\n')}
</nav>
<main id="content" tabindex="-1" class="content">
${content.replace('</h1>', `</h1>${toc}`)}
</main>
</div>
</div>
<p class="visually-hidden" id="copy-status" role="status"></p>
<footer class="site-footer"><p>Ristrel, MIT license. ${link(`${BASE}docs/limitations.html`, 'What it does not do')}.</p></footer>
</body>
</html>
`;
}

const text = (html) => html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

export function build(out = path('web/dist')) {
  rmSync(out, { recursive: true, force: true });
  const write = (file, content) => {
    mkdirSync(dirname(resolve(out, file)), { recursive: true });
    writeFileSync(resolve(out, file), content);
  };
  const built = pages();
  for (const [file, [name, content]] of Object.entries(built)) write(file, shell(file, name, content));
  for (const example of list('docs/examples/', '.html')) write(`demo/${example}`, forSite(read(`docs/examples/${example}`)));
  for (const name of Object.keys(APPS)) write(`examples/${name}.html`, forSite(read(`web/examples/${name}.html`)));

  // The site consumes the built package; nothing of the library is reimplemented here.
  for (const folder of ['dist', 'behavior']) cpSync(path(`packages/ristrel/${folder}`), resolve(out, 'lib', folder), { recursive: true });
  cpSync(path('web/assets'), resolve(out, 'assets'), { recursive: true });
  // The media example loads its photographs from ../photos.
  cpSync(path('docs/photos'), resolve(out, 'photos'), { recursive: true });
  write('assets/search.json', JSON.stringify(Object.entries(built).filter(([file]) => file !== '404.html').map(([file, [name, content]]) => ({
    title: name,
    url: BASE + file.replace(/index\.html$/, ''),
    headings: [...content.matchAll(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/g)].map((m) => text(m[1])).join(' '),
    text: text(content).slice(0, 600),
  }))));
  write('.nojekyll', '');
  return Object.keys(built);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`${build().length} pages in web/dist, base ${BASE}`);
