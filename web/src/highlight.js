// Build-time highlighting: the text is cut into tokens when the site is built, so the pages carry no script for it.
// Classes: t-c comment, t-s string, t-k keyword, t-t tag or selector, t-a attribute, t-n number, t-f function,
// t-p property, t-v custom property. The colors are in site.css and are checked for contrast by the site tests.
import { escape } from '../lib/markdown.js';

const JS_KEYWORDS = 'import|from|export|default|const|let|var|function|return|if|else|for|of|in|new|await|async|class|extends|try|catch|throw|typeof|switch|case|break|continue|while|void';

const rules = {
  js: [
    ['c', /\/\/.*|\/\*[\s\S]*?\*\//],
    ['s', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/],
    ['k', new RegExp(`\\b(?:${JS_KEYWORDS})\\b`)],
    ['n', /\b(?:true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b/],
    ['f', /[A-Za-z_$][\w$]*(?=\()/],
    ['p', /(?<=\.)[A-Za-z_$][\w$]*/],
  ],
  css: [
    ['c', /\/\*[\s\S]*?\*\//],
    ['s', /"[^"\n]*"|'[^'\n]*'/],
    ['k', /@[\w-]+/],
    ['v', /--[\w-]+/],
    ['t', /[.#][A-Za-z_][\w-]*/],
    ['n', /#[0-9a-fA-F]{3,8}\b|(?<![\w-])-?\d*\.?\d+(?:rem|em|px|ch|ms|s|%|fr|vh|vw|deg)?(?![\w-])/],
    ['f', /[\w-]+(?=\()/],
    ['p', /(?<![\w.#:-])[a-z-]+(?=\s*:(?![^;{}]*\{))/],
  ],
  json: [
    ['p', /"(?:\\.|[^"\\\n])*"(?=\s*:)/],
    ['s', /"(?:\\.|[^"\\\n])*"/],
    ['n', /\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b/],
  ],
  sh: [
    ['c', /#.*/],
    ['s', /'[^'\n]*'|"[^"\n]*"/],
    ['k', /^(?:npm|npx|pnpm|yarn|node|git|curl\.exe|Copy-Item)\b/],
    ['p', /(?<=\s)--?[A-Za-z][\w-]*/],
  ],
};
rules.jsx = rules.js;
rules.npm = rules.sh;
rules.powershell = rules.sh;

const span = (kind, text) => `<span class="t-${kind}">${escape(text)}</span>`;

function run(code, list) {
  const all = new RegExp(list.map(([, r]) => `(${r.source})`).join('|'), 'gm');
  let out = '';
  let last = 0;
  for (const match of code.matchAll(all)) {
    const kind = list[match.slice(1).findIndex((group) => group !== undefined)][0];
    out += escape(code.slice(last, match.index)) + span(kind, match[0]);
    last = match.index + match[0].length;
  }
  return out + escape(code.slice(last));
}

// One tag: its name, then each attribute name and its quoted value.
function tag(source) {
  const m = source.match(/^(<\/?)([\w-]+)([\s\S]*?)(\/?>)$/);
  if (!m) return escape(source);
  const attributes = m[3].replace(/([^\s=\/"'>]+)|(=)|("[^"]*"|'[^']*')|(\s+|\/)/g, (all, name, equals, value) => {
    if (name) return span('a', name);
    if (value) return span('s', value);
    return escape(all);
  });
  return `${escape(m[1])}${span('t', m[2])}${attributes}${escape(m[4])}`;
}

function html(code) {
  const outer = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][^>]*>/gi;
  let out = '';
  let last = 0;
  for (const match of code.matchAll(outer)) {
    out += escape(code.slice(last, match.index));
    if (match[0].startsWith('<!--')) out += span('c', match[0]);
    else if (/^<!doctype/i.test(match[0])) out += span('k', match[0]);
    else out += tag(match[0]);
    last = match.index + match[0].length;
  }
  return out + escape(code.slice(last));
}

export function highlight(code, language) {
  if (['html', 'vue', 'svelte'].includes(language)) return html(code);
  const list = rules[language];
  return list ? run(code, list) : escape(code);
}
