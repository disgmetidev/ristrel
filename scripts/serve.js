// Static server for the repository. ES modules do not load over file://.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { local } from './recipes-local.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

export function serve(port) {
  const server = createServer(async (request, response) => {
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      const path = resolve(root, `.${decodeURIComponent(pathname)}`);
      if (!path.startsWith(root + sep)) throw new Error('outside the root');
      let body = await readFile(path);
      // The recipes point at the CDN: here they get the files of this repository.
      if (path.includes(`${sep}recipes${sep}`) && /\.(html|js)$/.test(path)) body = local(body.toString('utf8'), '/packages/ristrel/');
      response.writeHead(200, { 'Content-Type': `${types[extname(path)] ?? 'application/octet-stream'}; charset=utf-8` });
      response.end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(8080);
  console.log('http://localhost:8080/docs/examples/screen.html');
}
