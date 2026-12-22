// Copies what a blind agent may read: llms.txt, llms-full.txt and the pages of the documentation. Nothing else of the repository.
// With --recipes the kit is llms.txt, llms-full.txt and the recipes only (the second blind test): the agent has the files for AIs and the twelve pages.
// Usage: node tests/ai-brief/make-kit.mjs <folder> [--recipes]
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = new URL('../../', import.meta.url);
const out = resolve(process.argv[2] ?? 'kit');
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/site`, { recursive: true });
for (const file of ['llms.txt', 'llms-full.txt']) cpSync(new URL(`packages/ristrel/${file}`, root), `${out}/${file}`);
if (process.argv.includes('--recipes')) {
  mkdirSync(`${out}/recipes`, { recursive: true });
  for (const name of readdirSync(new URL('docs/recipes/', root)).filter((n) => n.endsWith('.html'))) cpSync(new URL(`docs/recipes/${name}`, root), `${out}/recipes/${name}`);
  rmSync(`${out}/site`, { recursive: true, force: true });
  console.log(`kit in ${out}: llms.txt, llms-full.txt and ${readdirSync(`${out}/recipes`).length} recipes`);
  process.exit(0);
}
for (const folder of ['docs/site', 'docs/components']) for (const name of readdirSync(new URL(`${folder}/`, root)).filter((n) => n.endsWith('.md'))) cpSync(new URL(`${folder}/${name}`, root), `${out}/site/${name}`);
console.log(`kit in ${out}: ${readdirSync(`${out}/site`).length} pages`);
