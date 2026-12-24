// The recipes load Ristrel from the CDN, at a fixed version. Before that version is published the CDN answers 404,
// so the servers of the tests and the captures answer with the files of this repository instead. The pages are not changed.
//   node scripts/recipes-local.mjs [port]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { name, version } = JSON.parse(readFileSync(new URL('../packages/ristrel/package.json', import.meta.url), 'utf8'));
export const CDN = `https://cdn.jsdelivr.net/npm/${name}@${version}/`;

// The text of a page or a script with the address of the package changed to `to`, a path that ends in a slash.
export const local = (text, to) => text.replaceAll(CDN, to);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { serve } = await import('./serve.js');
  const port = Number(process.argv[2] ?? 8080);
  await serve(port);
  console.log(`http://localhost:${port}/docs/recipes/store.html, with ${CDN} served from packages/ristrel`);
}
