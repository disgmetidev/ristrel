// Packs the library, installs the tarball in an empty folder and uses it as a consumer would.
// NODES lists the node executables to run the consumer with, separated by ";". Default: this one.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const NAME = '@disgmetidev/ristrel';
const nodes = (process.env.NODES ?? process.execPath).split(';');
const work = mkdtempSync(join(tmpdir(), 'ristrel-pack-'));
const consumer = join(work, 'consumer');
mkdirSync(consumer);

// npm is a script run by node, so it needs no shell on any system.
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'run with: npm run test:package');
const run = (node, args, cwd = consumer) => execFileSync(node, args, { cwd, encoding: 'utf8' });
const npm = (args, cwd) => run(process.execPath, [npmCli, ...args], cwd);
const file = (name, content) => writeFileSync(join(consumer, name), content);

try {
  const [{ filename, files }] = JSON.parse(npm(['pack', '--json', '--pack-destination', work], join(root, 'packages/ristrel')));
  const paths = files.map((entry) => entry.path).sort();
  console.log(`tarball ${filename}, ${paths.length} files:\n  ${paths.join('\n  ')}`);
  for (const path of paths) assert.match(path, /^(behavior|cli|dist|examples|tokens)\/|^(package\.json|README\.md|LICENSE|CHANGELOG\.md|llms\.txt|llms-full\.txt)$/);

  // Every file of the exports is in the tarball: a build that lost one must not be published.
  const targets = (value) => (typeof value === 'string' ? [value] : Object.values(value).flatMap(targets));
  for (const path of targets(JSON.parse(readFileSync(join(root, 'packages/ristrel/package.json'), 'utf8')).exports)) if (!path.includes('*')) assert.ok(paths.includes(path.replace('./', '')), `${path} is in the tarball`);
  const examples = readdirSync(join(root, 'packages/ristrel/examples'));
  assert.ok(examples.length >= 9, 'there are examples');
  for (const name of examples) assert.ok(paths.includes(`examples/${name}`), `examples/${name} is in the tarball`);

  file('package.json', '{ "name": "consumer", "private": true }\n');
  // The site also draws the icons, so the icon package is packed and installed with the core one.
  const [{ filename: iconsFile }] = JSON.parse(npm(['pack', '--json', '--pack-destination', work], join(root, 'packages/ristrel-icons')).match(/\[\s*\{[\s\S]*\]\s*$/)[0]);
  npm(['install', join(work, filename), join(work, iconsFile), '--no-audit', '--no-fund', '--offline'], consumer);
  const installed = join(consumer, 'node_modules', NAME);

  // The public names are the functions the type file declares: one source for the types and for this check.
  const names = [...readFileSync(join(root, 'packages/ristrel/behavior/index.d.ts'), 'utf8').matchAll(/^export function (\w+)/gm)].map((m) => m[1]).sort().join();
  // Every path the package exports that is a file, read from package.json so a new file cannot be forgotten here.
  const assets = Object.keys(JSON.parse(readFileSync(new URL('../packages/ristrel/package.json', import.meta.url), 'utf8')).exports)
    .filter((key) => /css|json/.test(key)).map((key) => `${NAME}${key.slice(1)}`);
  // Importing and calling without a document is what server rendering does.
  file('esm.mjs', `import * as behavior from '${NAME}/behavior';
import { createRequire } from 'node:module';
const stop = behavior.init();
stop();
for (const entry of ${JSON.stringify(assets)}) createRequire(import.meta.url).resolve(entry);
console.log(Object.keys(behavior).sort().join());
`);
  file('cjs.cjs', `const behavior = require('${NAME}/behavior');
behavior.init()();
for (const entry of ${JSON.stringify(assets)}) require.resolve(entry);
console.log(Object.keys(behavior).sort().join());
`);
  file('view.html', '<a class="rl-gap-2">x</a>\n');
  for (const node of nodes) {
    const version = run(node, ['-v']).trim();
    assert.equal(run(node, ['esm.mjs']).trim(), names);
    assert.equal(run(node, ['cjs.cjs']).trim(), names);
    run(node, [join(installed, 'cli/ristrel.js'), 'utilities', 'view.html', '--out', 'used.css']);
    assert.match(readFileSync(join(consumer, 'used.css'), 'utf8'), /\.rl-gap-2/);
    console.log(`ok  node ${version}: ESM, CommonJS, no DOM, utilities command`);
  }
  assert.ok(existsSync(join(consumer, 'node_modules/.bin/ristrel')), 'bin link');

  // The expected errors make tsc fail if the types were missing and everything were "any".
  const typed = `const stop: () => void = init(document, { messages: { valueMissing: 'x' } });
initTabs(null);
// @ts-expect-error a number is not a root
init(1);
// @ts-expect-error unknown constraint
initValidation(document, { messages: { wrong: 'x' } });
stop();
`;
  file('use.mts', `import '${NAME}/css';\nimport { init, initTabs, initValidation } from '${NAME}/behavior';\n${typed}`);
  file('use.cts', `import behavior = require('${NAME}/behavior');\nconst { init, initTabs, initValidation } = behavior;\n${typed}`);
  const tsc = join(createRequire(import.meta.url).resolve('typescript/package.json'), '../bin/tsc');
  for (const [module, resolution, sources] of [['nodenext', 'nodenext', ['use.mts', 'use.cts']], ['node16', 'node16', ['use.mts', 'use.cts']], ['esnext', 'bundler', ['use.mts']]]) {
    file('tsconfig.json', JSON.stringify({ compilerOptions: { module, moduleResolution: resolution, strict: true, noEmit: true, target: 'es2022', lib: ['es2022', 'dom'], types: [] }, files: sources }));
    try {
      run(process.execPath, [tsc, '-p', 'tsconfig.json']);
    } catch (error) {
      throw new Error(`tsc, ${resolution}: ${error.stdout}`);
    }
    console.log(`ok  tsc, moduleResolution ${resolution}`);
  }

  // Bundler: the stylesheet and the module by their public names.
  const { build } = await import(pathToFileURL(createRequire(join(root, 'benchmarks/package.json')).resolve('esbuild')).href);
  file('entry.js', `import '${NAME}/css';\nimport { init } from '${NAME}/behavior';\ninit(document);\n`);
  await build({ absWorkingDir: consumer, entryPoints: ['entry.js'], bundle: true, format: 'esm', outdir: 'bundled', logLevel: 'silent' });
  console.log('ok  bundled with esbuild');

  // Plain HTML: the files copied out of the package, and the bundle, both in a browser.
  const site = join(work, 'site');
  cpSync(join(installed, 'dist'), join(site, 'dist'), { recursive: true });
  cpSync(join(installed, 'behavior'), join(site, 'behavior'), { recursive: true });
  cpSync(join(consumer, 'bundled'), join(site, 'bundled'), { recursive: true });
  const body = '<ul class="rl-row" data-rl-tabs><li><a class="rl-button" href="#one">One</a></li></ul><div id="one">1</div><button class="rl-button" id="plain">Go</button>';
  writeFileSync(join(site, 'plain.html'), `<!doctype html><link rel="stylesheet" href="dist/ristrel.min.css">${body}<script type="module">import { init } from './behavior/index.js'; init();</script>`);
  writeFileSync(join(site, 'bundled.html'), `<!doctype html><link rel="stylesheet" href="bundled/entry.css">${body}<script type="module" src="bundled/entry.js"></script>`);
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
  const server = createServer((request, response) => {
    const path = join(site, request.url);
    if (!existsSync(path)) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': types[path.split('.').pop()] ?? 'text/plain' }).end(readFileSync(path));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
  try {
    for (const name of ['plain.html', 'bundled.html']) {
      const page = await browser.newPage();
      await page.goto(`http://127.0.0.1:${server.address().port}/${name}`);
      await page.waitForSelector('[role="tab"][aria-selected="true"]');
      assert.equal(await page.$eval('#plain', (el) => getComputedStyle(el).borderTopLeftRadius), '999px', name);
      await page.close();
      console.log(`ok  ${name}: styled, tabs enhanced`);
    }
  } finally {
    await browser.close();
    server.close();
  }

  // The new site, built from the installed tarball instead of the workspace.
  file('resolve.mjs', 'export default (specifier) => import.meta.resolve(specifier);\n');
  const { default: from } = await import(pathToFileURL(join(consumer, 'resolve.mjs')));
  const { build: buildFromTarball } = await import('../web/src/build.js');
  buildFromTarball(join(work, 'site'), from);
  assert.match(from(`${NAME}/css/min`), /consumer/);
  assert.ok(existsSync(join(work, 'site/lib/ristrel.min.css')));
  console.log('ok  site built from the tarball through public exports');
} finally {
  rmSync(work, { recursive: true, force: true });
}
