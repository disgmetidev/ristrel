#!/usr/bin/env node
// ristrel-icons sprite: writes a sprite with only the icons that a project uses.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve as absolute } from 'node:path';
import { resolve, sprite } from '../src/sprite.js';

const HELP = `Usage: ristrel-icons sprite [files or folders] [--icons name,name] [--out sprite.svg]

Looks for sprite references such as sprite.svg#cart in the files, and writes a sprite with those icons.
  --icons   more names, separated by commas; aliases and names such as star-solid work
  --out     the file to write; without it the sprite goes to the standard output
A folder is read with its subfolders, except node_modules and names that start with a dot.`;
const READ = new Set(['.html', '.htm', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.php', '.md', '.mdx']);
const stop = (text) => { console.error(text); process.exit(1); };

const words = process.argv.slice(2);
if (!words.length || words.includes('--help') || words.includes('-h')) { console.log(HELP); process.exit(words.length ? 0 : 1); }
if (words.shift() !== 'sprite') stop(HELP);
const paths = [], names = [];
let out;
while (words.length) {
  const word = words.shift();
  if (word === '--icons' || word === '--out') {
    const value = words.shift();
    if (!value || value.startsWith('--')) stop(`${word} needs a value`);
    if (word === '--out') out = value; else names.push(...value.split(',').map((n) => n.trim()).filter(Boolean));
  } else if (word.startsWith('--')) stop(`Unknown option ${word}`);
  else paths.push(word);
}
if (!paths.length && !names.length) stop('Give at least one file, one folder or --icons.');

const files = [];
const walk = (path) => {
  let info;
  try { info = statSync(path); } catch { stop(`Not found: ${path}`); }
  if (!info.isDirectory()) { files.push(path); return; }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    if (entry.isDirectory() || READ.has(extname(entry.name).toLowerCase())) walk(join(path, entry.name));
  }
};
paths.forEach(walk);

const data = JSON.parse(readFileSync(new URL('../dist/icons.json', import.meta.url), 'utf8'));
const used = new Map();
const add = (id) => { const found = resolve(data, id); if (found) used.set(id, { id, path: found.path, solid: found.solid }); return found; };
const unknown = names.filter((n) => !add(n));
if (unknown.length) stop(`No icon called ${unknown.join(', ')}`);
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const [, id] of text.matchAll(/\.svg#([a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-])/g)) if (!add(id)) console.error(`${file}: ${id} is not in the set, left out`);
  // A sprite that is written in the page is used without a file name.
  for (const [, id] of text.matchAll(/<use\s[^>]*href=["']#([a-z0-9]+(?:-[a-z0-9]+)*)["']/g)) add(id);
}
if (!used.size) stop(`No icon found in ${files.length} files.`);

const result = sprite([...used.values()].sort((a, b) => (a.id < b.id ? -1 : 1)));
if (out) {
  mkdirSync(dirname(absolute(out)), { recursive: true });
  writeFileSync(out, result);
  console.error(`${used.size} icons, ${Buffer.byteLength(result)} bytes, ${out}`);
} else process.stdout.write(result);
