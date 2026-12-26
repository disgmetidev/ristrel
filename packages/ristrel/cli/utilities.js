import { readdirSync, readFileSync, lstatSync } from 'node:fs';
import { extname, join } from 'node:path';

const EXTENSIONS = new Set(['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.md']);
const MAX_FILE_BYTES = 1024 * 1024;
const MAX_FILES = 5000;

// The static file ships these, the ones the examples use. The CLI writes any utility a project uses.
const SIZES = { sm: '36rem', md: '48rem', lg: '64rem' };
// A utility that applies only above or below a viewport width. The viewport is used, not a container, so the class means the same everywhere.
export const MEDIA = {};
for (const [size, width] of Object.entries(SIZES)) {
  MEDIA[`rl-hide-${size}-up`] = `(min-width: ${width})`;
  MEDIA[`rl-hide-${size}-down`] = `(max-width: calc(${width} - 0.01rem))`;
}
export const STATIC_UTILITIES = [
  ...[1, 2, 3, 4, 6, 8].flatMap((n) => [`rl-gap-${n}`, `rl-mbs-${n}`, `rl-mbe-${n}`, `rl-p-${n}`, `rl-px-${n}`, `rl-py-${n}`]),
  'rl-mis-auto', 'rl-mie-auto', 'rl-mx-auto', 'rl-gap-0', 'rl-mbs-0',
  'rl-align-start', 'rl-align-center', 'rl-align-end', 'rl-text-sm', 'rl-text-lg', 'rl-muted',
  'rl-d-none', 'rl-d-block', 'rl-d-flex', 'rl-d-grid', 'rl-flex-wrap', 'rl-flex-column', 'rl-flex-grow',
  'rl-justify-start', 'rl-justify-center', 'rl-justify-end', 'rl-justify-between', 'rl-items-start', 'rl-items-center', 'rl-items-end',
  'rl-visually-hidden', 'rl-sticky-top', ...Object.keys(MEDIA),
];

// Class name to declaration, derived from the tokens so the scales cannot drift.
// CATEGORIES names the group each class belongs to; the documentation pages follow it.
export const CATEGORIES = ['Spacing', 'Text', 'Display', 'Flex', 'Float', 'Sizing', 'Borders', 'Shadows', 'Opacity', 'Overflow', 'Position', 'Interactions', 'Object fit', 'Vertical align', 'Visibility', 'Z-index', 'Colors', 'Background'];

const FIXED = {
  Display: { 'rl-d-block': 'display: block', 'rl-d-inline': 'display: inline', 'rl-d-inline-block': 'display: inline-block', 'rl-d-flex': 'display: flex', 'rl-d-inline-flex': 'display: inline-flex', 'rl-d-grid': 'display: grid', 'rl-d-none': 'display: none' },
  Flex: {
    'rl-flex-row': 'flex-direction: row', 'rl-flex-column': 'flex-direction: column', 'rl-flex-wrap': 'flex-wrap: wrap', 'rl-flex-nowrap': 'flex-wrap: nowrap',
    'rl-flex-grow': 'flex-grow: 1', 'rl-flex-none': 'flex: none',
    'rl-justify-start': 'justify-content: flex-start', 'rl-justify-center': 'justify-content: center', 'rl-justify-end': 'justify-content: flex-end', 'rl-justify-between': 'justify-content: space-between',
    'rl-items-start': 'align-items: flex-start', 'rl-items-center': 'align-items: center', 'rl-items-end': 'align-items: flex-end', 'rl-items-stretch': 'align-items: stretch',
  },
  Float: { 'rl-float-start': 'float: inline-start', 'rl-float-end': 'float: inline-end', 'rl-float-none': 'float: none' },
  Sizing: { 'rl-w-full': 'inline-size: 100%', 'rl-w-auto': 'inline-size: auto', 'rl-h-full': 'block-size: 100%', 'rl-h-auto': 'block-size: auto', 'rl-min-w-0': 'min-inline-size: 0', 'rl-max-w-prose': 'max-inline-size: var(--rl-measure-prose)', 'rl-max-w-field': 'max-inline-size: var(--rl-measure-field)' },
  Borders: {
    'rl-border': 'border: var(--rl-edge-thin) solid var(--rl-line)', 'rl-border-0': 'border: 0',
    'rl-border-block-start': 'border-block-start: var(--rl-edge-thin) solid var(--rl-line)', 'rl-border-block-end': 'border-block-end: var(--rl-edge-thin) solid var(--rl-line)',
    'rl-border-inline-start': 'border-inline-start: var(--rl-edge-thin) solid var(--rl-line)', 'rl-border-inline-end': 'border-inline-end: var(--rl-edge-thin) solid var(--rl-line)',
    'rl-rounded-none': 'border-radius: var(--rl-radius-none)', 'rl-rounded-soft': 'border-radius: var(--rl-radius-soft)',
  },
  Shadows: { 'rl-shadow': 'box-shadow: 0 var(--rl-edge-base) 0 var(--rl-line)', 'rl-shadow-none': 'box-shadow: none' },
  Opacity: { 'rl-opacity-0': 'opacity: 0', 'rl-opacity-50': 'opacity: 0.5', 'rl-opacity-100': 'opacity: 1' },
  Overflow: { 'rl-overflow-auto': 'overflow: auto', 'rl-overflow-hidden': 'overflow: hidden', 'rl-overflow-visible': 'overflow: visible', 'rl-overflow-x-auto': 'overflow-x: auto' },
  Position: { 'rl-position-static': 'position: static', 'rl-position-relative': 'position: relative', 'rl-position-absolute': 'position: absolute', 'rl-position-sticky': 'position: sticky', 'rl-sticky-top': 'position: sticky; inset-block-start: 0; z-index: var(--rl-header-layer, 10)', 'rl-inset-0': 'inset: 0' },
  Interactions: { 'rl-pointer-none': 'pointer-events: none', 'rl-pointer-auto': 'pointer-events: auto', 'rl-select-none': 'user-select: none', 'rl-select-all': 'user-select: all', 'rl-cursor-pointer': 'cursor: pointer' },
  'Object fit': { 'rl-fit-cover': 'object-fit: cover', 'rl-fit-contain': 'object-fit: contain', 'rl-fit-fill': 'object-fit: fill', 'rl-fit-none': 'object-fit: none' },
  'Vertical align': { 'rl-valign-baseline': 'vertical-align: baseline', 'rl-valign-top': 'vertical-align: top', 'rl-valign-middle': 'vertical-align: middle', 'rl-valign-bottom': 'vertical-align: bottom' },
  Visibility: { 'rl-visible': 'visibility: visible', 'rl-invisible': 'visibility: hidden' },
  'Z-index': { 'rl-z-auto': 'z-index: auto', 'rl-z-skip': 'z-index: var(--rl-layer-skip)' },
  Colors: { 'rl-text-ink': 'color: var(--rl-ink)', 'rl-text-alert': 'color: var(--rl-alert)' },
  Background: { 'rl-bg-ground': 'background-color: var(--rl-ground)', 'rl-bg-plane': 'background-color: var(--rl-plane)', 'rl-bg-raised': 'background-color: var(--rl-raised)' },
};

export function categorized(tokens) {
  const list = new Map();
  const put = (category, name, declaration) => list.set(name, { category, declaration });
  for (const step of ['0', ...Object.keys(tokens.space)]) {
    const value = step === '0' ? '0' : `var(--rl-space-${step})`;
    put('Spacing', `rl-gap-${step}`, `gap: ${value}`);
    put('Spacing', `rl-mbs-${step}`, `margin-block-start: ${value}`);
    put('Spacing', `rl-p-${step}`, `padding: ${value}`);
  }
  for (const size of Object.keys(tokens.text)) put('Text', `rl-text-${size}`, `font-size: var(--rl-text-${size})`);
  for (const side of ['start', 'center', 'end']) put('Text', `rl-align-${side}`, `text-align: ${side}`);
  put('Spacing', 'rl-mis-auto', 'margin-inline-start: auto'); put('Spacing', 'rl-mie-auto', 'margin-inline-end: auto'); put('Spacing', 'rl-mx-auto', 'margin-inline: auto');
  for (const [name, query] of Object.entries(MEDIA)) put('Visibility', name, 'display: none');
  put('Colors', 'rl-muted', 'color: var(--rl-ink-soft)');
  put('Visibility', 'rl-visually-hidden', 'position: absolute; inset-inline-start: 0; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap');
  for (const step of Object.keys(tokens.space)) {
    put('Spacing', `rl-mis-${step}`, `margin-inline-start: var(--rl-space-${step})`);
    put('Spacing', `rl-mie-${step}`, `margin-inline-end: var(--rl-space-${step})`);
    put('Spacing', `rl-gap-x-${step}`, `column-gap: var(--rl-space-${step})`);
    put('Spacing', `rl-gap-y-${step}`, `row-gap: var(--rl-space-${step})`);
    put('Spacing', `rl-mbe-${step}`, `margin-block-end: var(--rl-space-${step})`);
    put('Spacing', `rl-px-${step}`, `padding-inline: var(--rl-space-${step})`);
    put('Spacing', `rl-py-${step}`, `padding-block: var(--rl-space-${step})`);
  }
  for (const weight of Object.keys(tokens.weight)) put('Text', `rl-weight-${weight}`, `font-weight: var(--rl-weight-${weight})`);
  for (const leading of Object.keys(tokens.leading)) put('Text', `rl-leading-${leading}`, `line-height: var(--rl-leading-${leading})`);
  put('Text', 'rl-text-nowrap', 'white-space: nowrap');
  put('Text', 'rl-text-break', 'overflow-wrap: anywhere');
  for (const [category, entries] of Object.entries(FIXED)) for (const [name, declaration] of Object.entries(entries)) put(category, name, declaration);
  return list;
}

// rl-md-p-4 is rl-p-4 from 48rem of window up: every utility has one name for each size. They come after the plain ones, smallest first.
const RESPONSIVE = /^rl-(sm|md|lg)-(.+)$/;
const mediaOf = (name) => MEDIA[name] ?? (RESPONSIVE.test(name) ? `(min-width: ${SIZES[name.match(RESPONSIVE)[1]]})` : null);
export function utilities(tokens) {
  const plain = [...categorized(tokens)].map(([name, { declaration }]) => [name, declaration]);
  const sized = Object.keys(SIZES).flatMap((size) => plain.filter(([name]) => !MEDIA[name]).map(([name, declaration]) => [name.replace('rl-', `rl-${size}-`), declaration]));
  return new Map([...plain, ...sized]);
}

export function usedClasses(text, tokens) {
  const found = new Set(text.match(/(?<![\w-])rl-[a-z0-9-]+/g));
  return [...utilities(tokens).keys()].filter((name) => found.has(name));
}

export function utilityCss(tokens, names) {
  const list = utilities(tokens);
  const rules = names.map((name) => mediaOf(name) ? `  @media ${mediaOf(name)} { .${name} { ${list.get(name)}; } }` : `  .${name} { ${list.get(name)}; }`);
  return `@layer rl.utilities {\n${rules.join('\n')}\n}\n`;
}

// Reads text only. Symbolic links are not followed.
export function scan(paths) {
  const texts = [];
  const skipped = [];
  const queue = [...paths];
  while (queue.length) {
    const path = queue.pop();
    const stats = lstatSync(path);
    if (stats.isDirectory()) {
      const names = readdirSync(path).filter((name) => name !== 'node_modules' && !name.startsWith('.'));
      queue.push(...names.map((name) => join(path, name)));
    } else if (stats.isFile() && EXTENSIONS.has(extname(path).toLowerCase())) {
      if (stats.size > MAX_FILE_BYTES || texts.length >= MAX_FILES) skipped.push(path);
      else texts.push(readFileSync(path, 'utf8'));
    }
  }
  return { text: texts.join('\n'), files: texts.length, skipped };
}
