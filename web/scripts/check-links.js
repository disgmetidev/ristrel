// Every internal link, anchor, image and asset of the built site has to exist.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE } from '../config.js';

const files = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]));
// Code blocks show markup; their hrefs are text, not links.
const markup = (file) => readFileSync(file, 'utf8').replace(/<pre[\s\S]*?<\/pre>/g, '');

export function brokenLinks(dist = fileURLToPath(new URL('../dist', import.meta.url))) {
  const broken = [];
  for (const file of files(dist).filter((f) => f.endsWith('.html'))) {
    const page = relative(dist, file).replaceAll('\\', '/');
    const url = new URL(BASE + page, 'http://site');
    for (const [, target] of markup(file).matchAll(/(?<![-\w])(?:href|src)="([^"]*)"/g)) {
      if (/^(data:|https?:|mailto:|tel:)/.test(target) || target === '#') continue;
      const { pathname, hash } = new URL(target, url);
      if (!pathname.startsWith(BASE)) { broken.push(`${page}: ${target} leaves ${BASE}`); continue; }
      let destination = join(dist, decodeURIComponent(pathname.slice(BASE.length)));
      try {
        if (statSync(destination).isDirectory()) destination = join(destination, 'index.html');
        statSync(destination);
      } catch {
        broken.push(`${page}: ${target} does not exist`);
        continue;
      }
      // A hash of the form key=value is a state the page reads (the Theme builder), not an id.
      if (hash && !hash.includes('=') && destination.endsWith('.html') && !markup(destination).includes(`id="${decodeURIComponent(hash.slice(1))}"`)) {
        broken.push(`${page}: ${target} has no anchor`);
      }
    }
  }
  return broken;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const broken = brokenLinks();
  console.log(broken.length ? broken.join('\n') : 'no broken links');
  process.exitCode = broken.length ? 1 : 0;
}
