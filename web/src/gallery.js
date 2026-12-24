// The Examples page (the files of packages/ristrel/examples, running), the recipe index and the changelog.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { read } from '../lib/sources.js';
import { codeBlock } from './blocks.js';
import { names, snippet } from './snippets.js';
import { thumbnail } from './home.js';
import { recipeList } from '../../scripts/recipes.js';

const FOLDER = 'packages/ristrel/examples';
// The filter each example answers to. A test fails when an example has none.
export const KINDS = {
  accordion: 'Feedback', 'confirm-dialog': 'Overlays', 'empty-state': 'Feedback', menu: 'Overlays', pagination: 'Navigation',
  'sign-in': 'Forms', 'status-table': 'Tables', tabs: 'Navigation', toasts: 'Overlays',
  carousel: 'Content', columns: 'Layout', modal: 'Overlays', navbar: 'Navigation', scrollspy: 'Navigation', steps: 'Navigation', tooltip: 'Overlays',
};
const filters = (kinds, label) => `<div class="rl-row" role="group" aria-label="${label}" data-filters>${['All', ...new Set(kinds)].map((k) => `<button type="button" class="rl-pill" data-filter="${k}" aria-pressed="${k === 'All'}">${k}</button>`).join('')}</div>`;

export function examplesBody() {
  const cards = names(FOLDER).map((name) => {
    const s = snippet(FOLDER, name, name);
    return `<article class="rl-example" id="${name}" data-kind="${KINDS[name]}">
<div>${s.placed}</div>
<div><h2 class="rl-text-lg">${escape(s.title)}</h2><details class="rl-accordion"><summary>View code</summary>${codeBlock(s.body, `${s.title} example`, 'html')}</details></div>
</article>`;
  });
  return `<div class="rl-stack"><h1 class="rl-display">Examples</h1>
<p class="rl-lead">Small, focused pieces from the package. Copy the markup and change the content. For complete pages, see the <a href="${BASE}recipes/">recipes</a>.</p>
${filters(Object.values(KINDS).sort(), 'Kind')}
<div class="rl-grid" data-rl-cols="1 md:2">${cards.join('\n')}</div></div>`;
}

export const examplesContents = () => names(FOLDER).map((name) => ({ id: name, text: snippet(FOLDER, name, name).title }));

export function recipesBody() {
  const group = (r) => r.kind.match(/store|catalog/i) ? 'Commerce' : r.kind.match(/dashboard|sign-in|hosting|software/i) ? 'Product' : 'Content';
  const cards = recipeList().map((r) => thumbnail(r).replace('<article class="rl-example">', `<article class="rl-example" data-kind="${group(r)}">`).replace('</strong>', `</strong><span class="rl-muted rl-text-sm">${escape(r.kind)}. Look <code>${r.look}</code>.</span>`));
  return `<div class="rl-stack"><h1 class="rl-display">Recipes</h1>
<p class="rl-lead">${recipeList().length} complete pages made only with <code>ristrel-all.min.css</code>: no CSS of their own.</p>
<p class="rl-notice">These pages are a simulation. Their buttons, links and forms do not work, and nothing is sent or saved.</p>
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
    body: `<div class="rl-stack"><h1 class="rl-display">Changelog</h1><p class="rl-lead">Every release, newest first. Sizes are gzip level 9, read from the build. <a href="https://github.com/disgmetidev/ristrel/edit/main/packages/ristrel/CHANGELOG.md">Edit the changelog of the package</a>.</p>
<div class="rl-grid rl-gap-8" data-rl-cols="12"><nav class="rl-stack rl-gap-2" data-rl-span="12 md:3" aria-label="Versions">${versions.join('')}</nav><div class="rl-stack rl-gap-6" data-rl-span="12 md:9">${sections.join('\n')}</div></div></div>`,
  };
}
