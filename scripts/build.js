// Turns tokens and CSS sources into the published files. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { writeTables } from './files.js';
import { writeLlms } from './llms.js';
import { writeUtilitiesDoc } from './utilities-doc.js';
import { writeStarter } from './starter.js';
import { STATIC_UTILITIES, utilityCss } from '../packages/ristrel/cli/utilities.js';
import { loadThemes, themeCss } from './themes.js';

const pkg = new URL('../packages/ristrel/', import.meta.url);
const read = (path) => readFileSync(new URL(path, pkg), 'utf8').replaceAll('\r\n', '\n');
export const sources = ['base', 'layout', 'components/button', 'components/form', 'components/dialog', 'components/popover', 'components/accordion', 'components/tabs', 'components/table', 'components/notice', 'components/skip', 'components/trail', 'components/progress', 'components/nav', 'components/code', 'components/range', 'components/group', 'components/float', 'components/helpers']
  .map((name) => `css/${name}.css`);

// Files that ship next to the core stylesheet and are imported on their own. The core file does not contain them.
export const optionalSources = ['css/primitives.css', 'css/labels.css', 'css/surfaces.css', 'css/overlay.css', 'css/patterns.css', 'css/extras.css', 'css/screens.css', 'css/motion.css', 'css/themes.css'];

export function tokenCss(tokens) {
  const { palette, color, overlay, ...scales } = tokens;
  const swatch = (name) => `var(--rl-color-${name})`;
  const lines = [
    ...Object.entries(palette).map(([name, value]) => `--rl-color-${name}: ${value};`),
    ...Object.entries(color).map(([name, [light, dark]]) => `--rl-${name}: light-dark(${swatch(light)}, ${swatch(dark)});`),
    ...Object.entries(overlay).map(([name, value]) => `--rl-${name}: ${value};`),
    ...Object.entries(scales).flatMap(([group, values]) => Object.entries(values).map(([name, value]) => `--rl-${group}-${name}: ${value};`)),
  ];
  return `@layer rl.tokens {
  :root {
    ${lines.join('\n    ')}
  }
  @media (prefers-contrast: more) { :root { --rl-ink-soft: var(--rl-ink); --rl-edge-thin: 2px; --rl-edge-base: 3px; --rl-edge-field: 2px; --rl-edge-strong: 5px; } }
  @media (prefers-reduced-motion: reduce) { :root { --rl-duration-state: 0s; } }
}
`;
}

// Safe for these sources: they contain no strings with braces, semicolons or commas.
const minify = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/ ?([{};,]) ?/g, '$1')
  .replace(/: /g, ':')
  .replace(/;}/g, '}')
  .trim();

// Node 18 cannot require() an ES module, so CommonJS gets one file made from the same sources.
// Each module keeps its own scope, because two of them declare a counter with the same name.
function commonJs() {
  const modules = ['invokers', 'tabs', 'validation', 'scroll', 'toast'].map((name) => {
    const source = read(`behavior/${name}.js`);
    const exported = [...source.matchAll(/^export function (\w+)/gm)].map((match) => match[1]).join(', ');
    return `const { ${exported} } = (() => {\n${source.replace(/^export function/gm, 'function')}\nreturn { ${exported} };\n})();\n`;
  });
  const index = read('behavior/index.js').replace(/^(import|export \{).*\n/gm, '').replace(/^export function/gm, 'function');
  return `'use strict';\n${modules.join('')}${index}\nmodule.exports = { init, initTabs, initValidation, initInvokers, initScroll, toast };\n`;
}

export function build() {
  // css/themes.css is generated from tokens/themes.json before the optional files are read.
  writeFileSync(new URL('css/themes.css', pkg), themeCss(loadThemes()));
  const tokens = JSON.parse(read('tokens/tokens.json'));
  const hidden = '@layer rl.utilities {\n  [hidden]:not([hidden="until-found"]) { display: none; }\n}\n';
  const core = ['@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities;\n', tokenCss(tokens), ...sources.map(read), hidden].join('\n');
  const all = utilityCss(tokens, STATIC_UTILITIES);
  // dist is rebuilt whole, so a file left by an older build never reaches the package.
  rmSync(new URL('dist/', pkg), { recursive: true, force: true });
  mkdirSync(new URL('dist/', pkg), { recursive: true });
  const write = (name, css) => writeFileSync(new URL(`dist/${name}`, pkg), css);
  const order = '@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities;\n';
  write('ristrel.css', core);
  for (const source of optionalSources) {
    const name = `ristrel-${source.match(/css\/(.+)\.css/)[1]}`;
    const text = [order, read(source)].join('\n');
    write(`${name}.css`, text);
    write(`${name}.min.css`, minify(text));
  }
  write('ristrel.min.css', minify(core));
  // One link for the core and the five optional files: the core, then each optional file without its own copy of the layer order.
  const statement = minify(order);
  const parts = optionalSources.map((source) => minify([order, read(source)].join('\n')));
  for (const part of parts) if (!part.startsWith(statement)) throw new Error('an optional file does not start with the layer order');
  write('ristrel-all.min.css', minify(core) + parts.map((part) => part.slice(statement.length)).join('') + minify(all));
  write('behavior.cjs', commonJs());
  // TypeScript 7 rejects a side-effect import of a path without declarations.
  write('css.d.ts', 'export {};\n');
  write('ristrel-utilities.min.css', minify(`@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities;\n${all}`));
  writeTables();
  writeUtilitiesDoc();
  writeStarter();
  writeLlms();
}

build();
