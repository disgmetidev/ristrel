// Builds the diagnosis pages and their utilities file, then writes them next to this script.
import { writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { draw } from './art.mjs';
import { store, travel, tech } from './pages.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
draw(join(here, 'art'));
writeFileSync(join(here, 'a-store.html'), store());
writeFileSync(join(here, 'b-travel.html'), travel());
writeFileSync(join(here, 'c-tech.html'), tech());
const cli = resolve(here, '../../packages/ristrel/cli/ristrel.js');
const run = spawnSync(process.execPath, [cli, 'utilities', here, '--out', join(here, 'utilities.css')], { encoding: 'utf8' });
process.stdout.write(run.stdout + run.stderr);
