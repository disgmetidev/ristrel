// Turns tokens and CSS sources into the published files. No dependencies.
import { readFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { writeText } from './write.js';
import { writeTables } from './files.js';
import { writeLlms } from './llms.js';
import { writeUtilitiesDoc } from './utilities-doc.js';
import { writeReadme } from './readme.js';
import { writeStarter } from './starter.js';
import { STATIC_UTILITIES, utilityCss } from '../packages/ristrel/cli/utilities.js';
import { loadThemes, themeCss } from './themes.js';
import { columnsCss } from './columns.js';

const pkg = new URL('../packages/ristrel/', import.meta.url);
const read = (path) => readFileSync(new URL(path, pkg), 'utf8').replaceAll('\r\n', '\n');
export const sources = ['base', 'layout', 'components/button', 'components/form', 'components/dialog', 'components/popover', 'components/accordion', 'components/tabs', 'components/table', 'components/notice', 'components/skip', 'components/trail', 'components/progress', 'components/nav', 'components/code', 'components/range', 'components/group', 'components/float', 'components/helpers']
  .map((name) => `css/${name}.css`);

// Files that ship next to the core stylesheet and are imported on their own. The core file does not contain them.
export const optionalSources = ['css/primitives.css', 'css/columns.css', 'css/labels.css', 'css/surfaces.css', 'css/overlay.css', 'css/patterns.css', 'css/extras.css', 'css/screens.css', 'css/interactive.css', 'css/motion.css', 'css/content.css', 'css/stage.css', 'css/motion-scroll.css', 'css/apps.css', 'css/themes.css'];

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
  .replace(/ > /g, '>')
  .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3')
  .replace(/(?<=[\s:,(-])0\.(?=\d)/g, '.')
  .trim();

// The modules of behavior/, the one the others import first.
export const MODULES = ['emit', 'invokers', 'tabs', 'validation', 'scroll', 'toast', 'events', 'menu', 'tooltip', 'carousel', 'spy', 'collapse', 'dismiss', 'theme', 'methods'];

// Node 18 cannot require() an ES module, so CommonJS gets one file made from the same sources.
// Each module keeps its own scope, because two of them declare a counter with the same name.
function commonJs() {
  const modules = MODULES.map((name) => {
    const source = read(`behavior/${name}.js`).replace(/^import .*\n/gm, '');
    const exported = [...source.matchAll(/^export function (\w+)/gm)].map((match) => match[1]).join(', ');
    return `const { ${exported} } = (() => {\n${source.replace(/^export function/gm, 'function')}\nreturn { ${exported} };\n})();\n`;
  });
  const source = read('behavior/index.js');
  const names = source.match(/^export \{ (.*) \};$/m)[1];
  const index = source.replace(/^(import|export \{).*\n/gm, '').replace(/^export function/gm, 'function');
  return `'use strict';\n${modules.join('')}${index}\nmodule.exports = { init, ${names} };\n`;
}

export function build() {
  // css/themes.css is generated from tokens/themes.json before the optional files are read.
  writeText(new URL('css/themes.css', pkg), themeCss(loadThemes()));
  writeText(new URL('css/columns.css', pkg), columnsCss());
  const tokens = JSON.parse(read('tokens/tokens.json'));
  const hidden = '@layer rl.utilities {\n  [hidden]:not([hidden="until-found"]) { display: none; }\n}\n';
  const core = ['@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities;\n', tokenCss(tokens), ...sources.map(read), hidden].join('\n');
  const all = utilityCss(tokens, STATIC_UTILITIES);
  // Files are written over and not deleted first: Windows can still list a deleted file, and the build would take it for a current one.
  const written = new Set();
  mkdirSync(new URL('dist/', pkg), { recursive: true });
  const write = (name, css) => { written.add(name); writeText(new URL(`dist/${name}`, pkg), css); };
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
  // A file left by an older build never reaches the package.
  for (const name of readdirSync(new URL('dist/', pkg))) if (!written.has(name)) rmSync(new URL(`dist/${name}`, pkg), { recursive: true, force: true });
  writeTables();
  writeUtilitiesDoc();
  writeStarter();
  writeReadme();
  writeLlms();
}

build();
