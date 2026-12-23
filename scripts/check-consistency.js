// Fails on values written outside the tokens and on names outside the shared vocabulary.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sources, tokenCss } from './build.js';
import { tokens } from './contrast.js';

const DATA_ATTRIBUTES = new Set(['data-rl-emphasis', 'data-rl-tone', 'data-rl-size', 'data-rl-theme', 'data-rl-tabs', 'data-rl-side', 'data-rl-columns', 'data-rl-wide', 'data-rl-weights', 'data-rl-span', 'data-rl-ratio', 'data-rl-level', 'data-rl-featured', 'data-rl-orphan', 'data-rl-reveal']);
const rules = [
  [/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch|lab)a?\(/i, 'color written by hand'],
  [/font-size:(?!\s*var\()/i, 'font size written by hand'],
  [/(transition|animation)[^;{}]*(?<![\w-])\d*\.?\d+m?s\b/i, 'duration written by hand'],
  [/z-index:(?!\s*var\()/i, 'z-index written by hand'],
  [/!important/i, '!important'],
  [/(?<![\w-])(margin|padding|border)-(left|right)\b|(?<![\w-])(left|right|width|height)\s*:/i, 'physical property'],
  [/\.(is|has)-[a-z]|\.rl-[a-z-]*(active|disabled|invalid|selected|current|open)\b/i, 'state expressed as a class'],
];

export function checkSource(css, defined) {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@layer[^{;]*/g, '@layer');
  const problems = rules.filter(([pattern]) => pattern.test(code)).map(([, name]) => name);
  for (const [, name] of code.matchAll(/(data-[a-z-]+)/g)) if (!DATA_ATTRIBUTES.has(name)) problems.push(`unknown attribute ${name}`);
  // Class names appear only in selectors, which end at "{".
  for (const [selector] of code.matchAll(/[^{};]+(?=\{)/g)) {
    for (const [, name] of selector.matchAll(/\.([a-z][\w-]*)/gi)) if (!name.startsWith('rl-')) problems.push(`class without prefix .${name}`);
  }
  // A reference with a default is a hook; scripts/variables.js checks those.
  for (const [, name] of code.matchAll(/var\((--[\w-]+)\s*\)/g)) if (!defined.has(name)) problems.push(`undefined property ${name}`);
  // Accent means link, focus, primary and current: only the hooks for those may default to it.
  for (const [, hook] of code.matchAll(/var\((--[\w-]+),\s*(?:var\(--rl-focus-color,\s*)?var\(--rl-accent\)/g)) {
    if (!/(link|focus|selected|mark|choice|quiet|chart|progress)/.test(hook)) problems.push('accent outside link, focus, primary and current');
  }
  return problems;
}

export function checkAll() {
  const files = sources.map((path) => [path, readFileSync(new URL(`../packages/ristrel/${path}`, import.meta.url), 'utf8')]);
  const declarations = [tokenCss(tokens()), ...files.map(([, css]) => css)].join('\n');
  const defined = new Set([...declarations.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  return files.flatMap(([path, css]) => checkSource(css, defined).map((problem) => `${path}: ${problem}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkAll();
  console.log(problems.length ? problems.join('\n') : 'consistent');
  process.exitCode = problems.length ? 1 : 0;
}
