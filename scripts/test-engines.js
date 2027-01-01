// Browser tests in Firefox and WebKit, current and pre-invoker-command builds.
// Needs `npm run setup:engines` once. To run only some: node scripts/test-engines.js firefox webkit-older
import { spawnSync } from 'node:child_process';
import { browsersPath, engines, engineSets } from './engines.js';

const chosen = process.argv.slice(2);
const summary = [];
for (const set of engineSets) {
  for (const engine of engines) {
    const { browserVersion, revision } = set.pinned[engine];
    if (chosen.length && !chosen.includes(`${engine}${set.old ? '-older' : ''}`)) continue;
    const label = `${engine} ${browserVersion} (build ${revision}${set.old ? ', older' : ''})`;
    console.log(`\n== ${label}`);
    const run = spawnSync(process.execPath, ['--test', '--test-concurrency=1', 'tests/browser.test.js', 'tests/nesting.test.js', 'tests/patterns.test.js', 'tests/stage.test.js', 'tests/motion.test.js', 'tests/apps.test.js', 'tests/recipes.test.js', 'tests/support.test.js', 'tests/direction.test.js', 'tests/icons-core.test.js', 'tests/ai-patterns.test.js', 'web/tests/site.test.js', 'web/tests/next.test.js', 'web/tests/rtl.test.js'], {
      stdio: 'inherit',
      env: { ...process.env, WRITE_SUPPORT: '1', PLAYWRIGHT_BROWSERS_PATH: browsersPath, BROWSER: engine, OLD_ENGINES: set.old },
    });
    summary.push(`${run.status === 0 ? 'passed' : 'FAILED'}  ${label}`);
  }
}
console.log(`\n${summary.join('\n')}`);
process.exitCode = summary.some((line) => line.startsWith('FAILED')) ? 1 : 0;
