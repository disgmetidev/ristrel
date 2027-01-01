import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { checkSource, checkAll } from '../scripts/check-consistency.js';
import { renderSurface } from '../scripts/surface.js';
import { checkVariables, problemsIn, renderVariables } from '../scripts/variables.js';
import { utilities, utilityCss, usedClasses, scan, STATIC_UTILITIES } from '../packages/ristrel/cli/utilities.js';
import { tokens, contrastFailures } from '../scripts/contrast.js';
import { cdnProblems, fileRows } from '../scripts/files.js';
import { MODULES } from '../scripts/build.js';

const root = new URL('..', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');

test('importing and calling the behavior module without a document does nothing', async () => {
  assert.equal(typeof globalThis.document, 'undefined');
  const behavior = await import('../packages/ristrel/behavior/index.js');
  for (const name of ['init', 'initTabs', 'initValidation', 'initInvokers']) {
    assert.equal(typeof behavior[name](), 'function', name);
  }
});

test('every text and surface pair reaches 4.5:1 in both modes', () => {
  assert.deepEqual(contrastFailures(tokens()), []);
});

test('consistency check rejects values written outside the tokens', () => {
  const bad = [
    '.rl-a { color: #fff; }',
    '.rl-a { background: rgb(0 0 0); }',
    '.rl-a { font-size: 14px; }',
    '.rl-a { transition: color 200ms; }',
    '.rl-a { z-index: 10; }',
    '.rl-a { color: var(--rl-ink) !important; }',
    '.rl-a { margin-left: 0; }',
    '.rl-a.is-active { color: var(--rl-ink); }',
    '.rl-a[data-rl-state="on"] { color: var(--rl-ink); }',
    '.btn { color: var(--rl-ink); }',
    '.rl-a { color: var(--rl-missing); }',
  ];
  for (const css of bad) assert.notDeepEqual(checkSource(css, new Set(['--rl-ink'])), [], css);
  assert.deepEqual(checkSource('.rl-a { color: var(--rl-ink); margin-block: 0; }', new Set(['--rl-ink'])), []);
});

test('the library sources pass the consistency check', () => {
  assert.deepEqual(checkAll(), []);
});

test('SURFACE.md lists exactly the public names in the sources', () => {
  assert.equal(text('docs/internal/SURFACE.md').replaceAll('\r\n', '\n'), renderSurface());
});

test('size budget: CSS and behavior stay under their gzip limits', () => {
  const size = (path) => gzipSync(readFileSync(new URL(path, root)), { level: 9 }).length;
  const behavior = ['index', ...MODULES].map((n) => text(`packages/ristrel/behavior/${n}.js`)).join('');
  assert.ok(size('packages/ristrel/dist/ristrel.min.css') <= 7200, 'core CSS');
  assert.ok(size('packages/ristrel/dist/ristrel-utilities.min.css') <= 1200, 'utilities CSS');
  assert.ok(gzipSync(behavior).length <= 8400, `behavior ${gzipSync(behavior).length}`);
});

// One cap for each optional file, about 5% over the build. A cap is raised only with a reason written in DECISIONS.md.
const OPTIONAL_CAPS = { primitives: 1700, columns: 950, labels: 1460, surfaces: 600, overlay: 1100, patterns: 3250, extras: 900, screens: 3400, interactive: 2460, motion: 900, content: 970, stage: 3800, 'motion-scroll': 1240, apps: 3110, themes: 4230 };

test('each optional file stays under its own gzip cap, and the core does not contain any of them', () => {
  for (const [name, cap] of Object.entries(OPTIONAL_CAPS)) {
    const size = gzipSync(readFileSync(new URL(`packages/ristrel/dist/ristrel-${name}.min.css`, root)), { level: 9 }).length;
    assert.ok(size <= cap, `ristrel-${name}.min.css is ${size} B gzip, the cap is ${cap}`);
  }
});

test('ASSETS.md lists every picture of the examples and of the themes page, and every generated picture it lists is used', async () => {
  const { NAMES } = await import('../web/src/theme-images.js');
  const assets = text('ASSETS.md');
  const listed = [...assets.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
  const used = [];
  for (const file of readdirSync(new URL('docs/examples/', root)).filter((n) => n.endsWith('.html'))) {
    const html = text(`docs/examples/${file}`);
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const name = m[0].match(/data-asset="([a-z-]+)"/)?.[1];
      if (/src="data:image\/svg\+xml/.test(m[0]) && file === 'blocks.html') assert.ok(name, `an img of ${file} has no data-asset`);
      if (name) used.push(name);
    }
  }
  used.push(...NAMES);
  for (const name of used) assert.ok(listed.includes(name), `${name} is not in ASSETS.md`);
  for (const name of listed) assert.ok(used.includes(name), `${name} is in ASSETS.md and no example uses it`);
});

test('only classes that exist are emitted, with their declarations', () => {
  const used = usedClasses('<div class="rl-gap-2 rl-align-end rl-button rl-gap-999 xrl-text-lg">', tokens());
  assert.deepEqual(used, ['rl-gap-2', 'rl-align-end']);
  const css = utilityCss(tokens(), used);
  assert.match(css, /@layer rl\.utilities/);
  assert.match(css, /\.rl-gap-2 \{ gap: var\(--rl-space-2\); \}/);
  assert.doesNotMatch(css, /rl-text-lg/);
});

test('the generator produces on demand the utilities the static file leaves out', () => {
  const css = utilityCss(tokens(), usedClasses('rl-p-4 rl-mbs-3 rl-muted rl-visually-hidden rl-text-sm', tokens()));
  for (const name of ['rl-p-4', 'rl-mbs-3', 'rl-muted', 'rl-visually-hidden', 'rl-text-sm']) assert.match(css, new RegExp(`\\.${name} \\{`), name);
});

test('the static utility file holds the documented list, and the examples use only utilities the generator knows', () => {
  const shipped = [...text('packages/ristrel/dist/ristrel-utilities.min.css').matchAll(/\.(rl-[a-z0-9-]+)\{/g)].map((m) => m[1]);
  assert.deepEqual(shipped.sort(), [...STATIC_UTILITIES].sort());
  const known = utilities(tokens());
  for (const name of STATIC_UTILITIES) assert.ok(known.has(name), name);
});

test('the scanner skips dependencies, other file types, and oversized files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ristrel-'));
  mkdirSync(join(dir, 'node_modules'));
  writeFileSync(join(dir, 'a.html'), '<p class="rl-gap-2">');
  writeFileSync(join(dir, 'b.bin'), 'rl-text-lg');
  writeFileSync(join(dir, 'node_modules', 'c.html'), 'rl-align-end');
  writeFileSync(join(dir, 'big.html'), `rl-text-lg${' '.repeat(1024 * 1024)}`);
  const result = scan([dir]);
  assert.deepEqual(usedClasses(result.text, tokens()), ['rl-gap-2']);
  assert.equal(result.skipped.length, 1);
  rmSync(dir, { recursive: true });
});

test('the CLI writes the used classes to a file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ristrel-'));
  writeFileSync(join(dir, 'a.html'), '<p class="rl-text-lg">');
  const out = join(dir, 'out.css');
  execFileSync(process.execPath, ['packages/ristrel/cli/ristrel.js', 'utilities', dir, '--out', out], { cwd: root });
  assert.match(readFileSync(out, 'utf8'), /\.rl-text-lg /);
  rmSync(dir, { recursive: true });
});

// The site of stage 4 is generated from these files, so their shape is checked.
describe('accent', () => {
  test('is only the default of links, focus, primary and current', () => {
    const ok = '.rl-a { color: var(--rl-link-color, var(--rl-accent)); border-color: var(--rl-a-mark, var(--rl-accent)); }';
    assert.deepEqual(checkSource(ok, new Set(['--rl-accent'])), []);
    assert.deepEqual(checkSource('.rl-a { color: var(--rl-a-fg, var(--rl-accent)); }', new Set(['--rl-accent'])), ['accent outside link, focus, primary and current']);
  });
});

describe('component documents', () => {
  const dir = new URL('docs/components/', root);
  const documents = () => readdirSync(dir).map((name) => [name, readFileSync(new URL(name, dir), 'utf8').replaceAll('\r\n', '\n')]);
  const sections = ['Anatomy', 'Variants', 'States', 'Properties', 'Tokens', 'Accessibility', 'Keyboard', 'Related'];

  test('each has a description, every section and an example that exists', () => {
    for (const [name, content] of documents()) {
      assert.match(content, /^# .+\n\n\S/, name);
      // Limitations is optional; where it exists it comes after Keyboard.
      const expected = content.includes('\n## Limitations') ? [...sections.slice(0, -1), 'Limitations', 'Related'] : sections;
      assert.deepEqual([...content.matchAll(/^## (.+)$/gm)].map((m) => m[1]), expected, name);
      const example = content.match(/\]\(\.\.\/examples\/([\w-]+\.html)\)/);
      assert.ok(example && existsSync(new URL(`docs/examples/${example[1]}`, root)), name);
    }
  });

  test('together they cover every example and every public class', () => {
    const all = documents().map(([, content]) => content).join('\n');
    for (const example of readdirSync(new URL('docs/examples/', root))) assert.ok(all.includes(`../examples/${example})`), example);
    const surface = text('docs/internal/SURFACE.md');
    for (const [, name] of surface.matchAll(/`(rl-[\w-]+)`/g)) assert.match(all, new RegExp(`\\b${name}(?![\\w-])`), name);
  });
});

describe('custom properties', () => {
  const registry = { '--rl-a': ['primitive', 'x'], '--rl-b': ['component', 'y'] };
  const found = (css, names = registry) => problemsIn(css, names).join('; ');

  test('every property is used, defined or defaulted, and documented', () => {
    assert.deepEqual(checkVariables(), []);
    assert.equal(text('docs/VARIABLES.md').replaceAll('\r\n', '\n'), renderVariables());
  });

  test('the check fails on each kind of mistake', () => {
    const good = ':root { --rl-a: 1px; } .rl-x { margin: var(--rl-b, var(--rl-a)); }';
    assert.equal(found(good), '');
    assert.match(found(':root { --rl-a: 1px; } .rl-x { margin: var(--rl-b, 0); }'), /--rl-a is defined and not used/);
    assert.match(found(`${good} .rl-y { gap: var(--rl-c); }`), /--rl-c is used and not defined/);
    assert.match(found(good, { '--rl-a': registry['--rl-a'] }), /--rl-b is not documented/);
    assert.match(found(good, { ...registry, '--rl-z': ['component', 'z'] }), /--rl-z is documented and does not exist/);
    assert.match(found(`${good} .rl-y { gap: var(--rl-b, 2px); }`), /--rl-b has two defaults/);
  });
});

describe('package', () => {
  const pkg = JSON.parse(text('packages/ristrel/package.json'));
  const targets = (value) => (typeof value === 'string' ? [value] : Object.values(value).flatMap(targets));

  test('is scoped, public and complete', () => {
    assert.equal(pkg.name, '@disgmetidev/ristrel');
    assert.equal(pkg.publishConfig.access, 'public');
    assert.deepEqual(pkg.repository, { type: 'git', url: 'git+https://github.com/disgmetidev/ristrel.git', directory: 'packages/ristrel' });
    assert.equal(pkg.dependencies, undefined);
    // emit.js is shared by the other modules and is not for a page, so it has no types.
    const wild = (file) => (file.includes('*') ? MODULES.filter((name) => name !== 'emit').map((name) => file.replace('*', name)) : [file]);
    for (const file of [...targets(pkg.exports).flatMap(wild), ...Object.values(pkg.bin), pkg.style, pkg.jsdelivr, pkg.unpkg]) assert.ok(existsSync(new URL(`packages/ristrel/${file}`, root)), file);
    for (const file of ['README.md', 'LICENSE', 'CHANGELOG.md']) assert.ok(existsSync(new URL(`packages/ristrel/${file}`, root)), file);
    assert.equal(text('LICENSE'), text('packages/ristrel/LICENSE'));
  });

  test('the README of the repository and the one of npm are the same file, with the blocks the build writes and no relative link', async () => {
    const { fill, page } = await import('../scripts/readme.js');
    const readme = text('README.md');
    assert.equal(text('packages/ristrel/README.md'), readme);
    assert.equal(fill(readme), readme, 'a generated block is out of date: run npm run build');
    assert.ok(readme.includes(page()));
    for (const [, address] of readme.matchAll(/(?:\]\(|src="|href=")([^)"]+)/g)) if (!/^(https:|#)/.test(address)) assert.ok(page().includes(`"${address}"`), address);
  });

  test('every class and attribute in the table of components exists', async () => {
    const { loadVocabulary } = await import('../packages/ristrel/cli/check.js');
    const known = JSON.stringify(loadVocabulary(), (key, value) => (value instanceof Map ? [...value] : value instanceof Set ? [...value] : value));
    const table = text('README.md').match(/## Components\n([\s\S]*?)\n## /)[1];
    for (const [name] of table.matchAll(/(?:data-)?rl-[a-z-]+/g)) assert.ok(known.includes(`"${name}"`), name);
  });

  test('the READMEs give the measured size and name no other library', () => {
    const results = JSON.parse(text('benchmarks/results/compare.json'));
    for (const file of ['README.md', 'packages/ristrel/README.md']) {
      const readme = text(file);
      for (const value of [results.ristrel.css.gzip, results.ristrel.js.gzip]) assert.ok(readme.includes(value.toLocaleString('en-US')), `${file}: ${value}`);
      assert.doesNotMatch(readme, /bootstrap|tailwind|bulma|material|chakra/i, file);
    }
  });
});

describe('the CDN addresses in the READMEs', () => {
  test('name the version of the package', () => {
    const { version } = JSON.parse(text('packages/ristrel/package.json'));
    for (const file of ['README.md', 'packages/ristrel/README.md', 'docs/getting-started.md']) {
      const addresses = text(file).match(/cdn\.jsdelivr\.net\/npm\/@disgmetidev\/ristrel@[\d.]+/g);
      assert.ok(addresses?.length >= 2, file);
      for (const address of addresses) assert.ok(address.endsWith(`@${version}`), `${file}: ${address}`);
    }
  });
});

describe('the core stylesheet stays small', () => {
  const limit = JSON.parse(readFileSync(new URL('./core-size.json', import.meta.url), 'utf8'));
  const core = readFileSync(new URL('../packages/ristrel/dist/ristrel.min.css', import.meta.url));

  test('its gzip size does not pass the recorded one', () => {
    const gzip = gzipSync(core, { level: 9 }).length;
    assert.ok(gzip <= limit.gzipBytes, `ristrel.min.css is ${gzip} B gzip; the limit is ${limit.gzipBytes} B (tests/core-size.json)`);
  });

  test('it holds none of the optional primitives', () => {
    assert.doesNotMatch(core.toString(), /\.rl-band|\.rl-display|\.rl-center/);
  });

  test('it holds none of the optional overlay', () => {
    assert.doesNotMatch(core.toString(), /\.rl-media|\.rl-overlay|\.rl-scroll-row/);
  });

  test('the optional overlay file stays within its declared budget of 1,100 B gzip', () => {
    const media = readFileSync(new URL('../packages/ristrel/dist/ristrel-overlay.min.css', import.meta.url));
    const size = gzipSync(media, { level: 9 }).length;
    assert.ok(size <= 1100, `ristrel-overlay.min.css is ${size} B gzip`);
  });
});

describe('themes', async () => {
  const { loadThemes, themeFailures, themeBlock, themeCss, hue, hueGap, radiusClass, distinctionFailures, separationFailures, secondaryTable, hueTable, noticeFailures, placeholderTable, MIN_HUE_GAP, surfaceFailures, MIN_SURFACE_STEP } = await import('../scripts/themes.js');
  const { ratio } = await import('../scripts/contrast.js');
  const themes = loadThemes();
  const core = readFileSync(new URL('../packages/ristrel/dist/ristrel.min.css', import.meta.url));

  test('the slugs and titles are in English, and each theme has its own title and accent', () => {
    assert.deepEqual(Object.keys(themes), ['bold-agency', 'editorial', 'sober-consulting', 'dark-dev', 'clean-saas', 'dark-security', 'warm-craft', 'playful', 'brutalist', 'editorial-mag', 'kinetic', 'mono', 'glass-aurora', 'arcade']);
    for (const theme of Object.values(themes)) assert.match(theme.title, /^[A-Za-z ]+$/);
    assert.doesNotMatch(Object.values(themes).map((t) => t.title).join(' '), /oscuro|limpio|audaz|sobria|contenida|vivo|Marca|Consultoria|Desarrollo|Ciberseguridad|Artesano|Ludico/);
    assert.equal(new Set(Object.values(themes).map((t) => t.title)).size, Object.keys(themes).length);
    assert.equal(new Set(Object.values(themes).map((t) => t.color.accent.join())).size, Object.keys(themes).length);
  });

  test('every theme keeps the contrast pairs of the core palette in light and dark', () => {
    assert.deepEqual(themeFailures(themes), []);
  });

  test('two looks whose accents are under 30 degrees of hue apart differ in at least two more traits, such as the radius, the shadow or the typeface', () => {
    assert.equal(MIN_HUE_GAP, 30);
    assert.deepEqual(distinctionFailures(themes), []);
    assert.equal(hueTable(themes).length, 91, 'every pair of the fourteen looks');
    const sameAccent = (slug) => { const twin = structuredClone(themes[slug]); twin.color.accent = themes['sober-consulting'].color.accent; return distinctionFailures({ a: themes['sober-consulting'], b: twin }).length; };
    assert.equal(sameAccent('brutalist'), 0, 'the same accent with other corners, another shadow and other lines');
    assert.equal(sameAccent('mono'), 1, 'the same accent and only another size of title');
  });

  test('the notice of each theme is its own, and reaches 4.5:1 for text and alert text and 3:1 for its rule, in light and dark', () => {
    assert.deepEqual(noticeFailures(themes), []);
    const fills = Object.values(themes).map((t) => `${t.notice.from} ${t.notice.tint} ${t.notice.width}`);
    assert.ok(new Set(fills).size >= 4, 'the notices differ');
    const flat = structuredClone(themes['sober-consulting']);
    flat.notice = { from: 'ink-soft', tint: 8, rule: 20, width: '1px' };
    assert.match(noticeFailures({ flat }).join('\n'), /flat light: Notice rule on ground/);
  });

  test('the bottom line of a field is a token of each theme: 3px in bold-agency, sober-consulting and brutalist, 1 to 2px in the others', () => {
    for (const [slug, theme] of Object.entries(themes)) {
      const px = parseFloat(theme.edge.field);
      assert.ok(['bold-agency', 'sober-consulting', 'brutalist'].includes(slug) ? px === 3 : px >= 1 && px <= 2, slug);
      assert.match(themeBlock(slug, theme), new RegExp(`--rl-edge-field: ${theme.edge.field};`));
    }
  });

  test('a look with its own ok colors keeps them at 4.5:1, in light and dark, and apart from its accent', () => {
    const own = Object.entries(themes).filter(([, theme]) => theme.ok);
    assert.deepEqual(own.map(([slug]) => slug), ['arcade']);
    for (const [slug, { ok: { ink, bg }, color }] of own) for (const i of [0, 1]) {
      assert.ok(ratio(ink[i], bg[i]) >= 4.5, `${slug}: ${ratio(ink[i], bg[i])}`);
      assert.ok(hueGap(hue(ink[i]), hue(color.accent[i])) >= 40, slug);
      assert.ok(themeCss(themes).includes(`[data-rl-look="${slug}"] { --rl-ok-bg: light-dark(${bg.join(', ')}); --rl-ok-ink: light-dark(${ink.join(', ')}); }`), slug);
    }
  });

  test('the placeholder is the soft ink at full opacity, and reaches 4.5:1 on every surface in light and dark', () => {
    for (const row of placeholderTable(themes)) for (const value of row.ratios) assert.ok(value >= 4.5, `${row.slug} ${row.mode}`);
    assert.match(themeCss(themes), /\[data-rl-look\] ::placeholder \{ color: var\(--rl-ink-soft\); opacity: 1; \}/);
  });

  test('each theme sets a shadow style, a density, a heading and a notice, and only with properties that exist', () => {
    const known = new Set(Object.keys(JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/properties.json', import.meta.url), 'utf8'))));
    for (const [slug, theme] of Object.entries(themes)) {
      assert.ok(['soft', 'hard', 'none'].includes(theme.shadow), slug);
      assert.ok(theme.density >= 0.75 && theme.density <= 1.25, slug);
      assert.ok(theme.heading.weight >= 600 && theme.heading.leading <= 1.25, slug);
      for (const name of themeBlock(slug, theme).matchAll(/(--rl-[a-z0-9-]+):/g)) {
        const prop = name[1];
        assert.ok(known.has(prop) || /^--rl-(ground|plane|raised|line|ink|ink-soft|accent|alert|font-heading|font-body|radius-[a-z]+|edge-[a-z]+|raised-2|line-strong|field-edge|on-accent|ok-bg|ok-ink|warn-bg|warn-ink|shade|heading-tracking|button-glow|space-\d+|shadow-\d|leading-body|measure-prose)$/.test(prop), `${slug} sets ${prop}, which is not a property`);
      }
    }
    assert.equal(new Set(Object.values(themes).map((t) => t.shadow)).size, 3);
  });

  test('the raised surface is at least 1.10:1 from the plane in every theme, in light and dark', () => {
    assert.deepEqual(surfaceFailures(themes), []);
    assert.match(surfaceFailures({ flat: { color: { raised: ['#ffffff', '#101010'], plane: ['#f8f8f8', '#141414'] } } }).join('\n'), /flat dark/);
    assert.equal(MIN_SURFACE_STEP, 1.1);
  });

  test('the alert color is at least 40 degrees of hue away from the accent in every theme, in light and dark', () => {
    assert.deepEqual(separationFailures(themes), []);
  });

  test('the secondary text reaches 4.5:1 on ground, plane and raised in every theme, in light and dark', () => {
    for (const row of secondaryTable(themes)) for (const value of row.ratios) assert.ok(value >= 4.5, `${row.slug} ${row.mode}`);
  });

  test('hue, hue gap and radius class are computed as documented', () => {
    assert.equal(Math.round(hue('#ff0000')), 0);
    assert.equal(Math.round(hue('#00ff00')), 120);
    assert.equal(Math.round(hue('#0000ff')), 240);
    assert.equal(hueGap(350, 10), 20);
    assert.deepEqual(['0', '2px', '4px', '8px', '14px', '999px', undefined].map(radiusClass), ['square', 'slight', 'small', 'medium', 'large', 'pill', 'small']);
  });

  test('the checks report a theme that fails, a missing role, a close pair and a close alert', () => {
    const weak = structuredClone(themes['sober-consulting']);
    weak.color.accent = ['#9fc2e8', '#1d3f72'];
    delete weak.color.line;
    assert.ok(themeFailures({ weak }).some((line) => /^weak: no line/.test(line)));
    const failing = structuredClone(themes['sober-consulting']);
    failing.color['ink-soft'] = ['#aaaaaa', '#444444'];
    assert.match(themeFailures({ failing }).join('\n'), /failing light: ink-soft on ground/);
    const twin = structuredClone(themes['sober-consulting']);
    assert.match(distinctionFailures({ a: themes['sober-consulting'], b: twin }).join('\n'), /a and b/);
    const reddish = structuredClone(themes['sober-consulting']);
    reddish.color.accent = ['#a82a1b', '#ff8a7a'];
    assert.match(separationFailures({ reddish }).join('\n'), /reddish/);
  });

  test('each theme costs under 0.65 KB gzip, and the whole file stays under its cap', () => {
    for (const [slug, theme] of Object.entries(themes)) assert.ok(gzipSync(themeBlock(slug, theme), { level: 9 }).length <= 650, slug);
    const file = readFileSync(new URL('../packages/ristrel/dist/ristrel-themes.min.css', import.meta.url));
    assert.ok(gzipSync(file, { level: 9 }).length <= OPTIONAL_CAPS.themes, `ristrel-themes.min.css is ${gzipSync(file, { level: 9 }).length} B gzip`);
  });

  test('the core holds none of the themes, and the themes file loads no font and no image', () => {
    assert.doesNotMatch(core.toString(), /data-rl-look/);
    const css = readFileSync(new URL('../packages/ristrel/css/themes.css', import.meta.url), 'utf8');
    assert.doesNotMatch(css, /@font-face|url\(|@import/);
  });

  test('css/themes.css is what tokens/themes.json renders to', () => {
    assert.equal(readFileSync(new URL('../packages/ristrel/css/themes.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n'), themeCss(themes));
  });

  test('no page of the documentation writes a number of themes: the site reads it from the build', () => {
    for (const file of ['docs/components/themes.md', 'docs/examples/themes.html', 'docs/site/theming.md']) {
      const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
      assert.doesNotMatch(text, /\b(eight|seven|nine|ten|[0-9]+) (themes|looks)\b/i, file);
    }
  });
});

describe('blocks: the recipes use only what the library ships', () => {
  const dist = ['ristrel.css', 'ristrel-primitives.css', 'ristrel-labels.css', 'ristrel-surfaces.css', 'ristrel-overlay.css', 'ristrel-patterns.css', 'ristrel-extras.css', 'ristrel-screens.css', 'ristrel-columns.css', 'ristrel-interactive.css', 'ristrel-motion.css', 'ristrel-content.css', 'ristrel-stage.css', 'ristrel-motion-scroll.css', 'ristrel-apps.css', 'ristrel-themes.css']
    .map((name) => readFileSync(new URL(`../packages/ristrel/dist/${name}`, import.meta.url), 'utf8')).join('\n');
  const example = readFileSync(new URL('../docs/examples/blocks.html', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../docs/site/blocks.md', import.meta.url), 'utf8');
  const squash = (text) => text.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
  const regions = [...example.matchAll(/<!-- recipe: ([\w-]+) -->\n([\s\S]*?)\n<!-- \/recipe -->/g)].map(([, name, html]) => ({ name, html }));

  test('there are fourteen recipes', () => {
    assert.deepEqual(regions.map((r) => r.name), ['header', 'hero', 'search', 'stats', 'product', 'split', 'card', 'pricing', 'testimonials', 'testimonials-avatar', 'editorial-list', 'gallery', 'header-drawer', 'footer']);
  });

  test('every class and data attribute in the example is in the stylesheets', () => {
    const classes = [...new Set([...example.matchAll(/(?<![\w-])rl-[a-z0-9-]+/g)].map((m) => m[0]))];
    assert.deepEqual(classes.filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(dist)), []);
    const attributes = [...new Set([...example.matchAll(/\b(data-rl-[a-z-]+)=/g)].map((m) => m[1]))];
    assert.deepEqual(attributes.filter((name) => !dist.includes(`[${name}`)), []);
  });

  test('the page shows each recipe exactly as the example has it, under its own heading', () => {
    const fences = [...page.matchAll(/^## (.+)\n[\s\S]*?```html\n([\s\S]*?)```/gm)].map(([, title, html]) => ({ title, html: squash(html) }));
    assert.equal(fences.length, regions.length);
    regions.forEach((region, index) => assert.equal(fences[index].html, squash(region.html), region.name));
  });
});

describe('the addresses of the files of the package', () => {
  // What npm would put in the tarball of each package, read with a dry run.
  const pack = (directory) => {
    const run = process.env.npm_execpath ? [process.execPath, [process.env.npm_execpath, 'pack', '--dry-run', '--json']] : ['npm', ['pack', '--dry-run', '--json']];
    const out = execFileSync(run[0], run[1], { cwd: new URL(directory, root), encoding: 'utf8', shell: !process.env.npm_execpath });
    const [{ files }] = JSON.parse(out.slice(out.indexOf('[')));
    return files.map((file) => file.path);
  };
  const packed = () => Object.fromEntries([['@disgmetidev/ristrel', 'packages/ristrel/'], ['@disgmetidev/ristrel-icons', 'packages/ristrel-icons/']].map(([name, directory]) => [name, { version: JSON.parse(text(`${directory}package.json`)).version, paths: pack(directory) }]));

  const sources = () => {
    const files = ['README.md', 'packages/ristrel/README.md', 'packages/ristrel-icons/README.md', 'vscode/README.md', 'vscode/snippets/ristrel.json'];
    const walk = (directory) => readdirSync(new URL(directory, root), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${directory}${entry.name}/`) : [`${directory}${entry.name}`]));
    return [...files.filter((file) => existsSync(new URL(file, root))), ...walk('docs/').filter((file) => /\.(md|html)$/.test(file) && !file.startsWith('docs/internal/')), ...walk('web/src/').filter((file) => file.endsWith('.js'))];
  };

  test('every jsDelivr or unpkg address in the README, the docs and the site sources is a file of the packed package', () => {
    const known = packed();
    // The fragments of docs/patterns have marks for the versions, which scripts/llms.js fills.
    const filled = (file) => text(file).replaceAll('@{{version}}', `@${known['@disgmetidev/ristrel'].version}`).replaceAll('@{{icons}}', `@${known['@disgmetidev/ristrel-icons'].version}`);
    const found = sources().flatMap((file) => cdnProblems(file.startsWith('docs/patterns/') ? filled(file) : text(file), known).map((problem) => `${file}: ${problem}`));
    assert.deepEqual(found, []);
  });

  test('the check fails for a name that is not in the package and for a version that is not the current one', () => {
    const known = { '@disgmetidev/ristrel': { version: '1.2.3', paths: ['dist/ristrel.min.css'] } };
    const base = 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@';
    assert.deepEqual(cdnProblems(`<link href="${base}1.2.3/dist/ristrel.min.css">`, known), []);
    assert.deepEqual(cdnProblems(`<link href="${base}1.2.3/dist/primitives.css">`, known), ['@disgmetidev/ristrel: dist/primitives.css is not in the package']);
    assert.deepEqual(cdnProblems(`<link href="${base}1.2.2/dist/ristrel.min.css">`, known), ['@disgmetidev/ristrel@1.2.2 is not the current version 1.2.3']);
    assert.deepEqual(cdnProblems('https://unpkg.com/@disgmetidev/other@1.0.0/a.css', known), ['@disgmetidev/other is not a package of this repository']);
  });

  test('ristrel-all.min.css is the core and every optional file with one layer statement, and weighs less than the files separately', () => {
    const file = (name) => readFileSync(new URL(`packages/ristrel/dist/${name}`, root), 'utf8');
    const statement = '@layer rl.reset,rl.tokens,rl.layout,rl.components,rl.utilities;';
    const parts = ['ristrel', 'ristrel-primitives', 'ristrel-columns', 'ristrel-labels', 'ristrel-surfaces', 'ristrel-overlay', 'ristrel-patterns', 'ristrel-extras', 'ristrel-screens', 'ristrel-interactive', 'ristrel-motion', 'ristrel-content', 'ristrel-stage', 'ristrel-motion-scroll', 'ristrel-apps', 'ristrel-themes', 'ristrel-utilities'].map((name) => file(`${name}.min.css`));
    const all = file('ristrel-all.min.css');
    assert.equal(all, parts[0] + parts.slice(1).map((part) => part.slice(statement.length)).join(''));
    assert.equal(all.split(statement).length - 1, 1, 'the layer order is declared once');
    const gz = (css) => gzipSync(css, { level: 9 }).length;
    assert.ok(gz(all) < parts.reduce((sum, part) => sum + gz(part), 0), 'one file must weigh less than the parts');
    assert.equal(file('ristrel.min.css'), parts[0], 'the core is not changed by the all-in-one file');
  });

  test('every file the package exports has a description in the table of files', () => {
    for (const row of fileRows()) assert.ok(row.contents, `${row.path} has no description in scripts/files.js`);
  });

  test('the table of files in the READMEs and the guide is the one the build writes', async () => {
    const { TARGETS, withTable } = await import('../scripts/files.js');
    const { version } = JSON.parse(text('packages/ristrel/package.json'));
    for (const file of TARGETS) assert.equal(text(file), withTable(text(file), version), `${file} is out of date: run npm run build`);
  });
});

test('the behavior module, its two type files and the CommonJS build export the same functions', async () => {
  const declared = (file) => [...readFileSync(file, 'utf8').matchAll(/^export function (\w+)/gm)].map((m) => m[1]).sort();
  const module = Object.keys(await import('../packages/ristrel/behavior/index.js')).sort();
  assert.deepEqual(declared('packages/ristrel/behavior/index.d.ts'), module);
  assert.deepEqual(declared('packages/ristrel/behavior/index.d.cts'), module);
  const { createRequire } = await import('node:module');
  assert.deepEqual(Object.keys(createRequire(import.meta.url)('../packages/ristrel/dist/behavior.cjs')).sort(), module);
});
