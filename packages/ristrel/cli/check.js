// ristrel check <file.html>: reads one HTML file and reports what would not work with this version of the library.
// It only reads: no network, nothing is written, nothing in the file is run. The vocabulary is read from the stylesheets
// of this package, so it is always the one of the installed version.
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, extname, relative, resolve, sep, isAbsolute } from 'node:path';
import { utilities } from './utilities.js';

const root = (path) => new URL(`../${path}`, import.meta.url);
const MAX_BYTES = 2 * 1024 * 1024;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

// ---- vocabulary: read from the CSS the package ships ----
export function loadVocabulary() {
  const css = readFileSync(root('dist/ristrel-all.min.css'), 'utf8');
  const classes = new Set([...css.matchAll(/\.(rl-[a-z0-9-]+)/g)].map((m) => m[1]));
  const values = new Map();
  const bare = new Set();
  // Attributes that take a list of values, such as data-rl-cols="1 md:3": the CSS reads them with ~=.
  const lists = new Set();
  for (const [, name, value] of css.matchAll(/\[(data-rl-[a-z-]+)(?:~?="([^"]*)")?\]/g)) {
    if (!values.has(name)) values.set(name, new Set());
    if (value === undefined) bare.add(name); else values.get(name).add(value);
  }
  for (const [, name] of css.matchAll(/\[(data-rl-[a-z-]+)~=/g)) lists.add(name);
  // Attributes without style: the behavior module reads some; data-rl-sample only marks made-up content.
  for (const name of ['data-rl-tabs', 'data-rl-validate', 'data-rl-message', 'data-rl-sample', 'data-rl-scroll', 'data-rl-scroll-for', 'data-rl-spy', 'data-rl-theme-toggle', 'data-rl-toggle', 'data-rl-dismiss', 'data-rl-split', 'data-rl-count', 'data-rl-cursor', 'data-rl-shortcut', 'data-rl-words', 'data-rl-sort', 'data-rl-filter-for', 'data-rl-page-size', 'data-rl-resizable', 'data-rl-go']) { if (!values.has(name)) values.set(name, new Set()); bare.add(name); }
  const tokens = JSON.parse(readFileSync(root('tokens/tokens.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(root('package.json'), 'utf8'));
  const walk = (directory) => readdirSync(root(directory), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${directory}/${entry.name}`) : [`${directory}/${entry.name}`]));
  const files = new Set([...walk('dist'), ...walk('behavior'), 'tokens/tokens.json', 'package.json']);
  return { version: pkg.version, name: pkg.name, classes, values, bare, lists, utilities: new Set(utilities(tokens).keys()), files };
}

// ---- a small tolerant HTML reader: tags, attributes, text of style and script ----
export function parse(html) {
  const root = { tag: '#root', attrs: {}, children: [], line: 1, parent: null };
  let node = root;
  let line = 1;
  const tag = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let last = 0;
  const lines = (text) => (text.match(/\n/g) || []).length;
  let match;
  while ((match = tag.exec(html))) {
    line += lines(html.slice(last, match.index));
    last = match.index;
    if (match[0].startsWith('<!--')) { line += lines(match[0]); last = tag.lastIndex; continue; }
    const [whole, closing, name, rest] = match;
    const lower = name.toLowerCase();
    if (closing) {
      let up = node;
      while (up && up.tag !== lower) up = up.parent;
      if (up) node = up.parent ?? up;
    } else {
      const attrs = {};
      for (const [, key, a, b, c] of rest.matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[key.toLowerCase()] = a ?? b ?? c ?? '';
      const child = { tag: lower, attrs, children: [], line, parent: node, text: '' };
      node.children.push(child);
      if (lower === 'style' || lower === 'script') {
        const end = html.toLowerCase().indexOf(`</${lower}`, tag.lastIndex);
        const stop = end < 0 ? html.length : end;
        child.text = html.slice(tag.lastIndex, stop);
        tag.lastIndex = stop;
      } else if (!VOID.has(lower) && !whole.endsWith('/>')) node = child;
    }
    line += lines(whole);
    last = tag.lastIndex;
  }
  return root;
}

const walkTree = (node, visit) => { for (const child of node.children) { visit(child); walkTree(child, visit); } };
const hasClass = (node, name) => (node.attrs.class ?? '').split(/\s+/).includes(name);
const ancestors = (node) => { const list = []; for (let up = node.parent; up && up.tag !== '#root'; up = up.parent) list.push(up); return list; };

// ---- distance, to suggest the closest name ----
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = keep;
    }
  }
  return row[b.length];
}
export function closest(name, candidates, limit = 3) {
  let best = null;
  for (const candidate of candidates) {
    const d = distance(name, candidate);
    if (d <= limit && (!best || d < best[0])) best = [d, candidate];
  }
  return best?.[1] ?? null;
}

// ---- the checks ----
export function checkHtml(html, vocabulary) {
  const out = [];
  const add = (level, line, code, message) => out.push({ level, line, code, message });
  const tree = parse(html);
  let styleLines = 0;
  let styleAttributes = 0;
  const cdn = /(?:cdn\.jsdelivr\.net\/npm|unpkg\.com)\/(@[\w-]+\/[\w-]+)@([^/\s"'`<>]+)\/([^\s"'`<>)]+)/g;

  walkTree(tree, (node) => {
    // Files linked from a CDN.
    for (const value of [node.attrs.href, node.attrs.src]) {
      if (!value) continue;
      for (const [, name, version, path] of value.matchAll(cdn)) {
        if (name !== vocabulary.name) continue;
        if (!vocabulary.files.has(path)) {
          const near = closest(path, vocabulary.files, 24) ?? [...vocabulary.files].find((file) => file.replace(/^dist\/ristrel-/, 'dist/').replace('.min.css', '.css') === path.replace('dist/', 'dist/'));
          add('error', node.line, 'missing-file', `${path} is not in ${name}; the browser answers 404 and ignores the link${near ? `. Did you mean ${near}?` : ''}`);
        } else if (version !== vocabulary.version) add('note', node.line, 'other-version', `${path} is linked at ${version}; this check knows version ${vocabulary.version} and cannot read the files of another one`);
      }
    }
    // Pictures from another site.
    const remote = (v) => /^(?:https?:)?\/\//i.test(v ?? '');
    if ((node.tag === 'img' || node.tag === 'source') && remote(node.attrs.src ?? node.attrs.srcset)) add('warning', node.line, 'remote-image', `the picture ${node.attrs.src ?? node.attrs.srcset} is on another site: it may not exist, and an invented address leaves a broken picture. Use an address the user gave you, or rl-placeholder`);
    if (node.tag === 'video' && remote(node.attrs.poster)) add('warning', node.line, 'remote-image', `the poster ${node.attrs.poster} is on another site`);
    if (node.tag === 'style') {
      styleLines += node.text.split('\n').filter((l) => l.trim() && !/^\s*(\/\*.*\*\/|\/\/)\s*$/.test(l)).length;
      for (const [, address] of node.text.matchAll(/url\(\s*["']?((?:https?:)?\/\/[^)"']+)/gi)) add('warning', node.line, 'remote-image', `the stylesheet loads ${address} from another site`);
    }
    if (node.attrs.style !== undefined) styleAttributes += 1;
    // Classes.
    for (const name of (node.attrs.class ?? '').split(/\s+/).filter((c) => c.startsWith('rl-'))) {
      if (vocabulary.classes.has(name)) continue;
      if (vocabulary.utilities.has(name)) { add('warning', node.line, 'generated-class', `${name} exists only after \`ristrel utilities\` writes it; the published files hold only the short list of utility classes of the documentation`); continue; }
      const near = closest(name, [...vocabulary.classes]);
      add('error', node.line, 'unknown-class', `${name} is not a class of Ristrel${near ? `. Did you mean ${near}?` : ''}`);
    }
    // Attributes.
    for (const [key, value] of Object.entries(node.attrs)) {
      if (!key.startsWith('data-rl-')) continue;
      if (!vocabulary.values.has(key)) { const near = closest(key, [...vocabulary.values.keys()]); add('error', node.line, 'unknown-attribute', `${key} is not an attribute of Ristrel${near ? `. Did you mean ${near}?` : ''}`); continue; }
      const allowed = vocabulary.values.get(key);
      if (allowed.size === 0) continue;
      if (value === '' && vocabulary.bare.has(key)) continue;
      for (const part of vocabulary.lists.has(key) ? value.split(/\s+/).filter(Boolean) : [value]) if (!allowed.has(part)) { const near = closest(part, [...allowed], 2); add('error', node.line, 'invalid-value', `${key}="${part}" is not a value of ${key}; they are ${[...allowed].join(', ')}${near ? `. Did you mean ${near}?` : ''}`); }
    }
  });

  // Nesting that does not give what it seems to give.
  walkTree(tree, (node) => {
    const above = ancestors(node);
    if (hasClass(node, 'rl-page') && above.some((a) => hasClass(a, 'rl-band'))) add('warning', node.line, 'page-in-band', 'rl-page inside rl-band adds a second column: the band already keeps its content at page width');
    if (hasClass(node, 'rl-table') && node.tag === 'table' && !above.some((a) => a.attrs.role === 'region')) add('warning', node.line, 'table-region', 'a table wider than a phone scrolls the whole page: wrap it in a div with role="region", tabindex="0" and an aria-label');
    if (node.attrs['data-rl-cols'] !== undefined && /:/.test(node.attrs['data-rl-cols'] + (node.children.map((c) => c.attrs['data-rl-span'] ?? '').join(' '))) && !above.some((a) => ['rl-page', 'rl-band', 'rl-form', 'rl-shell', 'rl-docs-layout', 'rl-carousel'].some((name) => hasClass(a, name)))) add('warning', node.line, 'columns-without-container', 'the sizes of data-rl-cols and data-rl-span are widths of a container, and nothing above this grid is one: put it in an rl-band or an rl-page');
    for (const name of ['data-rl-span', 'data-rl-start']) if (/[:]|^(?:[3-9]|1[0-2])\b/.test(node.attrs[name] ?? '') && node.parent?.attrs['data-rl-cols'] === undefined) add('warning', node.line, 'span-without-columns', `${name}="${node.attrs[name]}" does nothing: the parent is not a grid with data-rl-cols`);
    if (hasClass(node, 'rl-marquee') && !node.children.some((c) => hasClass(c, 'rl-marquee-pause'))) add('warning', node.line, 'marquee-without-pause', 'something that moves for more than five seconds needs a way to stop it: add a label.rl-marquee-pause with a checkbox');
    if (hasClass(node, 'rl-hscroll') && node.attrs.tabindex === undefined) add('warning', node.line, 'sideways-without-keyboard', 'rl-hscroll scrolls with the keyboard only when it can take the focus: add tabindex="0", role="region" and a name');
    if (hasClass(node, 'rl-page') && above.some((a) => hasClass(a, 'rl-page'))) add('warning', node.line, 'page-in-page', 'rl-page inside rl-page: use rl-stack for the inner block');
    if (hasClass(node, 'rl-band') && above.some((a) => hasClass(a, 'rl-page'))) add('warning', node.line, 'band-in-page', 'rl-band inside rl-page stops at the column of the page and does not reach the edges of the window; put the bands outside rl-page');
    if (hasClass(node, 'rl-button') && node.parent && hasClass(node.parent, 'rl-stack') && node.attrs['data-rl-justify'] === undefined && node.attrs['data-rl-anchor'] === undefined && node.parent.attrs['data-rl-anchor'] === undefined && node.attrs.type !== 'submit' && !above.some((a) => a.tag === 'dialog') && !(node.parent.parent && hasClass(node.parent.parent, 'rl-split'))) add('note', node.line, 'stretched-button', 'a button that is a child of rl-stack fills the line; data-rl-justify="start" gives it its own width');
  });

  // Navigation that disappears on a narrow window with nothing in its place.
  const styles = [];
  walkTree(tree, (node) => { if (node.tag === 'style') styles.push(node.text); });
  const css = styles.join('\n');
  const navs = [];
  walkTree(tree, (node) => { if (node.tag === 'nav') navs.push(node); });
  const hasMenu = (() => { let found = false; walkTree(tree, (n) => { if (n.attrs.command === 'show-modal' || n.attrs.popovertarget !== undefined || hasClass(n, 'rl-menu-button') || (n.tag === 'details' && n.children.some((c) => c.tag === 'nav' || hasClass(c, 'rl-nav')))) found = true; }); return found; })();
  if (navs.length && !hasMenu) {
    const narrow = [...css.matchAll(/@media[^{]*(?:max-width|width\s*<)[^{]*\{([\s\S]*?\})\s*\}/g)].map((m) => m[1]).join('\n');
    const selectors = [...narrow.matchAll(/([^{}]+)\{[^}]*display\s*:\s*none/g)].map((m) => m[1].trim());
    const hidden = navs.find((nav) => selectors.some((selector) => selector.split(',').some((part) => { const p = part.trim(); return p === 'nav' || (p.startsWith('.') && hasClass(nav, p.slice(1).split(/[.:\s\[]/)[0])); })));
    if (hidden) add('error', hidden.line, 'hidden-navigation', 'the navigation is hidden on a narrow window and nothing replaces it: add a menu button that opens an rl-dialog data-rl-side="start" with the same links');
    if (!hidden) walkTree(tree, (node) => { if (hasClass(node, 'rl-header') && node.children.some((c) => c.tag === 'nav')) add('warning', node.line, 'header-without-menu', 'rl-header hides its navigation on a narrow window and has no menu button: add rl-menu-button and an rl-dialog data-rl-side="start"'); });
  }

  // Stylesheets loaded.
  let linksRistrel = false;
  walkTree(tree, (node) => { if (node.tag === 'link' && /ristrel/.test(node.attrs.href ?? '')) linksRistrel = true; });
  if (!linksRistrel) add('note', 1, 'no-stylesheet', 'no link to a Ristrel stylesheet was found');

  out.sort((a, b) => a.line - b.line);
  return { problems: out, ownCss: { styleLines, styleAttributes }, version: vocabulary.version };
}

// ---- the file: only a regular file, only html, not a link that leaves its directory ----
export function readInput(path) {
  if (typeof path !== 'string' || path === '' || path.includes('\0')) throw new Error('give the path of an HTML file');
  const absolute = resolve(path);
  const info = lstatSync(absolute);
  if (info.isSymbolicLink()) {
    const target = realpathSync(absolute);
    const inside = relative(dirname(absolute), target);
    if (inside.startsWith('..') || isAbsolute(inside)) throw new Error(`${basename(absolute)} is a link to a file outside its folder; check the real file`);
  } else if (!info.isFile()) throw new Error(`${path} is not a file`);
  if (!['.html', '.htm'].includes(extname(absolute).toLowerCase())) throw new Error(`${basename(absolute)} is not an .html file`);
  const real = realpathSync(absolute);
  if (lstatSync(real).size > MAX_BYTES) throw new Error(`${basename(absolute)} is larger than ${MAX_BYTES / 1024 / 1024} MB`);
  return readFileSync(real, 'utf8');
}

export function formatReport(file, report) {
  const lines = report.problems.map((p) => `${file}:${p.line}  ${p.level}  ${p.message}`);
  const counts = ['error', 'warning', 'note'].map((level) => `${report.problems.filter((p) => p.level === level).length} ${level}s`).join(', ');
  lines.push(`${counts}; own CSS: ${report.ownCss.styleLines} lines in style elements, ${report.ownCss.styleAttributes} style attributes; checked against Ristrel ${report.version}`);
  return lines.join('\n');
}
