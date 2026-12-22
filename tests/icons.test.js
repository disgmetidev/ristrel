import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const pkg = fileURLToPath(new URL('../packages/ristrel-icons/', import.meta.url));
const NAME = '@disgmetidev/ristrel-icons';
const read = (file) => readFileSync(join(pkg, file), 'utf8');
const node = (args, cwd = pkg) => execFileSync(process.execPath, args, { cwd, encoding: 'utf8' });

test('the icon sources pass the validation and the build writes every output', () => {
  const report = node(['scripts/validate.mjs']);
  assert.match(report, /\d+ icons, 0 problems/);
  node(['scripts/build.mjs']);
  const { icons, categories } = JSON.parse(read('dist/icons.json'));
  assert.ok(icons.length >= 200 && icons.length <= 300, `${icons.length} icons`);
  const sprite = read('dist/sprite.svg');
  for (const icon of icons) {
    assert.ok(categories.some((c) => c.id === icon.category), icon.name);
    assert.ok(existsSync(join(pkg, 'dist/svg', `${icon.name}.svg`)), icon.name);
    assert.ok(sprite.includes(`<symbol id="${icon.name}" `), icon.name);
    assert.match(icon.since, /^\d+\.\d+\.\d+$/);
  }
  assert.equal(new Set(icons.map((i) => i.name)).size, icons.length);
  assert.equal(new Set(icons.flatMap((i) => [i.name, ...i.aliases])).size, icons.flatMap((i) => [i.name, ...i.aliases]).length, 'names and aliases are unique');
});

test('the module draws decorative and named icons', async () => {
  const { svg, cartIcon, importIcon } = await import(new URL('../packages/ristrel-icons/dist/index.js', import.meta.url));
  assert.ok(importIcon.startsWith('M'), 'names that are reserved words are exported with the Icon suffix');
  const plain = svg(cartIcon);
  assert.match(plain, /aria-hidden="true" focusable="false"/);
  assert.doesNotMatch(plain, / width="|<title>/);
  const named = svg(cartIcon, { size: 20, stroke: 1.5, title: 'Cart & <bag>' });
  assert.match(named, /width="20" height="20"/);
  assert.match(named, /stroke-width="1.5"/);
  assert.match(named, /role="img"/);
  assert.doesNotMatch(named, /aria-hidden/);
  assert.match(named, /<title>Cart &amp; &lt;bag&gt;<\/title>/);
});

test('the sizes of the outputs stay small', () => {
  assert.ok(gzipSync(read('dist/sprite.svg')).length < 8000, 'sprite, gzip');
  assert.ok(gzipSync(read('css/icons.css')).length < 500, 'css, gzip');
  const { icons } = JSON.parse(read('dist/icons.json'));
  const heaviest = Math.max(...icons.map((i) => i.path.length));
  assert.ok(heaviest < 600, `heaviest path ${heaviest}`);
});

test('the tarball installs in an empty project and every entry resolves', { skip: process.env.npm_execpath ? false : 'run through npm' }, () => {
  const work = mkdtempSync(join(tmpdir(), 'icons-pack-'));
  const consumer = join(work, 'consumer');
  mkdirSync(consumer);
  try {
    const npm = (args, cwd) => node([process.env.npm_execpath, ...args], cwd);
    const [{ filename, files }] = JSON.parse(npm(['pack', '--json', '--pack-destination', work], pkg).match(/\[\s*\{[\s\S]*\]\s*$/)[0]);
    const paths = files.map((f) => f.path);
    for (const path of paths) assert.match(path, /^(dist|css)\/|^(package\.json|README\.md|LICENSE|CHANGELOG\.md|ICON-DESIGN\.md)$/, path);
    assert.ok(!paths.some((p) => p.includes('preview') || p.includes('scripts') || p.includes('src/')));
    writeFileSync(join(consumer, 'package.json'), '{ "name": "consumer", "private": true, "type": "module" }\n');
    npm(['install', join(work, filename), '--no-audit', '--no-fund', '--offline'], consumer);
    writeFileSync(join(consumer, 'use.mjs'), `import { cartIcon, svg } from '${NAME}';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
for (const entry of ['css', 'sprite.svg', 'icons.json', 'svg/cart.svg', 'package.json']) require.resolve('${NAME}/' + entry);
const sprite = readFileSync(require.resolve('${NAME}/sprite.svg'), 'utf8');
if (!sprite.includes('<symbol id="cart"')) throw new Error('sprite');
console.log(svg(cartIcon, { size: 24 }));
`);
    assert.match(node(['use.mjs'], consumer), /^<svg /);
    const installed = JSON.parse(readFileSync(join(consumer, 'node_modules', NAME, 'package.json'), 'utf8'));
    assert.equal(installed.dependencies, undefined, 'no runtime dependencies');
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('star-filled is the only filled icon: the drawing of star, filled by the text color, in every output', async () => {
  node(['scripts/build.mjs']);
  const { icons } = JSON.parse(read('dist/icons.json'));
  assert.deepEqual(icons.filter((i) => i.filled).map((i) => i.name), ['star-filled']);
  const [star, filled] = ['star', 'star-filled'].map((name) => icons.find((i) => i.name === name));
  assert.equal(filled.path, star.path);
  assert.equal(filled.since, '0.2.0');
  assert.match(read('dist/sprite.svg'), /<symbol id="star-filled"[^>]*><path fill="currentColor" d=/);
  assert.match(read('dist/svg/star-filled.svg'), /<path fill="currentColor" d=/);
  assert.doesNotMatch(read('dist/sprite.svg').match(/<symbol id="star"[^]*?<\/symbol>/)[0], /fill="currentColor"/);
  const { svg, starFilledIcon } = await import(`${new URL('../packages/ristrel-icons/dist/index.js', import.meta.url)}?${Date.now()}`);
  assert.match(svg(starFilledIcon, { filled: true }), /<path fill="currentColor" d="/);
  assert.doesNotMatch(svg(starFilledIcon), /fill="currentColor" d=/);
  assert.match(read('dist/index.d.ts'), /filled\?: boolean/);
});

test('the validation refuses a fill on any other icon', () => {
  const work = mkdtempSync(join(tmpdir(), 'ristrel-fill-'));
  try {
    const copy = join(work, 'icons');
    mkdirSync(join(copy, 'scripts'), { recursive: true });
    mkdirSync(join(copy, 'src/icons'), { recursive: true });
    writeFileSync(join(copy, 'scripts/validate.mjs'), read('scripts/validate.mjs'));
    for (const name of ['star', 'star-filled', 'menu']) writeFileSync(join(copy, 'src/icons', `${name}.svg`), read(`src/icons/${name}.svg`));
    writeFileSync(join(copy, 'src/icons/menu.svg'), read('src/icons/menu.svg').replace('<path d=', '<path fill="currentColor" d='));
    assert.throws(() => node(['scripts/validate.mjs'], copy), (error) => /menu: only <path d=/.test(error.stdout));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
