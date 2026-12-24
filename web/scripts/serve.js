// Serves web/dist under the base path, as GitHub Pages does for a project site.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE } from '../config.js';
import { local } from '../../scripts/recipes-local.mjs';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

export function serve(port, dist = fileURLToPath(new URL('../dist', import.meta.url))) {
  const root = resolve(dist);
  const server = createServer(async (request, response) => {
    const send = (status, file, body) => {
      response.writeHead(status, { 'Content-Type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` });
      response.end(body);
    };
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      if (!pathname.startsWith(BASE)) throw new Error('outside the base path');
      let file = decodeURIComponent(pathname.slice(BASE.length));
      if (file === '' || file.endsWith('/')) file += 'index.html';
      const path = resolve(root, file);
      if (!path.startsWith(root + sep)) throw new Error('outside the site');
      const body = await readFile(path);
      // The recipes point at the CDN: here they get the copy of the library that is in the site.
      send(200, path, file.startsWith('recipes/') && /\.(html|js)$/.test(file) ? local(body.toString('utf8'), `${BASE}lib/`) : body);
    } catch {
      send(404, '404.html', await readFile(resolve(root, '404.html')).catch(() => 'Not found'));
    }
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(8081);
  console.log(`http://localhost:8081${BASE}`);
}
