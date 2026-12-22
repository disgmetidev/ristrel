// Checks every source icon against the rules of ICON-DESIGN.md and exits with 1 if one fails.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../src/icons/', import.meta.url));
const WRAPPER = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" aria-hidden="true" focusable="false">';
const MAX_BYTES = 600;
// Icons that may use other angles. Each one is a decision in ICON-DESIGN.md.
const FREE_ANGLES = new Set(['star', 'star-filled']);
// Filled icons: the same drawing as an outline icon with the path filled by the text color. Each one is a decision in ICON-DESIGN.md.
const FILLED = new Map([['star-filled', 'star']]);
const LIMIT = [3, 21]; // the center line of every stroke; with a stroke of 2 the drawing keeps a margin of 2 inside the 24 box

// Reads the absolute commands M, L, H, V and Z, the only ones the set uses, into its segments.
export function segments(d) {
  const tokens = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const out = [];
  let x = 0, y = 0, startX = 0, startY = 0, command = '';
  for (let i = 0; i < tokens.length;) {
    if (/[A-Z]/.test(tokens[i])) command = tokens[i++];
    if (command === 'Z') { out.push([x, y, startX, startY]); x = startX; y = startY; continue; }
    const next = (n) => tokens.slice(i, i += n).map(Number);
    let nx = x, ny = y;
    if (command === 'M' || command === 'L') [nx, ny] = next(2);
    else if (command === 'H') [nx] = next(1);
    else if (command === 'V') [ny] = next(1);
    else throw new Error(`command ${command}`);
    if (command === 'M') { startX = nx; startY = ny; } else out.push([x, y, nx, ny]);
    x = nx; y = ny;
    if (command === 'M') command = 'L';
  }
  return out;
}

const problems = [];
const seen = new Map();
const names = readdirSync(folder).filter((f) => f.endsWith('.svg')).sort();
for (const file of names) {
  const name = file.replace('.svg', '');
  const fail = (text) => problems.push(`${name}: ${text}`);
  const source = readFileSync(folder + file, 'utf8').trimEnd();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail('the name is not kebab-case');
  if (Buffer.byteLength(source) > MAX_BYTES + WRAPPER.length) fail(`over ${MAX_BYTES} bytes of shapes`);
  if (!source.startsWith(WRAPPER) || !source.endsWith('</svg>')) { fail('the wrapper is not the standard one'); continue; }
  const inner = source.slice(WRAPPER.length, -'</svg>'.length);
  if (/\b(id|style|class|width|height|stroke)=|\bfill=(?!"currentColor")|<script|<style|<defs|<image|href|#[0-9a-f]{3,8}\b/i.test(inner)) fail('has an id, style, class, size, color or script');
  const fill = FILLED.has(name) ? ' fill="currentColor"' : '';
  const paths = [...inner.matchAll(new RegExp(`<path${fill} d="([^"]+)"\\/>`, 'g'))];
  if (!paths.length || inner.replace(new RegExp(`<path${fill} d="[^"]+"\\/>`, 'g'), '') !== '') fail('only <path d="..."/> elements are allowed');
  let all = [];
  for (const [, d] of paths) {
    try { all = all.concat(segments(d)); } catch (error) { fail(`unreadable path: ${error.message}`); }
    if (/\d\.\d/.test(d)) fail('has a decimal coordinate');
  }
  for (const [x1, y1, x2, y2] of all) {
    const dx = x2 - x1, dy = y2 - y1;
    if (!FREE_ANGLES.has(name) && dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) fail(`segment ${x1},${y1} to ${x2},${y2} is not horizontal, vertical or at 45 degrees`);
    for (const value of [x1, y1, x2, y2]) if (value < LIMIT[0] || value > LIMIT[1]) fail(`coordinate ${value} is outside ${LIMIT.join(' to ')}`);
  }
  const hash = createHash('sha1').update(fill).update(paths.map((p) => p[1].replace(/\s+/g, ' ')).join('|')).digest('hex');
  if (seen.has(hash)) fail(`same drawing as ${seen.get(hash)}`);
  seen.set(hash, name);
}
const bytes = names.map((f) => Buffer.byteLength(readFileSync(folder + f, 'utf8')));
console.log(`${names.length} icons, ${problems.length} problems; ${Math.round(bytes.reduce((a, b) => a + b, 0) / names.length)} bytes on average, ${Math.max(...bytes)} at most`);
for (const problem of problems) console.log(problem);
if (problems.length) process.exit(1);
