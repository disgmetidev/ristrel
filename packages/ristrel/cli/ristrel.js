#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { scan, usedClasses, utilityCss } from './utilities.js';
import { checkHtml, formatReport, loadVocabulary, readInput } from './check.js';

const usage = 'Usage: ristrel utilities <file or directory...> [--out <file>]\n       ristrel check <file.html> [--json]';

function utilitiesCommand(paths, values) {
  const tokens = JSON.parse(readFileSync(new URL('../tokens/tokens.json', import.meta.url), 'utf8'));
  const { text, files, skipped } = scan(paths);
  const names = usedClasses(text, tokens);
  const css = utilityCss(tokens, names);
  if (values.out) writeFileSync(values.out, css);
  else process.stdout.write(css);
  for (const path of skipped) console.error(`skipped (over the size or file limit): ${path}`);
  console.error(`${names.length} utilities from ${files} files`);
}

// Reads one file and reports; the exit code is 1 when there is an error, so a script can stop on it. It writes nothing and opens no connection.
function checkCommand(paths, values) {
  if (paths.length !== 1) throw new Error(usage);
  const report = checkHtml(readInput(paths[0]), loadVocabulary());
  if (values.json) process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  else process.stdout.write(`${formatReport(paths[0], report)}\n`);
  if (report.problems.some((problem) => problem.level === 'error')) process.exitCode = 1;
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, json: { type: 'boolean' } } });
  const [command, ...paths] = positionals;
  if (command === 'utilities' && paths.length > 0) utilitiesCommand(paths, values);
  else if (command === 'check') checkCommand(paths, values);
  else throw new Error(usage);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
