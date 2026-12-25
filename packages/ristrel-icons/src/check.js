// The rules of ICON-DESIGN.md that can be measured. check() returns the problems of a set, one line each.
import { balance, box, clearance, raster } from './measure.js';

export const STROKE = 1.5;
export const RULES = {
  low: 3, high: 21, slack: 0.15,  // center lines stay between 3 and 21
  gap: 2.25,                      // between two parts that do not touch
  offBox: 1, offInk: 3,           // center of the box and of the ink, from 12,12
  ink: [0.03, 0.3],               // share of the 24 by 24 square
  apart: 3,                       // pixels of ink that differ between two icons at 16 px
  bytes: 800,                     // path data of an outline icon
};
// Icons that keep the place of another one, so nothing moves when one replaces the other.
const ANCHORED = new Set(['volume-low']);

/** Pixels of ink that differ between two rasters. */
export const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0);

/** Every pair of icons whose ink at 16 px differs by less than limit, closest first. */
export function closest(icons, limit = RULES.apart) {
  const rasters = icons.map((i) => raster(i.shapes, 16, STROKE)), out = [];
  for (let i = 0; i < icons.length; i++) for (let j = i + 1; j < icons.length; j++) {
    const d = difference(rasters[i], rasters[j]);
    if (d < limit) out.push({ a: icons[i].name, b: icons[j].name, pixels: d });
  }
  return out.sort((x, y) => x.pixels - y.pixels);
}

/** Names and words: every name, alias and former name leads to one icon. */
export function checkNames(icons, former = {}) {
  const problems = [], taken = new Map();
  const take = (word, owner) => {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(word)) problems.push(`${owner}: ${word} is not kebab-case`);
    if (taken.has(word)) problems.push(`${owner}: ${word} already leads to ${taken.get(word)}`);
    taken.set(word, owner);
  };
  for (const i of icons) take(i.name, i.name);
  for (const i of icons) if (i.solid) take(`${i.name}-solid`, i.name);
  for (const [old, [name, variant]] of Object.entries(former)) {
    take(old, name);
    const icon = icons.find((i) => i.name === name);
    if (!icon || (variant === 'solid' && !icon.solid)) problems.push(`${old}: leads to ${name} ${variant}, which is not in the set`);
  }
  for (const i of icons) {
    for (const alias of i.aliases) take(alias, i.name);
    if (i.tags.length < 2) problems.push(`${i.name}: fewer than two tags`);
    if (new Set(i.tags).size !== i.tags.length) problems.push(`${i.name}: a tag is repeated`);
    if (!/^\d+\.\d+\.\d+$/.test(i.since ?? '')) problems.push(`${i.name}: no version`);
  }
  return problems;
}

export function checkDrawing({ name, shapes, path }) {
  const problems = [], fail = (text) => problems.push(`${name}: ${text}`);
  const limits = box(shapes), { x, y, ink } = balance(shapes, STROKE), gap = clearance(shapes);
  if (limits.some((v) => v < RULES.low - RULES.slack || v > RULES.high + RULES.slack)) fail(`center lines from ${limits.map((v) => v.toFixed(2)).join(', ')}, outside ${RULES.low} to ${RULES.high}`);
  if (gap < RULES.gap) fail(`${gap.toFixed(2)} units between two parts, under ${RULES.gap}`);
  if (!ANCHORED.has(name) && Math.hypot((limits[0] + limits[2]) / 2 - 12, (limits[1] + limits[3]) / 2 - 12) > RULES.offBox) fail('the box is off center');
  if (Math.hypot(x - 12, y - 12) > RULES.offInk) fail('the ink is off center');
  if (ink < RULES.ink[0] || ink > RULES.ink[1]) fail(`covers ${ink.toFixed(3)} of the square`);
  if (path.length > RULES.bytes) fail(`${path.length} bytes of path data`);
  return problems;
}

export const check = (icons, former) => [...checkNames(icons, former), ...icons.flatMap(checkDrawing), ...closest(icons).map(({ a, b, pixels }) => `${a} and ${b}: ${pixels.toFixed(1)} px apart at 16 px`)];
