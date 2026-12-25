// Reads the set: src/set/<category>.txt has a line for each icon, name | drawing | tags | aliases | version that added it.
// src/parts.txt has the pieces that several icons share, src/solid.txt the solid variants, src/former.json the names of before 0.3.0.
import { readFileSync, readdirSync } from 'node:fs';
import { draw, write } from './shapes.js';
import { solid } from './solid.js';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const rows = (file) => read(file).split('\n').filter((line) => line.trim() && !line.startsWith('#')).map((line) => line.split('|').map((part) => part.trim()));
const words = (text) => (text ? text.split(',').map((word) => word.trim()).filter(Boolean) : []);

export const CATEGORIES = [
  ['ui', 'Interface'], ['arrows', 'Arrows and directions'], ['status', 'Status and feedback'], ['account', 'Account and security'],
  ['files', 'Files'], ['text', 'Text editing'], ['data', 'Charts and data'], ['code', 'Development'], ['comms', 'Communication'],
  ['commerce', 'Commerce and payments'], ['shipping', 'Shipping'], ['time', 'Time and calendar'], ['media', 'Media'],
  ['devices', 'Devices'], ['maps', 'Maps and places'], ['weather', 'Weather and nature'], ['games', 'Games'],
].map(([id, label]) => ({ id, label }));

export const former = JSON.parse(read('former.json'));
export const exportName = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()) + 'Icon';

export function load() {
  const files = readdirSync(new URL('set/', import.meta.url)).map((file) => file.replace('.txt', ''));
  for (const id of files) if (!CATEGORIES.some((c) => c.id === id)) throw new Error(`${id}.txt is not a category of src/set.js`);
  const lines = CATEGORIES.flatMap(({ id }) => rows(`set/${id}.txt`).map(([name, drawing, tags, aliases, since]) => ({ name, category: id, drawing, tags: words(tags), aliases: words(aliases), since })));
  const drawings = new Map([...rows('parts.txt'), ...lines.map((i) => [i.name, i.drawing])]);
  const find = (name) => { if (!drawings.has(name)) throw new Error(`no drawing called ${name}`); return drawings.get(name); };
  const solids = new Map(rows('solid.txt').map(([name, silhouette, marks]) => [name, [silhouette, marks]]));
  return lines.map(({ drawing, ...icon }) => {
    const shapes = draw(drawing, find);
    const filled = solids.has(icon.name) ? solid(...solids.get(icon.name), find) : null;
    return { ...icon, shapes, path: write(shapes), ...(filled ? { solidShapes: filled, solid: write(filled) } : {}) };
  });
}
