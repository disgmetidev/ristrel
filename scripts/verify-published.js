// Read-only checks to run after publishing: node scripts/verify-published.js
// It installs the two packages from the registry in an empty folder, resolves every export, asks the registry and the
// Marketplace for the versions, and requests every page of the site. It writes nothing outside a temporary folder.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const core = read('packages/ristrel/package.json');
const icons = read('packages/ristrel-icons/package.json');
const editor = read('vscode/package.json');
const SITE = process.env.SITE_URL ?? 'https://disgmetidev.github.io/ristrel/';
const failures = [];
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failures.push(text); };

// 1. The registry holds the versions of this repository.
for (const pkg of [core, icons]) {
  const out = execFileSync('npm', ['view', pkg.name, 'version'], { encoding: 'utf8', shell: true }).trim();
  check(out === pkg.version, `${pkg.name}: registry ${out}, repository ${pkg.version}`);
}

// 2. A clean install gives every file an export points to.
const dir = mkdtempSync(join(tmpdir(), 'ristrel-verify-'));
try {
  writeFileSync(join(dir, 'package.json'), '{"name":"verify","private":true,"type":"module"}');
  execFileSync('npm', ['install', '--no-audit', '--no-fund', `${core.name}@${core.version}`, `${icons.name}@${icons.version}`], { cwd: dir, stdio: 'ignore', shell: true });
  const require = createRequire(join(dir, 'index.js'));
  for (const pkg of [core, icons]) {
    for (const key of Object.keys(pkg.exports).filter((k) => k !== './package.json' && !k.includes('*'))) {
      let found = true;
      try { require.resolve(`${pkg.name}${key.slice(1)}`); } catch { found = false; }
      if (!found) {
        // An export may be import-only or a plain file; fall back to the file it names.
        const target = typeof pkg.exports[key] === 'string' ? pkg.exports[key] : Object.values(pkg.exports[key]).find((v) => typeof v === 'string');
        found = !!target && existsSync(join(dir, 'node_modules', pkg.name, target));
      }
      check(found, `${pkg.name}${key.slice(1)} resolves from a clean install`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// 3. The Marketplace lists the extension version.
try {
  const response = await fetch('https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json;api-version=3.0-preview.1' },
    body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: `${editor.publisher}.${editor.name}` }] }], flags: 914 }),
  });
  const version = (await response.json()).results?.[0]?.extensions?.[0]?.versions?.[0]?.version;
  check(version === editor.version, `Marketplace ${editor.publisher}.${editor.name}: ${version}, repository ${editor.version}`);
} catch (error) {
  check(false, `Marketplace could not be read: ${error.message}`);
}

// 4. The site answers on every page of its sitemap and shows this version.
try {
  const sitemap = await (await fetch(`${SITE}sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check(urls.length > 50, `sitemap lists ${urls.length} pages`);
  for (const url of urls) {
    const page = await fetch(url);
    if (!page.ok) check(false, `${url}: ${page.status}`);
  }
  check(true, `${urls.length} pages requested`);
  const home = await (await fetch(SITE)).text();
  check(home.includes(`ristrel ${core.version}`), `the home page shows version ${core.version}`);
} catch (error) {
  check(false, `The site could not be read: ${error.message}`);
}

console.log(failures.length ? `\n${failures.length} check(s) failed.` : '\nAll checks passed.');
process.exit(failures.length ? 1 : 0);
