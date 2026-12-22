// Lists the rl- classes and data-rl- attributes a page uses that no published stylesheet defines.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const dist = resolve(import.meta.dirname, '../../packages/ristrel/dist');
const css = readdirSync(dist).filter((f) => f.endsWith('.min.css')).map((f) => readFileSync(resolve(dist, f), 'utf8')).join('\n');
const known = new Set([...css.matchAll(/\.(rl-[a-z0-9-]+)/g)].map((m) => m[1]));
const attrs = new Set([...css.matchAll(/\[(data-rl-[a-z0-9-]+)/g)].map((m) => m[1]));
for (const file of process.argv.slice(2)) {
  const html = readFileSync(file, 'utf8');
  const classes = [...new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith('rl-')))];
  const used = [...new Set([...html.matchAll(/\b(data-rl-[a-z0-9-]+)=/g)].map((m) => m[1]))];
  console.log(file.split(/[\\/]/).pop(), 'classes', classes.length, 'unknown', classes.filter((c) => !known.has(c)), '| attributes', used.length, 'unknown', used.filter((a) => !attrs.has(a)));
  const never = ['rl-pill', 'rl-badge', 'rl-rating', 'rl-nav', 'rl-group', 'rl-section', 'rl-sidebar'].filter((c) => !classes.includes(c));
  console.log('  existing, unused:', never.map((c) => c + (known.has(c) ? '' : '(not in css)')).join(' '));
}
