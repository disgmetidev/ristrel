// The Installation page. It is written here, not in Markdown, because it has tabs and a live result; every figure
// in it is read from the files of the build (sizes, version, themes, engines), none is typed.
import { BASE } from '../config.js';
import { escape, slug, table } from '../lib/markdown.js';
import { codeBlock } from './blocks.js';
import { fileRows, linkTag } from '../../scripts/files.js';
import { starter } from '../../scripts/starter.js';

// One piece of markup is both the code shown and the result drawn beside it, so they cannot differ.
const FIRST = `<main class="rl-page">
  <h1>Order 2041</h1>
  <form class="rl-stack">
    <label class="rl-field">
      <span class="rl-label">Delivery contact</span>
      <input class="rl-input" type="email"
        placeholder="name@example.com">
    </label>
    <div class="rl-row">
      <button class="rl-button" type="button"
        data-rl-emphasis="solid">Save</button>
      <button class="rl-button" type="button">Clear</button>
    </div>
  </form>
</main>`;
// The result is the same markup inside a box, without the page wrapper (a page is a container of its own).
const RESULT = FIRST.replace('<main class="rl-page">', '<div class="rl-stack">').replace('</main>', '</div>').replace('<h1>', '<p class="try-title">').replace('</h1>', '</p>');

const number = (n) => n.toLocaleString('en-US');

// The quick start of the home page and of Installation: the whole page from a CDN first, then npm. Tabs are links, so they work without script.
export function startTabs(version, prefix = 'start') {
  const tabs = [
    { id: 'cdn', label: 'CDN', block: codeBlock(starter(version), 'A complete page', 'html wrap') },
    { id: 'npm', label: 'npm', block: codeBlock(`npm install @disgmetidev/ristrel\n\n// in your entry file\nimport '@disgmetidev/ristrel/all.css';`, 'npm', 'sh wrap') },
  ];
  return `<div class="install-tabs">
<ul class="rl-row" data-rl-tabs aria-label="How to start">${tabs.map((t) => `<li><a class="rl-button" id="${prefix}-tab-${t.id}" href="#${prefix}-${t.id}">${t.label}</a></li>`).join('')}</ul>
${tabs.map((t) => `<section class="rl-stack" id="${prefix}-${t.id}"><h3 class="rl-visually-hidden">${t.label}</h3>${t.block}</section>`).join('\n')}
</div>`;
}

export function installation(page, { version, files, themes, engines }) {
  const headings = [{ level: 1, text: 'Installation', id: 'installation' }];
  const section = (text, body) => { headings.push({ level: 2, text, id: slug(text) }); return `<h2 id="${slug(text)}">${escape(text)}</h2>\n${body}`; };
  const tab = (id, label, block) => ({ id, label, block });
  const rows = fileRows(version);
  const tabs = [
    tab('npm', 'npm', codeBlock('npm install @disgmetidev/ristrel', 'npm', 'sh wrap')),
    tab('pnpm', 'pnpm', codeBlock('pnpm add @disgmetidev/ristrel', 'pnpm', 'sh wrap')),
    tab('yarn', 'yarn', codeBlock('yarn add @disgmetidev/ristrel', 'yarn', 'sh wrap')),
    tab('cdn', 'CDN', codeBlock(linkTag(rows.find((r) => r.key === './css/min')), 'CDN', 'html fragment wrap')),
  ];
  const tabbed = `<div class="install-tabs">
<ul class="rl-row" data-rl-tabs aria-label="How to install">${tabs.map((t) => `<li><a class="rl-button" id="tab-${t.id}" href="#pm-${t.id}">${t.label}</a></li>`).join('')}</ul>
${tabs.map((t) => `<section class="rl-stack" id="pm-${t.id}"><h3 class="rl-visually-hidden">${t.label}</h3>${t.block}</section>`).join('\n')}
</div>`;
  const optional = files.map((f) => [`<code>${escape(f.name)}</code>`, escape(f.adds), `<span class="nowrap">${number(f.gzip)} B</span>`]);
  const stylesheet = ['import \'@disgmetidev/ristrel/css\';', 'import \'@disgmetidev/ristrel/primitives.css\';', 'import \'@disgmetidev/ristrel/themes.css\';'].join('\n');
  const body = [
    '<h1>Installation</h1>',
    '<p>Add the stylesheet, write native HTML, change the variables. Nothing from the library runs unless you import the optional behavior module.</p>',
    section('Start a page', `<p>A complete page that needs nothing installed. Pin the version: a version that is published does not change. <a href="${BASE}docs/first-page.html">Your first page</a> builds on it step by step, and the <a href="${BASE}docs/layout-guide.html">layout guide</a> says which piece to use for what.</p>${startTabs(version)}`),
    section('Install from npm', `${tabbed}\n<p>The package ships plain CSS. Import the core once, then add only the optional files you need.</p>`),
    section('Import the stylesheet', `<p>With a bundler:</p>${codeBlock(stylesheet, 'Import the stylesheet', 'js wrap')}<p>Without one, copy <code>dist/ristrel.min.css</code> and link it:</p>${codeBlock('<link rel="stylesheet" href="ristrel.min.css">', 'Link the stylesheet', 'html fragment wrap')}`),
    section('Optional files', `<p>Each file is a separate import. The core never grows when you add one. Sizes are gzip, read from the files of this build.</p>${table(['File', 'Adds', 'gzip'], optional, 'Files and addresses')}`),
    section('Files and addresses', `<p>Every file of the package, with the path to import and the exact address for a <code>link</code>. Link only these: a name that is not here does not exist, and the browser answers 404 without telling the page. <code>ristrel-all.min.css</code> is the core and the six optional files in one link, in the order of the layers. An AI agent gets the rules and the vocabulary from <a href="${BASE}llms.txt">llms.txt</a> and <a href="${BASE}llms-full.txt">llms-full.txt</a>, and <code>npx @disgmetidev/ristrel check page.html</code> checks the page it wrote; see <a href="${BASE}docs/ai.html">For AI agents</a>.</p>${table(['File', 'Import', 'CDN address', 'gzip', 'Holds'], rows.map((r) => [`<code>${escape(r.path)}</code>`, `<code>${escape(r.importPath)}</code>`, `<code>${escape(r.cdn)}</code>`, `<span class="nowrap">${number(r.gzip)} B</span>`, escape(r.contents)]), 'Files of the package')}`),
    section('Your first page', `<p>Link the stylesheet and use the classes. The markup on the left is the one drawn on the right.</p>
<div class="first rl-grid" data-rl-columns="2"><div>${codeBlock(`<link rel="stylesheet" href="ristrel.min.css">\n${FIRST}`, 'Your first page', 'html fragment wrap')}</div>
<div class="try rl-surface rl-stack" role="group" aria-label="Live result">${RESULT}<p class="try-note">Live result</p></div></div>
<p>Classes are components (<code>rl-button</code>), data attributes are variants (<code>data-rl-tone="alert"</code>), and state comes from native attributes (<code>disabled</code>, <code>open</code>, <code>aria-current</code>).</p>`),
    section('Change a variable', `<p>Set a custom property on any element; see <a href="${BASE}docs/css-variables.html">custom properties</a>.</p>${codeBlock('.billing {\n  --rl-button-radius: 0;\n  --rl-link-color: var(--rl-ink);\n}', 'Change a variable', 'css wrap')}<p>The page follows the system color scheme. <code>data-rl-theme="light"</code> or <code>"dark"</code> on any element overrides it. The ${themes} themes of <code>themes.css</code> are chosen with <code>data-rl-look</code>.</p>`),
    section('JavaScript', `<p>Behavior is optional. Without JavaScript the links and every panel stay usable. Tabs, form error messages and <code>command</code> buttons in older browsers need the module. Nothing runs on import.</p>${codeBlock('import { init } from \'@disgmetidev/ristrel/behavior\';\nconst stop = init(document);', 'JavaScript', 'js wrap')}<p><code>stop()</code> restores the markup.</p>`),
    section('Utilities', `<p>The other utility classes are written by a generator that reads your sources.</p>${codeBlock('npx @disgmetidev/ristrel utilities src --out src/utilities.css', 'Utilities', 'sh wrap')}`),
    section('Browser support', `<p>Every release is tested in the engines below. Older engines receive the same content with fewer visual effects; see the <a href="${BASE}docs/browsers.html">Browser support</a> page for what each engine has, and <a href="${BASE}docs/limitations.html">limitations</a>.</p>${table(['Engine', 'Versions tested'], engines, 'Engines of the test suite')}`),
  ].join('\n');
  return page('docs/installation.html', 'Getting started', 'docs', 'Installation', 'web/src/installation.js', { html: body, headings });
}
