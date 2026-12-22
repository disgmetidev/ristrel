#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { scan, usedClasses, utilityCss } from './utilities.js';

const usage = 'Usage: ristrel utilities <file or directory...> [--out <file>]';

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' } } });
  const [command, ...paths] = positionals;
  if (command !== 'utilities' || paths.length === 0) throw new Error(usage);

  const tokens = JSON.parse(readFileSync(new URL('../tokens/tokens.json', import.meta.url), 'utf8'));
  const { text, files, skipped } = scan(paths);
  const names = usedClasses(text, tokens);
  const css = utilityCss(tokens, names);
  if (values.out) writeFileSync(values.out, css);
  else process.stdout.write(css);
  for (const path of skipped) console.error(`skipped (over the size or file limit): ${path}`);
  console.error(`${names.length} utilities from ${files} files`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
