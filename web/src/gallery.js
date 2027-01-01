// The Examples page (the files of packages/ristrel/examples and of web/gallery, running), the recipe index and the changelog.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { list, read } from '../lib/sources.js';
import { codeBlock } from './blocks.js';
import { names, snippet } from './snippets.js';
import { picture, thumbnail } from './home.js';
import { front, groupHead } from './front.js';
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
export function stylesheets(html) {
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
export const modules = (script) => [...new Set([...script.matchAll(/behavior\/([\w-]+\.js)/g)].map((m) => `behavior/${m[1]}`))];

// One example: the text for its card, its markup and its script. The two folders are read in the same way.
function packaged(name) {
  const s = snippet(FOLDER, name, name);
  const [kind, text] = PACKAGE[name];
  const html = read(`${FOLDER}/${name}.html`);
  return { name, kind, text, title: s.title, html: s.body, script: '', files: [...stylesheets(html.slice(html.indexOf('<body'))), ...modules(html)], preview: `<div>${s.placed}</div>` };
}
function served(name) {
  const page = read(`web/gallery/${name}.html`);
  const { height, opens, whole, ...rest } = SITE[name];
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
    preview: `<div><iframe class="demo" title="${escape(title)}, running" src="${BASE}examples/${name}.html" loading="lazy" ${height ? `data-height="${height}"` : `data-fit${opens ? `="${opens}"` : ''}`}></iframe></div>`,
  };
}
const examples = () => [...names(FOLDER).map(packaged), ...Object.keys(SITE).map(served)];

function card(e) {
  const alone = SITE[e.name] ? `<a href="${BASE}examples/${e.name}.html">Open it alone</a>` : '';
  return `<article class="rl-example" id="${e.name}" data-kind="${e.kind}"${e.wide ? ' data-rl-span="1 md:2"' : ''}>
${e.preview}
<div><div class="rl-stack rl-gap-3">
<div class="rl-row"><h3 class="rl-text-lg"><a href="#${e.name}">${escape(e.title)}</a></h3><span class="rl-chip">${e.kind}</span></div>
<p>${escape(e.text)}</p>
${e.note ? `<p>${escape(e.note)}</p>\n` : ''}<p class="rl-muted rl-text-sm">Needs ${e.files.map((file) => `<code>${file}</code>`).join(', ')}</p>
${alone && `<p class="rl-text-sm">${alone}</p>\n`}<details class="rl-accordion"><summary>View code</summary>${codeBlock(e.html, `${e.title} example`, 'html')}${e.script && codeBlock(e.script, `${e.title} example`, 'js')}</details>
</div></div>
</article>`;
}

// What each kind of example is about. The narrow ones go first, in the order of gallery-data.js, and then the ones that take the line.
const KINDS = {
  Apps: 'Lists, boards and calendars that answer to the keyboard.', Content: 'Text and rows of things to read.', Feedback: 'What a page says back.',
  Forms: 'Fields with their labels and messages.', Icons: 'One drawing in every size, line and place.', Images: 'Photos with their shape kept.',
  Layout: 'Columns by size, and whole pages.', Looks: 'The same markup in another style.', Motion: 'Effects by attribute, off with reduced motion.',
  Navigation: 'Ways to move and to know where one is.', Overlays: 'What opens over the page.', Stage: 'Large type, shapes and blocks over each other.', Tables: 'Rows and states.',
};
export function examplesBody() {
  const all = examples();
  const kinds = [...new Set(all.map((e) => e.kind))].sort();
  const section = (kind, i) => {
    const own = all.filter((e) => e.kind === kind).sort((x, y) => Number(!!x.wide) - Number(!!y.wide));
    return `<section class="rl-band" data-rl-size="small" data-group aria-labelledby="kind-${kind.toLowerCase()}">${groupHead(`kind-${kind.toLowerCase()}`, kind, KINDS[kind], own.length, i)}
<div class="rl-grid" data-rl-cols="1 md:2" data-rl-align="start">${own.map(card).join('\n')}</div></section>`;
  };
  return `${front('examples', {
    title: `${all.length} examples`,
    lead: `Each one is running. Copy the markup and change the content. For complete pages, see the <a href="${BASE}recipes/">recipes</a>.`,
    more: filters(kinds, 'Kind'),
  })}
${kinds.map(section).join('\n')}
<section class="rl-band" data-rl-size="small" aria-labelledby="about"><h2 id="about">About the code</h2>
<div class="rl-grid" data-rl-cols="1 md:3"><p>The stylesheets that each one needs are all in <code>ristrel-all.min.css</code>. The JavaScript goes in a <code>script</code> with <code>type="module"</code>.</p>
<p>The photos are from Unsplash, are loaded from there and are here only for the demonstration: in a project of yours use your own.</p>
<p><code>ristrel check</code> warns about a picture from another site.</p></div></section>`;
}

// For the search: the title, and the kind and the classes as words that also find it.
export const examplesContents = () => examples().map((e) => ({ id: e.name, text: e.title, keywords: [e.kind, ...new Set((e.html.match(/\b(?:data-)?rl-[a-z][a-z-]*/g) ?? []))].join(' ') }));

// The parts of the library that a recipe uses, read from its markup. The ones that fewer recipes have go first.
const PARTS = [
  ['Stage', /rl-stage/], ['Bento', /rl-bento/], ['Masonry', /rl-masonry/], ['Masks', /rl-mask/], ['Marquee', /rl-marquee/], ['Stacked cards', /rl-stack-cards/], ['Sideways section', /rl-hscroll/],
  ['Case study', /rl-case/], ['Cut bands', /data-rl-cut/], ['Large type', /rl-mega/], ['Scroll motion', /data-rl-motion/], ['Scene', /rl-scene/], ['Carousel', /rl-carousel/], ['Tabs', /data-rl-tabs|rl-segmented/],
  ['Command palette', /rl-command/], ['Searchable list', /rl-combobox|rl-multiselect/], ['Calendar', /rl-datepicker/], ['Data table', /rl-grid-data/], ['Board', /rl-kanban/], ['Tree', /rl-tree/], ['Split pane', /rl-split-pane/],
  ['Form in steps', /rl-stepper/], ['Side panel', /data-rl-side/], ['Charts', /rl-chart/], ['Timeline', /rl-timeline/], ['Accordion', /rl-accordion/], ['Plans', /rl-plan/], ['Row that scrolls', /rl-scroll-row/], ['Reading progress', /data-rl-motion="progress"/], ['Filters', /rl-toolbar/], ['Hero with a photo', /rl-media rl-hero/], ['Schedule', /rl-schedule/], ['Pages of a list', /rl-pagination/], ['Picture and text', /rl-item/], ['Facts', /rl-facts/], ['Meters', /rl-meter/], ['Rating', /rl-rating/],
];
const RECIPE_KINDS = {
  Shops: ['store', 'shop'], Studios: ['agency', 'studio', 'studio-case'], Applications: ['dashboard', 'settings', 'taskboard', 'inbox', 'booking-admin', 'server-panel'],
  Services: ['saas', 'hosting', 'courses'], Reading: ['blog', 'news', 'cooking', 'scrollstory'], Events: ['restaurant', 'conference', 'kinetic'],
};
export function recipesBody() {
  const recipes = recipeList();
  const bare = (r) => r.name.replace('.html', '');
  const html = Object.fromEntries(recipes.map((r) => [r.name, read(`docs/recipes/${r.name}`)]));
  const used = (pattern) => recipes.filter((r) => pattern.test(html[r.name])).length;
  const parts = (r) => PARTS.filter(([, pattern]) => pattern.test(html[r.name])).sort((x, y) => used(x[1]) - used(y[1])).slice(0, 5);
  const group = (r) => Object.keys(RECIPE_KINDS).find((name) => RECIPE_KINDS[name].includes(bare(r)));
  const cards = recipes.map((r, i) => thumbnail(r, `<div class="rl-stack rl-gap-3"><p class="rl-muted rl-text-sm">${escape(r.kind.split(':')[0])}. Look <code>${r.look}</code>${r.light ? `, <code>${r.light}</code> in the light` : ''}.</p><div class="rl-row rl-gap-2">${parts(r).map(([name]) => `<span class="rl-chip">${name}</span>`).join('')}</div></div>`, ` data-kind="${group(r)}" data-rl-span="${i < 2 ? '12 md:6' : '12 sm:6 lg:4'}"`));
  return `${front('recipes', {
    title: `${recipes.length} whole pages`,
    lead: 'Each one is made only with <code>ristrel-all.min.css</code> and has no CSS of its own. Copy its HTML and change the content. The pages are a simulation: nothing is sent, saved or bought.',
    more: filters(Object.keys(RECIPE_KINDS), 'Kind'),
    aside: `<div inert aria-hidden="true" class="rl-grid rl-gap-3" data-rl-cols="2">${['studio', 'restaurant', 'taskboard', 'cooking'].map((name) => `<div class="rl-surface rl-p-1" data-rl-level="3">${picture(name, 640, 400, '')}</div>`).join('')}</div>`,
  })}
<section class="rl-band" data-rl-size="small" aria-label="Recipes">
<div class="rl-grid" data-rl-cols="12">${cards.join('\n')}</div>
<p>Check a page of your own with <code>npx @disgmetidev/ristrel check page.html</code>. The vocabulary they use is on the <a href="${BASE}components/patterns.html">patterns</a> page.</p></section>`;
}

// The changelog of each package, one panel per release, read from its CHANGELOG.md.
const inline = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const TAGS = [[/^(Added|New)\b[^:]{0,40}:\s*/i, 'Added', 'ok'], [/^Fix(ed)?\b[^:]{0,40}:\s*/i, 'Fixed', 'accent'], [/^Chang(e|ed)\b[^:]{0,40}:\s*/i, 'Changed', 'warn']];
function change(line) {
  const found = TAGS.find(([pattern]) => pattern.test(line));
  if (!found) return `<li data-kind="Other"><span>${inline(line)}</span></li>`;
  const [pattern, tag, tone] = found;
  const rest = line.replace(pattern, '');
  return `<li data-kind="${tag}"><span class="rl-chip" data-rl-tone="${tone}">${tag}</span><span>${inline(rest[0].toUpperCase() + rest.slice(1))}</span></li>`;
}
const releases = (file) => read(file).split(/^## /m).slice(1).map((block) => {
  const [heading, ...lines] = block.trim().split('\n');
  const text = lines.filter((l) => l.trim());
  // The first paragraph starts with the day of the release, in the versions that have one.
  const [, date] = text[0]?.match(/^(\d{4}-\d{2}-\d{2})\.\s*/) ?? [];
  if (date) text[0] = text[0].slice(date.length + 1).trim();
  return { version: heading.trim(), date, intro: text.filter((l) => !l.startsWith('- ') && !l.startsWith('#') && !l.startsWith('|')), changes: text.filter((l) => l.startsWith('- ')).map((l) => l.slice(2)) };
});

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (date) => { const [y, m, d] = date.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

export function changelogBody(weights) {
  const sets = [['@disgmetidev/ristrel', 'core', 'packages/ristrel/CHANGELOG.md'], ['@disgmetidev/ristrel-icons', 'icons', 'packages/ristrel-icons/CHANGELOG.md'], ['Visual Studio Code extension', 'editor', 'vscode/CHANGELOG.md']];
  const id = (key, version) => `${key}-${version.toLowerCase().replaceAll('.', '-')}`;
  const toc = [];
  const latest = releases(sets[0][2])[0].version;
  const sections = sets.map(([label, key, file]) => {
    const list = releases(file);
    toc.push({ id: key, text: label });
    const panels = list.map((r, index) => `<div class="rl-grid rl-gap-4" data-rl-cols="12" data-group><div class="rl-stack rl-gap-2" data-rl-span="12 md:3"><h3 id="${id(key, r.version)}" class="rl-display">${escape(r.version)}</h3>${r.date ? `<time class="rl-muted" datetime="${r.date}">${day(r.date)}</time>` : ''}</div><article class="rl-release" data-rl-span="12 md:9" aria-labelledby="${id(key, r.version)}">${r.intro.map((p) => `<p>${inline(p)}</p>`).join('')}<ul>${r.changes.map(change).join('')}</ul>${key === 'core' && index === 0 ? weights : ''}</article></div>`);
    const versions = `<nav class="rl-row rl-gap-2" aria-label="Versions of ${escape(label)}">${list.map((r) => `<a class="rl-pill" href="#${id(key, r.version)}">${escape(r.version)}</a>`).join('')}</nav>`;
    return `<section class="rl-band"${key === 'icons' ? ' data-rl-fill="plane"' : ''} aria-labelledby="${key}"><div class="rl-stack"><h2 id="${key}">${escape(label)}</h2>${versions}</div>\n${panels.join('\n')}</section>`;
  });
  return {
    toc,
    body: `${front('changelog', {
      title: 'Changelog',
      lead: `What changed in each version of the three packages. For a summary with the new parts running, see <a href="${BASE}docs/whats-new.html">what is new</a>.`,
      more: filters(['Added', 'Changed', 'Fixed'], 'Kind of change'),
      aside: `<div aria-hidden="true" class="rl-stack"><span class="rl-mega" data-rl-fit="15">${latest}</span></div>`,
    })}
${sections.join('\n')}`,
  };
}
