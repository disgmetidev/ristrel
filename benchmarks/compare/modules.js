// The weight of each entry of the behavior module: what a page downloads when it loads only that one, with what it imports.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import * as esbuild from 'esbuild';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
// The two whole entries first, then the parts of the second one.
const NAMES = ['index', 'motion', 'apps', 'command', 'combobox', 'datepicker', 'datagrid', 'kanban', 'tree', 'splitpane', 'stepper', 'toastqueue'];

export async function moduleWeights() {
  const modules = [];
  for (const name of NAMES) {
    const { outputFiles: [file] } = await esbuild.build({ entryPoints: [here(`../../packages/ristrel/behavior/${name}.js`)], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, logLevel: 'error' });
    modules.push({ name, raw: file.contents.length, gzip: gzipSync(file.contents, { level: 9 }).length });
  }
  mkdirSync(here('../results/'), { recursive: true });
  writeFileSync(here('../results/modules.json'), JSON.stringify({ modules }, null, 2) + '\n');
  return modules;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.table(await moduleWeights());
