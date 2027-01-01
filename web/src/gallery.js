// The Examples page (the files of packages/ristrel/examples and of web/gallery, running), the recipe index and the changelog.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { list, read } from '../lib/sources.js';
import { codeBlock } from './blocks.js';
import { names, snippet } from './snippets.js';
import { thumbnail } from './home.js';
import { recipeList } from '../../scripts/recipes.js';
import { CDN } from '../../scripts/recipes-local.mjs';
import { PACKAGE, SITE } from './gallery-data.js';

const FOLDER = 'packages/ristrel/examples';
const filters = (kinds, label) => `<div class="rl-row" role="group" aria-label="${label}" data-filters>${['All', ...new Set(kinds)].map((k) => `<button type="button" class="rl-pill" data-filter="${k}" aria-pressed="${k === 'All'}">${k}</button>`).join('')}</div>`;

// The stylesheets an example needs, read from its markup. A class says its file in vocabulary.json. An attribute is looked for in the
// stylesheets, on the class of its element: data-rl-size is in one file for a button and in another for an icon.
const DIST = 'packages/ristrel/dist/';
const CORE = 'ristrel.min.css';
const SHEETS = [CORE, ...list(DIST, '.min.css').filter((file) => ![CORE, 'ristrel-all.min.css'].includes(file))].map((file) => ({ file, css: read(DIST + file) }));
const { classes: VOCABULARY } = JSON.parse(read('packages/ristrel/tokens/vocabulary.json'));
// Plain elements that a file of its own draws; in the core they only have the reset.
const CONTENT = /^(?:h[4-6]|blockquote|hr|meter)$/;
const home = (test) => {
  const [best] = SHEETS.map(({ file, css }) => ({ file, times: test(css) })).filter((sheet) => sheet.times).sort((x, y) => (y.file === CORE) - (x.file === CORE) || y.times - x.times);
  return best?.file;
};
function stylesheets(html) {
  const files = new Set([CORE]);
  const need = (file) => file && files.add(file);
  for (const [, tag, attributes] of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/g)) {
    const own = (attributes.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter((name) => name.startsWith('rl-'));
    for (const name of own) need(VOCABULARY[name]?.match(/ristrel-[a-z-]+\.min\.css/)?.[0] ?? home((css) => (css.match(new RegExp(`\\.${name}(?![\\w-])`, 'g')) ?? []).length));
    for (const [, name, value = ''] of attributes.matchAll(/\s(data-rl-[a-z-]+)(?:="([^"]*)")?/g)) {
      for (const part of value.split(/\s+/)) {
        const rule = new RegExp(`(?:\\.([\\w-]+)|:is\\(([^)]*)\\))?(?:\\[[^\\]]*\\])*\\[${name}(?:[~^]?="?${part}"?)?\\]`, 'g');
        // A rule on the class of the element says more than one for anything inside a block.
        const weight = (on) => (on ? (own.some((c) => on.includes(c)) ? 10 : 0) : 1);
        need(home((css) => [...css.matchAll(rule)].reduce((sum, [, one, several]) => sum + weight(one ? [one] : several?.split(',').map((c) => c.replace('.', ''))), 0)));
      }
    }
    if (CONTENT.test(tag)) need('ristrel-content.min.css');
    if (/\spopover\b/.test(attributes) && tag === 'nav') need('ristrel-interactive.min.css');
  }
  // What a script adds to the page has its styles too.
  if (/behavior\/apps\.js/.test(html)) need('ristrel-apps.min.css');
  if (/\btoast\(/.test(html)) need('ristrel-extras.min.css');
  return [...files];
}
const modules = (script) => [...new Set([...script.matchAll(/behavior\/([\w-]+\.js)/g)].map((m) => `behavior/${m[1]}`))];

// One example: the text for its card, its markup and its script. The two folders are read in the same way.
function packaged(name) {
  const s = snippet(FOLDER, name, name);
  const [kind, text] = PACKAGE[name];
  const html = read(`${FOLDER}/${name}.html`);
  return { name, kind, text, title: s.title, html: s.body, script: '', files: [...stylesheets(html.slice(html.indexOf('<body'))), ...modules(html)], preview: `<div>${s.placed}</div>` };
}
function served(name) {
  const page = read(`web/gallery/${name}.html`);
  const { height, whole, ...rest } = SITE[name];
  const title = page.match(/<title>(.*?)<\/title>/)[1];
  const [, body, script = ''] = page.match(/<body>\n([\s\S]*?)\n(?:<script type="module">\n([\s\S]*?)\n<\/script>\n)?<\/body>/);
  return {
    name, title, ...rest,
    // What is copied works in a page of its own: the modules come from the CDN and the sprite from the folder of the page.
    // A whole page is shown with its head; the empty icon is only for this site.
    html: whole ? page.replace(/ *<link rel="icon"[^>]*>\r?\n/, '').replace('../../packages/ristrel/', CDN).trim() : body.replaceAll('../../packages/ristrel-icons/dist/', ''),
    script: script.replaceAll('../../packages/ristrel/', CDN).replace(/^ {2}/gm, ''),
    files: [...stylesheets(page), ...modules(script)],
    // A page of its own in a frame: a shortcut, a look on html or a scroll of the example stays in it.
    preview: `<div><iframe class="demo" title="${escape(title)}, running" src="${BASE}examples/${name}.html" loading="lazy" ${height ? `data-height="${height}"` : 'data-fit'}></iframe></div>`,
  };
}
const examples = () => [...names(FOLDER).map(packaged), ...Object.keys(SITE).map(served)];

function card(e) {
  const alone = SITE[e.name] ? `<a href="${BASE}examples/${e.name}.html">Open it alone</a>` : '';
  return `<article class="rl-example" id="${e.name}" data-kind="${e.kind}"${e.wide ? ' data-rl-span="1 md:2"' : ''}>
${e.preview}
<div><div class="rl-stack rl-gap-3">
<div class="rl-row"><h2 class="rl-text-lg"><a href="#${e.name}">${escape(e.title)}</a></h2><span class="rl-chip">${e.kind}</span></div>
<p>${escape(e.text)}</p>
${e.note ? `<p>${escape(e.note)}</p>\n` : ''}<p class="rl-muted rl-text-sm">Needs ${e.files.map((file) => `<code>${file}</code>`).join(', ')}</p>
${alone && `<p class="rl-text-sm">${alone}</p>\n`}<details class="rl-accordion"><summary>View code</summary>${codeBlock(e.html, `${e.title} example`, 'html')}${e.script && codeBlock(e.script, `${e.title} example`, 'js')}</details>
</div></div>
</article>`;
}

export function examplesBody() {
  const all = examples();
  return `<div class="rl-stack"><h1 class="rl-display">Examples</h1>
<p class="rl-lead">${all.length} examples, each one running. Copy the markup and change the content. For complete pages, see the <a href="${BASE}recipes/">recipes</a>.</p>
<p>The stylesheets that each one needs are all in <code>ristrel-all.min.css</code>. The JavaScript goes in a <code>script</code> with <code>type="module"</code>. The photos are from Unsplash, are loaded from there and are here only for the demonstration: in a project of yours use your own. <code>ristrel check</code> warns about a picture from another site.</p>
${filters(all.map((e) => e.kind).sort(), 'Kind')}
<div class="rl-grid" data-rl-cols="1 md:2">${all.map(card).join('\n')}</div></div>`;
}

// For the search: the title, and the kind and the classes as words that also find it.
export const examplesContents = () => examples().map((e) => ({ id: e.name, text: e.title, keywords: [e.kind, ...new Set((e.html.match(/\b(?:data-)?rl-[a-z][a-z-]*/g) ?? []))].join(' ') }));

export function recipesBody() {
  const group = (r) => r.kind.match(/store|\bshop\b|catalog/i) ? 'Commerce' : r.kind.match(/dashboard|sign-in|hosting|software/i) ? 'Product' : 'Content';
  const cards = recipeList().map((r) => thumbnail(r, `<span class="rl-muted rl-text-sm">${escape(r.kind)}. Look <code>${r.look}</code>${r.light ? `, <code>${r.light}</code> in the light` : ''}.</span>`).replace('<article ', `<article data-kind="${group(r)}" `));
  return `<div class="rl-stack"><h1 class="rl-display">Recipes</h1>
<p class="rl-lead">${recipeList().length} complete pages made only with <code>ristrel-all.min.css</code>: no CSS of their own.</p>
<p class="rl-notice">These pages are a simulation. Their buttons and forms answer, and nothing is sent, saved or bought.</p>
${filters(recipeList().map(group).sort(), 'Kind')}
<div class="rl-grid" data-rl-cols="1 sm:2 lg:3">${cards.join('\n')}</div>
<p>Check a page of your own with <code>npx @disgmetidev/ristrel check page.html</code>. The vocabulary they use is on the <a href="${BASE}components/patterns.html">patterns</a> page.</p></div>`;
}

// The changelog of each package, one panel per release, read from its CHANGELOG.md.
const inline = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const TAGS = [[/^(Added|New)\b[^:]{0,40}:\s*/i, 'Added', 'ok'], [/^Fix(ed)?\b[^:]{0,40}:\s*/i, 'Fixed', 'accent'], [/^Chang(e|ed)\b[^:]{0,40}:\s*/i, 'Changed', 'warn']];
function change(line) {
  const found = TAGS.find(([pattern]) => pattern.test(line));
  if (!found) return `<li><span>${inline(line)}</span></li>`;
  const [pattern, tag, tone] = found;
  const rest = line.replace(pattern, '');
  return `<li><span class="rl-chip" data-rl-tone="${tone}">${tag}</span><span>${inline(rest[0].toUpperCase() + rest.slice(1))}</span></li>`;
}
const releases = (file) => read(file).split(/^## /m).slice(1).map((block) => {
  const [heading, ...lines] = block.trim().split('\n');
  const text = lines.filter((l) => l.trim());
  return { version: heading.trim(), intro: text.filter((l) => !l.startsWith('- ') && !l.startsWith('#') && !l.startsWith('|')), changes: text.filter((l) => l.startsWith('- ')).map((l) => l.slice(2)) };
});

export function changelogBody(weights) {
  const sets = [['@disgmetidev/ristrel', 'core', 'packages/ristrel/CHANGELOG.md'], ['@disgmetidev/ristrel-icons', 'icons', 'packages/ristrel-icons/CHANGELOG.md'], ['Visual Studio Code extension', 'editor', 'vscode/CHANGELOG.md']];
  const id = (key, version) => `${key}-${version.toLowerCase().replaceAll('.', '-')}`;
  const toc = [];
  const sections = sets.map(([label, key, file]) => {
    const list = releases(file);
    toc.push({ id: key, text: label });
    const panels = list.map((r, index) => `<article class="rl-release"><h3 id="${id(key, r.version)}">${escape(r.version)}</h3>${r.intro.map((p) => `<p>${inline(p)}</p>`).join('')}<ul>${r.changes.map(change).join('')}</ul>${key === 'core' && index === 0 ? weights : ''}</article>`);
    return `<h2 id="${key}">${escape(label)}</h2>\n${panels.join('\n')}`;
  });
  const versions = sets.map(([label, key, file]) => `<h2 class="rl-text-sm rl-muted">${escape(label)}</h2><ul class="rl-version-list">${releases(file).map((r) => `<li><a href="#${id(key, r.version)}">${escape(r.version)}</a></li>`).join('')}</ul>`);
  return {
    toc,
    body: `<div class="rl-stack"><h1 class="rl-display">Changelog</h1>
<div class="rl-grid rl-gap-8" data-rl-cols="12"><nav class="rl-stack rl-gap-2" data-rl-span="12 md:3" aria-label="Versions">${versions.join('')}</nav><div class="rl-stack rl-gap-6" data-rl-span="12 md:9">${sections.join('\n')}</div></div></div>`,
  };
}
