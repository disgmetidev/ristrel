import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

export const root = fileURLToPath(new URL('..', import.meta.url));
export const bootstrapDir = `${dirname(require.resolve('bootstrap/package.json'))}/`;
export const popperDir = `${dirname(require.resolve('@popperjs/core/package.json'))}/`;
export const read = (path) => readFileSync(bootstrapDir + path, 'utf8');

export function save(name, data) {
  mkdirSync(`${root}results`, { recursive: true });
  writeFileSync(`${root}results/${name}.json`, JSON.stringify(data, null, 2) + '\n');
}
