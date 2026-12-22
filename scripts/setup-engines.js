// Downloads the Firefox and WebKit builds that test:engines runs, into .browsers/.
import { spawnSync } from 'node:child_process';
import { browsersPath, engines, engineSets } from './engines.js';

const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: browsersPath };
for (const set of engineSets) {
  const run = spawnSync(process.execPath, [set.cli, 'install', ...engines], { stdio: 'inherit', env });
  if (run.status !== 0) process.exit(1);
}
for (const set of engineSets) {
  for (const engine of engines) {
    console.log(`ready: ${engine} ${set.pinned[engine].browserVersion} (build ${set.pinned[engine].revision}, ${set.name})`);
  }
}
