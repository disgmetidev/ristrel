import { spawnSync } from 'node:child_process';
import { root, save } from './lib.js';

// Each import runs in its own process so one failure cannot affect the next.
const targets = ['bootstrap', 'bootstrap/js/dist/modal.js', 'bootstrap/js/dist/collapse.js', 'bootstrap/js/dist/tab.js'];

const results = targets.map((target) => {
  const code = `await import(${JSON.stringify(target)})`;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' });
  const error = run.stderr.split('\n').find((line) => /Error:/.test(line)) ?? '';
  return { target, imports: run.status === 0, error: error.trim() };
});

save('ssr', results);
