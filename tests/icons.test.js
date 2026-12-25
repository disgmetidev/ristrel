import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { check, checkDrawing, checkNames, closest, RULES } from '../packages/ristrel-icons/src/check.js';
import { box, clearance, raster } from '../packages/ristrel-icons/src/measure.js';
import { former, load } from '../packages/ristrel-icons/src/set.js';
import { draw, readPath, sample, write } from '../packages/ristrel-icons/src/shapes.js';

const pkg = fileURLToPath(new URL('../packages/ristrel-icons/', import.meta.url));
const NAME = '@disgmetidev/ristrel-icons';
const read = (file) => readFileSync(join(pkg, file), 'utf8');
const node = (args, cwd = pkg) => execFileSync(process.execPath, args, { cwd, encoding: 'utf8' });
const dist = (file) => import(new URL(`../packages/ristrel-icons/dist/${file}`, import.meta.url));
const zip = (text) => gzipSync(text, { level: 9 }).length;
const set = load();
const data = JSON.parse(read('dist/icons.json'));
const PAINT = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';

test('every drawing keeps the rules of ICON-DESIGN.md: safe area, space between parts, balance and distance to the other icons', () => {
  assert.deepEqual(check(set, former), []);
  assert.ok(set.length >= 400, `${set.length} icons`);
});

test('the checks catch what they are for', () => {
  const icon = (drawing, extra = {}) => { const shapes = draw(drawing); return { name: 'x', shapes, path: write(shapes), tags: ['a', 'b'], aliases: [], since: '0.3.0', ...extra }; };
  assert.deepEqual(checkDrawing(icon('o 12 12 9; l 8,12 16,12')), []);
  assert.match(checkDrawing(icon('o 12 12 10')).join(), /outside 3 to 21/);
  assert.match(checkDrawing(icon('l 4,11 20,11; l 4,13 20,13')).join(), /2\.00 units between two parts/);
  assert.match(checkDrawing(icon('r 3 3 12 12')).join(), /box is off center/);
  const pair = [icon('o 12 12 9'), icon('o 12 12 8.97', { name: 'y' })];
  assert.equal(closest(pair).length, 1);
  assert.match(checkNames([icon('o 12 12 9', { aliases: ['y'] }), icon('l 4,4 20,20', { name: 'y' })]).join(), /y already leads to/);
  assert.match(checkNames([icon('o 12 12 9')], { old: ['gone', 'outline'] }).join(), /not in the set/);
  assert.match(checkNames([icon('o 12 12 9')], { old: ['x', 'solid'] }).join(), /not in the set/);
});

test('the path data draws what was measured', () => {
  for (const i of set) for (const [shapes, path] of [[i.shapes, i.path], ...(i.solid ? [[i.solidShapes, i.solid]] : [])]) {
    const [a, b] = [raster(shapes, 48, 1.5), raster(readPath(path), 48, 1.5)];
    const off = a.reduce((sum, v, k) => sum + Math.abs(v - b[k]), 0);
    assert.ok(off < 8, `${i.name}: ${off.toFixed(1)} of 2304 px differ`);
  }
});

test('names, aliases, variants and categories of icons.json lead to one drawing each', () => {
  assert.deepEqual(data.icons.map((i) => i.name), set.map((i) => i.name));
  const words = [...data.icons.flatMap((i) => [i.name, ...i.aliases]), ...Object.keys(data.former)];
  assert.equal(new Set(words).size, words.length, 'no word is used twice');
  for (const i of data.icons) {
    assert.ok(data.categories.some((c) => c.id === i.category), i.name);
    assert.ok(i.tags.length >= 2, i.name);
    assert.deepEqual(i.variants, i.solid ? ['outline', 'solid'] : ['outline'], i.name);
  }
  assert.ok(data.categories.every((c) => data.icons.some((i) => i.category === c.id)), 'no empty category');
});

test('an outline is lines of one width in the color of the text, and a solid icon is one fill', () => {
  const files = (folder) => readdirSync(join(pkg, folder)).filter((f) => f.endsWith('.svg'));
  const outline = new RegExp(`^<svg xmlns="http://www\\.w3\\.org/2000/svg" viewBox="0 0 24 24" ${PAINT} aria-hidden="true" focusable="false"><path d="[Mmlhvacz0-9 .-]+"/></svg>\\n$`, 'i');
  const solid = new RegExp(`^<svg xmlns="http://www\\.w3\\.org/2000/svg" viewBox="0 0 24 24" ${PAINT} aria-hidden="true" focusable="false"><path fill="currentColor" stroke="none" d="[Mmlhvacz0-9 .-]+"/></svg>\\n$`, 'i');
  for (const f of files('dist/svg')) assert.match(read(`dist/svg/${f}`), data.former[f.slice(0, -4)]?.[1] === 'solid' ? solid : outline, f);
  for (const f of files('dist/svg/solid')) assert.match(read(`dist/svg/solid/${f}`), solid, f);
  assert.deepEqual(files('dist/svg').map((f) => f.slice(0, -4)).sort(), [...data.icons.map((i) => i.name), ...Object.keys(data.former)].sort());
  assert.deepEqual(files('dist/svg/solid').map((f) => f.slice(0, -4)).sort(), data.icons.filter((i) => i.solid).map((i) => i.name).sort());
});

// Is the point in the filled shape? Counts the turns of every outline around it, as the browser does.
function filled(shapes, [x, y]) {
  let turns = 0;
  for (const shape of shapes) {
    const p = sample(shape, 0.2);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[1] <= y) !== (b[1] <= y) && (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] > x) turns += b[1] > a[1] ? 1 : -1; });
  }
  return turns !== 0;
}

test('a solid icon has the silhouette of its outline', () => {
  const solids = set.filter((i) => i.solid);
  assert.ok(solids.length >= 15, `${solids.length}`);
  for (const i of solids) {
    const [o, s] = [box(i.shapes), box(i.solidShapes)];
    o.forEach((v, k) => assert.ok(Math.abs(s[k] - (v + (k < 2 ? -0.75 : 0.75))) < 0.3, `${i.name}: ${s.map((n) => n.toFixed(2))} beside ${o.map((n) => n.toFixed(2))}`));
    let ink = 0;
    for (let y = 0.5; y < 24; y++) for (let x = 0.5; x < 24; x++) if (filled(i.solidShapes, [x, y])) ink += 1;
    assert.ok(ink > 576 * 0.12, `${i.name}: ${ink} of 576 points are filled`);
  }
  const at = (name, point) => filled(set.find((i) => i.name === name).solidShapes, point);
  assert.equal(at('success', [12, 5]), true);
  assert.equal(at('success', [10.8, 15.2]), false, 'the tick is a hole');
  assert.equal(at('error', [12, 12]), false, 'and so is the center of the cross');
});

test('the sprite has a symbol for each drawing and nothing that fixes a color, a width or a size', () => {
  const sprite = read('dist/sprite.svg');
  const ids = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...ids].sort(), [...data.icons.map((i) => i.name), ...data.icons.filter((i) => i.solid).map((i) => `${i.name}-solid`), ...Object.keys(data.former)].sort());
  assert.doesNotMatch(sprite, /stroke-width|style=|#[0-9a-f]{3}|<script/i);
});

test('every name of 0.2.0 still leads to an icon, except the one that was a trademark', async () => {
  const names = readFileSync(new URL('icons-0.2.0.txt', import.meta.url), 'utf8').trim().split('\n').map((n) => n.trim());
  assert.equal(names.length, 231);
  const module = await dist('index.js');
  const lost = names.filter((name) => {
    const constant = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()) + 'Icon';
    return !(module[constant] && existsSync(join(pkg, `dist/svg/${name}.svg`)) && existsSync(join(pkg, `dist/icons/${name}.js`)));
  });
  assert.deepEqual(lost, ['bluetooth']);
});

test('the module draws decorative and named icons', async () => {
  const { svg, cartIcon, importIcon, starSolidIcon, starFilledIcon } = await dist('index.js');
  assert.ok(importIcon.startsWith('M'), 'names that are reserved words are exported with the Icon suffix');
  const plain = svg(cartIcon);
  assert.equal(`${plain}\n`, read('dist/svg/cart.svg'));
  assert.doesNotMatch(plain, / width="|<title>/);
  const named = svg(cartIcon, { size: 20, stroke: 2, title: 'Cart & <bag>', className: 'rl-icon "x"' });
  assert.match(named, /class="rl-icon &quot;x&quot;" width="20" height="20"/);
  assert.match(named, /stroke-width="2"/);
  assert.match(named, /role="img"/);
  assert.doesNotMatch(named, /aria-hidden/);
  assert.match(named, /<title>Cart &amp; &lt;bag&gt;<\/title>/);
  assert.equal(`${svg(starSolidIcon)}\n`, read('dist/svg/solid/star.svg'));
  assert.deepEqual(starFilledIcon, starSolidIcon);
});

test('svg() of the whole set finds a name, an alias, a former name and a variant', async () => {
  const { svg, icons, aliases } = await dist('all.js');
  const file = (name) => read(`dist/svg/${name}.svg`).trim();
  assert.equal(svg('trash'), file('trash'));
  assert.equal(svg('delete'), file('trash'), 'an alias');
  assert.equal(svg('favorite'), file('heart'), 'a former name');
  assert.equal(svg('star', { variant: 'solid' }), file('solid/star'));
  assert.equal(svg('star-solid'), file('solid/star'));
  assert.equal(svg('star-filled'), file('solid/star'));
  assert.match(svg('cart', { title: 'Cart', size: 16 }), /width="16".*<title>Cart<\/title>/);
  assert.throws(() => svg('nothing'), /no icon called nothing/);
  assert.throws(() => svg('cart', { variant: 'solid' }), /no solid icon called cart/);
  assert.throws(() => svg('toString'), /no icon called toString/);
  for (const i of data.icons) for (const a of i.aliases) assert.equal(aliases[a], i.name, a);
  assert.equal(Object.keys(icons).length, data.icons.length);
});

test('one import brings one icon', async () => {
  const cost = async (contents) => {
    const { outputFiles: [file] } = await build({ stdin: { contents, resolveDir: join(pkg, 'dist') }, bundle: true, minify: true, format: 'esm', write: false });
    return { text: file.text, gzip: zip(file.contents) };
  };
  const root = await cost("import { truckIcon, svg } from './index.js'; document.body.innerHTML = svg(truckIcon);");
  const own = await cost("import truck from './icons/truck.js'; document.body.dataset.d = truck;");
  const { truckIcon, cartIcon } = await dist('index.js');
  assert.ok(root.text.includes(truckIcon) && !root.text.includes(cartIcon));
  assert.ok(root.gzip < 620, `${root.gzip} B with svg()`);
  assert.ok(own.gzip < 260, `${own.gzip} B from its own file`);
});

test('the sizes of the outputs stay in their budgets', () => {
  const sizes = { sprite: zip(read('dist/sprite.svg')), css: zip(read('css/icons.css')), module: zip(read('dist/index.js')) };
  assert.ok(sizes.sprite < 18500, `sprite ${sizes.sprite} B gzip`);
  assert.ok(sizes.module < 17500, `module ${sizes.module} B gzip`);
  assert.ok(sizes.css < 500, `css ${sizes.css} B gzip`);
  const mean = data.icons.reduce((sum, i) => sum + i.path.length, 0) / data.icons.length;
  assert.ok(mean < 135, `mean path ${mean.toFixed(0)} B`);
  assert.ok(Math.max(...data.icons.map((i) => i.path.length)) <= RULES.bytes);
});

test('the types have the names of icons.json', () => {
  const union = (type) => read('dist/names.d.ts').match(new RegExp(`type ${type} = ([^;]+);`))[1].split(' | ').map((w) => w.slice(1, -1));
  assert.deepEqual(union('IconName'), data.icons.map((i) => i.name));
  assert.deepEqual(union('SolidIconName'), data.icons.filter((i) => i.solid).map((i) => i.name));
  assert.deepEqual(union('IconCategory'), data.categories.map((c) => c.id));
  assert.deepEqual(union('IconAlias').sort(), [...Object.keys(data.former), ...data.icons.flatMap((i) => i.aliases)].sort());
  const constants = (file, word) => [...read(file).matchAll(new RegExp(`export ${word}const (\\w+)`, 'g'))].map((m) => m[1]);
  assert.deepEqual(constants('dist/index.d.ts', 'declare '), constants('dist/index.js', ''));
});

test('the command writes a sprite with the icons that the files use', () => {
  const work = mkdtempSync(join(tmpdir(), 'icons-cli-'));
  const run = (...args) => spawnSync(process.execPath, [join(pkg, 'scripts/cli.mjs'), ...args], { cwd: work, encoding: 'utf8' });
  const ids = (text) => [...text.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
  try {
    mkdirSync(join(work, 'src/node_modules'), { recursive: true });
    writeFileSync(join(work, 'src/page.html'), '<use href="/sprite.svg#cart"/><use href="/sprite.svg#delete"/><use href="/other.svg#mine"/><a href="#menu">menu</a>');
    writeFileSync(join(work, 'src/View.vue'), '<use href="/a.svg#star-solid" />');
    writeFileSync(join(work, 'src/node_modules/x.html'), '<use href="/sprite.svg#truck"/>');
    const some = run('sprite', 'src', '--icons', 'heart,eye', '--out', 'public/icons.svg');
    assert.equal(some.status, 0, some.stderr);
    const text = readFileSync(join(work, 'public/icons.svg'), 'utf8');
    assert.deepEqual(ids(text), ['cart', 'delete', 'eye', 'heart', 'star-solid'], 'an alias keeps the id that the page asks for');
    assert.match(some.stderr, /mine is not in the set/);
    const full = read('dist/sprite.svg');
    assert.ok(full.includes(text.split('\n').find((l) => l.includes('id="cart"'))), 'the same symbol as in the whole sprite');
    assert.deepEqual(ids(run('sprite', '--icons', 'menu').stdout), ['menu']);
    for (const [args, message] of [[['sprite', '--icons', 'nope'], /No icon called nope/], [['sprite', 'missing'], /Not found/], [['sprite'], /at least one/], [['sprite', '--bad', 'x'], /Unknown option/], [['sprite', '--out'], /needs a value/]]) {
      const bad = run(...args);
      assert.equal(bad.status, 1);
      assert.match(bad.stderr, message);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('the tarball installs in an empty project and every entry resolves', { skip: process.env.npm_execpath ? false : 'run through npm' }, () => {
  const work = mkdtempSync(join(tmpdir(), 'icons-pack-'));
  const consumer = join(work, 'consumer');
  mkdirSync(consumer);
  try {
    const npm = (args, cwd) => node([process.env.npm_execpath, ...args], cwd);
    const [{ filename, files }] = JSON.parse(npm(['pack', '--json', '--ignore-scripts', '--pack-destination', work], pkg).match(/\[\s*\{[\s\S]*\]\s*$/)[0]);
    for (const { path } of files) assert.match(path, /^(dist|css)\/|^(package\.json|README\.md|LICENSE|CHANGELOG\.md|ICON-DESIGN\.md|scripts\/cli\.mjs|src\/sprite\.js)$/, path);
    writeFileSync(join(consumer, 'package.json'), '{ "name": "consumer", "private": true, "type": "module" }\n');
    npm(['install', join(work, filename), '--no-audit', '--no-fund', '--offline'], consumer);
    writeFileSync(join(consumer, 'use.mjs'), `import { cartIcon, svg } from '${NAME}';
import { svg as byName } from '${NAME}/all';
import { svg as render } from '${NAME}/render';
import cart from '${NAME}/icons/cart';
import star from '${NAME}/icons/star-solid';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
for (const entry of ['css', 'sprite.svg', 'icons.json', 'svg/cart.svg', 'svg/solid/star.svg', 'package.json']) require.resolve('${NAME}/' + entry);
if (!readFileSync(require.resolve('${NAME}/sprite.svg'), 'utf8').includes('<symbol id="cart"')) throw new Error('sprite');
if (cart !== cartIcon || render(cart) !== svg(cartIcon) || byName('cart') !== svg(cartIcon) || !star.solid) throw new Error('modules');
console.log(svg(cartIcon, { size: 24 }));
`);
    assert.match(node(['use.mjs'], consumer), /^<svg /);
    const installed = JSON.parse(readFileSync(join(consumer, 'node_modules', NAME, 'package.json'), 'utf8'));
    assert.equal(installed.dependencies, undefined, 'no runtime dependencies');
    for (const field of ['style', 'jsdelivr', 'unpkg', 'main', 'types']) assert.ok(existsSync(join(consumer, 'node_modules', NAME, installed[field])), field);
    writeFileSync(join(consumer, 'types.ts'), `import { cartIcon, svg, starSolidIcon, type IconName } from '${NAME}';
import { svg as byName } from '${NAME}/all';
import cart from '${NAME}/icons/cart';
const name: IconName = 'cart';
svg(cartIcon); svg(starSolidIcon, { size: 20 }); svg(cart); byName(name); byName('delete'); byName('star', { variant: 'solid' }); byName('star-solid');
// @ts-expect-error no such icon
byName('nope');
// @ts-expect-error cart has no solid variant
byName('cart', { variant: 'solid' });
`);
    const compiler = fileURLToPath(new URL('../node_modules/typescript/bin/tsc', import.meta.url));
    for (const [module, resolution] of [['nodenext', 'nodenext'], ['esnext', 'bundler']]) node([compiler, '--noEmit', '--strict', '--module', module, '--moduleResolution', resolution, 'types.ts'], consumer);
    assert.match(node([join('node_modules', NAME, installed.bin['ristrel-icons']), 'sprite', '--icons', 'cart'], consumer), /<symbol id="cart"/);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
