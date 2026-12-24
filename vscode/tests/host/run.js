// Starts the VS Code on this machine with the extension and tests/host/index.js, in a throwaway profile.
// Usage: node tests/host/run.js [path to Code.exe or code]. Prints the result of each check.
const { spawnSync } = require('node:child_process');
const { mkdtempSync, readFileSync, existsSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const temp = mkdtempSync(path.join(tmpdir(), 'ristrel-host-'));
const result = path.join(temp, 'result.json');
const code = process.argv[2] ?? 'code';

const run = spawnSync(code, [
  '--wait', '--disable-extensions', '--disable-workspace-trust', '--skip-welcome', '--skip-release-notes',
  `--user-data-dir=${path.join(temp, 'user')}`, `--extensions-dir=${path.join(temp, 'extensions')}`,
  `--extensionDevelopmentPath=${root}`, `--extensionTestsPath=${path.join(__dirname, 'index.js')}`,
], { env: { ...process.env, RISTREL_HOST_RESULT: result }, shell: true, stdio: 'inherit', timeout: 180000 });

const results = existsSync(result) ? JSON.parse(readFileSync(result, 'utf8')) : null;
// Windows can hold a file of the profile for a moment after the window closes; the folder is temporary, so it can stay.
try { rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { console.log(`left in place: ${temp}`); }
if (!results) {
  console.error(`No result file. VS Code exited with ${run.status ?? run.signal}.`);
  process.exit(1);
}
for (const item of results) console.log(`${item.ok ? 'ok  ' : 'FAIL'} ${item.name}${item.error ? `: ${item.error}` : ''}`);
process.exit(results.every((item) => item.ok) ? 0 : 1);
