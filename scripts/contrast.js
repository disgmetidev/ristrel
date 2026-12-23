// WCAG 2.2 contrast for every text and surface pair the components use, in both modes.
import { readFileSync } from 'node:fs';

// Semantic colors name palette entries; contrast is computed on the values.
export const tokens = () => {
  const source = JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/tokens.json', import.meta.url), 'utf8'));
  const color = Object.fromEntries(Object.entries(source.color).map(([name, pair]) => [name, pair.map((swatch) => source.palette[swatch])]));
  return { ...source, color };
};

const pairs = [
  ...['ink', 'ink-soft', 'accent', 'alert'].flatMap((text) => [[text, 'ground'], [text, 'plane'], [text, 'raised']]),
  // solid buttons: ground text on a fill
  ['on-accent', 'accent'], ['ground', 'alert'], ['ok-ink', 'ok-bg'], ['warn-ink', 'warn-bg'],
];

// The outline of a field or a button, on every surface one can stand on: 3:1.
const outlines = ['ground', 'plane', 'raised', 'raised-2'].map((surface) => ['field-edge', surface]);

const luminance = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

export function ratio(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

export function contrastFailures({ color }) {
  return ['light', 'dark'].flatMap((mode, index) => pairs
    .filter(([text, surface]) => ratio(color[text][index], color[surface][index]) < 4.5)
    .concat(outlines.filter(([line, surface]) => ratio(color[line][index], color[surface][index]) < 3))
    .map(([text, surface]) => `${mode}: ${text} on ${surface}`));
}
