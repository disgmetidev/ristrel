// Checks that a recipe is only the package: node scripts/recipes-check.mjs
//   1. one stylesheet, from the CDN, at the version of the package; scripts from the CDN or the demonstration script;
//   2. no style element, no style attribute, no local CSS.
// After a publication: node scripts/recipes-check.mjs --published
//   3. the CDN answers every address the recipes use, and each file is the one of this build, byte by byte.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { CDN } from './recipes-local.mjs';

const dir = new URL('../docs/recipes/', import.meta.url);
const SHEET = `${CDN}dist/ristrel-all.min.css`;
const HOST = /https:\/\/cdn\.jsdelivr\.net\/[^\s'"`)]+/g;

// The problems of one page, as text.
export function problems(html) {
  const found = [];
  const add = (condition, text) => { if (condition) found.push(text); };
  const text = html.replace(/<!--[\s\S]*?-->/g, '');
  add(/<style[\s>]/i.test(text), 'has a style element');
  add(/\sstyle\s*=/i.test(text.replace(/>[^<]*</g, '><')), 'has a style attribute');
  const sheets = [...text.matchAll(/<link\b[^>]*rel="?stylesheet"?[^>]*>/gi)].map(([tag]) => tag.match(/href="([^"]+)"/)?.[1]);
  add(sheets.length !== 1, `loads ${sheets.length} stylesheets, not one`);
  for (const sheet of sheets) add(sheet !== SHEET, `loads ${sheet}, not ${SHEET}`);
  for (const [address] of text.matchAll(HOST)) add(!address.startsWith(CDN), `uses ${address}, which is not ${CDN}`);
  add(/@import|adoptedStyleSheets|insertRule/.test(text), 'adds styles with a script or an import');
  for (const [, src] of text.matchAll(/<script\b[^>]*src="([^"]+)"/g)) add(!['simulation.js', 'theme.js'].includes(src), `runs ${src}`);
  return found;
}

const files = readdirSync(dir).filter((name) => /\.(html|js)$/.test(name));

// Every address on the CDN the recipes use, and the modules those modules import.
export function addresses() {
  const used = new Set(files.flatMap((name) => readFileSync(new URL(name, dir), 'utf8').match(HOST) ?? []));
  for (const address of used) {
    if (!address.endsWith('.js')) continue;
    const source = readFileSync(new URL(`../packages/ristrel/${address.slice(CDN.length)}`, import.meta.url), 'utf8');
    for (const [, path] of source.matchAll(/(?:from|import)\s*\(?['"](\.[^'"]+)['"]/g)) used.add(new URL(path, address).href);
  }
  return [...used].sort();
}

async function published() {
  let bad = 0;
  for (const address of addresses()) {
    const local = readFileSync(new URL(`../packages/ristrel/${address.slice(CDN.length)}`, import.meta.url));
    const response = await fetch(address, { headers: { 'User-Agent': 'recipes-check' } }).catch((error) => ({ ok: false, status: error.message }));
    const body = response.ok ? Buffer.from(await response.arrayBuffer()) : null;
    const same = body && createHash('sha256').update(body).digest('hex') === createHash('sha256').update(local).digest('hex');
    if (!same) bad += 1;
    console.log(`${same ? 'ok  ' : 'FAIL'} ${address.slice(CDN.length)}: ${body ? `${body.length} B, ${gzipSync(body, { level: 9 }).length} B gzip, here ${local.length} B` : `status ${response.status}`}`);
  }
  return bad;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  const pages = files.filter((name) => name.endsWith('.html'));
  for (const name of pages) for (const problem of problems(readFileSync(new URL(name, dir), 'utf8'))) { bad += 1; console.log(`FAIL ${name}: ${problem}`); }
  console.log(`${pages.length} recipes read, ${bad} problems`);
  if (process.argv.includes('--published')) bad += await published();
  if (bad) process.exitCode = 1;
}
