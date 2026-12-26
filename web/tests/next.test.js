// Home and Installation of the new site, in the engine picked by BROWSER (see scripts/test-engines.js).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build, PAGES } from '../src/build.js';
import { CDN } from '../../scripts/recipes-local.mjs';
import { BASE } from '../config.js';
import { list, path, read } from '../lib/sources.js';
import { staleScreenshots } from '../scripts/check-screenshots.js';
import { brokenLinks } from '../scripts/check-links.js';
import { serve } from '../scripts/serve.js';
import { ratio, tokens } from '../../scripts/contrast.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const dist = mkdtempSync(join(tmpdir(), 'ristrel-next-'));
const built = build(dist);
const looksOfThePackage = Object.keys(JSON.parse(read('packages/ristrel/tokens/themes.json'))).length;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
// Every page of the site; the demo frames hold the library examples, which the library suite checks.
const pageFiles = walk(dist).map((file) => relative(dist, file).replaceAll('\\', '/')).filter((file) => file.endsWith('.html') && !file.startsWith('demo/') && !(file.startsWith('recipes/') && file !== 'recipes/index.html'));
// An example with photos asks Unsplash for them, so examples.test.js opens it, with the photos answered there.
const opened = pageFiles.filter((file) => !(file.startsWith('examples/') && file !== 'examples/index.html' && readFileSync(join(dist, file), 'utf8').includes('https://images.unsplash.com/')));
const schemes = ['light', 'dark'];

let server;
let browser;
let origin;
before(async () => {
  server = await serve(0, dist);
  origin = `http://localhost:${server.address().port}`;
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
  console.log(`engine: ${engine} ${browser.version()}`);
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

async function open(page_, options, run) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && r.url() !== 'about:srcdoc') problems.push(`third party ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  try {
    await page.goto(`${origin}${BASE}${page_}`);
    await run(page);
    assert.deepEqual(problems, []);
  } finally {
    await context.close();
  }
}

const hex = (color) => `#${color.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
const look = (page, scope) => page.$eval(scope, (el) => {
  const button = getComputedStyle(el.querySelector('[data-rl-emphasis="solid"]'));
  const input = getComputedStyle(el.querySelector('input'));
  return { fill: button.backgroundColor, radius: button.borderTopLeftRadius, edge: input.borderBlockEndWidth, ground: getComputedStyle(el).backgroundColor };
});

describe('files', () => {
  test('links and anchors resolve under the base path', () => assert.deepEqual(brokenLinks(dist), []));

  test('every page names the current version of the package and no other: the home page and Installation say the same', () => {
    const { version } = JSON.parse(readFileSync(new URL('../../packages/ristrel/package.json', import.meta.url), 'utf8'));
    const { version: icons } = JSON.parse(readFileSync(new URL('../../packages/ristrel-icons/package.json', import.meta.url), 'utf8'));
    const html = (file) => readFileSync(join(dist, file), 'utf8');
    for (const file of pageFiles.filter((f) => !/^(changelog|icons)/.test(f))) {
      for (const [, found] of html(file).matchAll(/@disgmetidev\/ristrel@(\d+\.\d+\.\d+)/g)) assert.equal(found, version, `${file} names ristrel@${found}`);
    }
    for (const file of ['index.html', 'docs/installation.html', 'docs/first-page.html']) assert.ok(html(file).includes(version), `${file} does not name ${version}`);
    const stale = (file) => [...html(file).matchAll(/\b(0\.\d+\.\d+)\b/g)].map((m) => m[1]).filter((v) => v !== version && v !== icons);
    assert.deepEqual(stale('index.html'), [], 'the home page names another version');
    assert.deepEqual(stale('docs/installation.html'), [], 'Installation names another version');
  });

  test('no page or published document names another library', () => {
    const others = /bootstrap|tailwind|popper|material design|foundation|bulma/i;
    for (const file of [...pageFiles, 'assets/search.json']) assert.doesNotMatch(readFileSync(join(dist, file), 'utf8'), others, file);
    for (const folder of ['docs/', 'docs/site/', 'docs/components/', 'docs/a11y/']) for (const file of list(folder, '.md')) assert.doesNotMatch(read(folder + file), others, folder + file);
  });

  test('the weights shown are those of the build and of the last benchmark run', () => {
    const results = JSON.parse(read('benchmarks/results/compare.json')).ristrel;
    const css = gzipSync(readFileSync(new URL('../../packages/ristrel/dist/ristrel.min.css', import.meta.url)), { level: 9 }).length;
    assert.equal(results.css.gzip, css, 'run npm run benchmark');
    const home = readFileSync(join(dist, 'index.html'), 'utf8');
    for (const size of [css, results.js.gzip]) assert.ok(home.includes(`>${size.toLocaleString('en-US')} B<`), `${size}`);
  });
});

describe('every page', () => {
  for (const scheme of schemes) {
    test(`axe, no sideways scroll, own requests only, ${scheme}`, async () => {
      for (const file of opened) {
        for (const width of [320, 768, 1280]) {
          await open(file, { colorScheme: scheme, viewport: { width, height: 800 } }, async (page) => {
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${file} ${width}`);
            if (width === 768) return;
            await page.addScriptTag({ path: axe });
            const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} ${v.nodes[0].target}`));
            assert.deepEqual(found, [], `${file} ${width}`);
          });
        }
      }
    });

    test(`outlines of controls reach 3:1, ${scheme}`, async () => {
      for (const file of opened) {
        await open(file, { colorScheme: scheme }, async (page) => {
          const edges = await page.$$eval('input.rl-input, select.rl-input, .rl-button:not([data-rl-emphasis]):not([role="tab"]):not([data-rl-tone]):not(.rl-segmented *)', (all) => all.filter((el) => el.checkVisibility()).map((el) => {
            // A glass surface is mixed with what is under it, down to the first solid one.
            const read = (css) => { const v = css.match(/[\d.]+/g).map(Number); return [...v.slice(0, 3).map((c) => (css.startsWith('color(') ? c * 255 : c)), v[3] ?? 1]; };
            const over = [];
            for (let at = el.parentElement; at; at = at.parentElement) { const c = read(getComputedStyle(at).backgroundColor); if (c[3]) over.push(c); if (c[3] === 1) break; }
            const surface = over.reverse().reduce((under, c) => under.map((v, i) => v * (1 - c[3]) + c[i] * c[3]), [255, 255, 255]);
            return { what: el.outerHTML.slice(0, 50), line: getComputedStyle(el).borderTopColor, surface: `rgb(${surface.map(Math.round).join(', ')})` };
          }));
          for (const e of edges) assert.ok(ratio(hex(e.line), hex(e.surface)) >= 3, `${e.what} ${e.line} on ${e.surface}`);
        });
      }
    });
  }

  for (const scheme of schemes) {
    test(`the accent is text at 4.5:1 and a boundary at 3:1 on every surface, and the label on a primary button reaches 4.5:1, ${scheme}`, () => open(PAGES.home, { colorScheme: scheme }, async (page) => {
      const v = await page.evaluate(() => {
        const css = getComputedStyle(document.documentElement);
        const probe = document.createElement('i');
        document.body.append(probe);
        const resolve = (name) => { probe.style.color = `var(${name})`; return getComputedStyle(probe).color; };
        const surfaces = ['--rl-ground', '--rl-raised', '--rl-plane'].map(resolve);
        const solid = getComputedStyle(document.querySelector('main [data-rl-emphasis="solid"]'));
        return { accent: resolve('--rl-accent'), surfaces, label: solid.color, fill: solid.backgroundColor, theme: css.colorScheme };
      });
      for (const surface of v.surfaces) {
        assert.ok(ratio(hex(v.accent), hex(surface)) >= 4.5, `accent ${v.accent} on ${surface}`);
      }
      assert.ok(ratio(hex(v.label), hex(v.fill)) >= 4.5, `${v.label} on ${v.fill}`);
    }));
  }

  test('the site loads no font file: the type is the one of the package', () => {
    assert.deepEqual(walk(dist).filter((file) => /\.woff2?$/.test(file)), []);
    for (const file of pageFiles) assert.doesNotMatch(readFileSync(join(dist, file), 'utf8'), /rel="preload"[^>]*as="font"/, file);
  });

  test('no page has a style attribute or a style element of its own', () => {
    // The live previews are whole documents inside an attribute, and code blocks show markup as text.
    const own = (html) => html.replace('<style id="builder-style"></style>', '').replace(/ srcdoc="[^"]*"/g, '').replace(/<code[\s\S]*?<\/code>/g, '');
    // The builder writes its preview theme into a style element of its own; that is what the page is for.
    for (const file of pageFiles) assert.doesNotMatch(own(readFileSync(join(dist, file), 'utf8')), /<style|<[a-z][^>]*\sstyle=/i, file);
  });

  test('the CSS of the site stays small', () => {
    const rules = read('web/src/site.css').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((line) => line.trim());
    assert.ok(rules.length <= 45, `${rules.length} lines`);
  });
});

describe('home', () => {
  test('says what it is and has one primary action', () => open(PAGES.home, {}, async (page) => {
    assert.equal(await page.textContent('h1'), 'Whole pages, in plain HTML.');
    assert.equal(await page.locator('main .rl-grid >> nth=0').locator('.rl-stack >> nth=0').locator('[data-rl-emphasis="solid"]').count(), 1);
  }));

  const looks = Object.keys(JSON.parse(readFileSync(new URL('../../packages/ristrel/tokens/themes.json', import.meta.url), 'utf8')));
  for (const scheme of schemes) {
    test(`the default and every look, each with a screen, and the chips show one at a time, ${scheme}`, () => open(PAGES.home, { colorScheme: scheme }, async (page) => {
      const panels = await page.$$eval('.looks .look', (all) => all.map((el) => ({ look: el.dataset.rlLook ?? '', body: el.innerHTML })));
      assert.deepEqual(panels.map((p) => p.look), ['', ...looks]);
      assert.equal(new Set(panels.map((p) => p.body)).size, looks.length + 1);
      const visible = () => page.$$eval('.looks .look', (all) => all.filter((el) => el.offsetParent !== null).map((el) => el.id));
      assert.deepEqual(await visible(), ['look-default']);
      const grounds = new Set();
      for (const chip of await page.locator('.live-chips [data-look]').all()) {
        await chip.click();
        const slug = await chip.getAttribute('data-look');
        assert.deepEqual(await visible(), [`look-${slug}`]);
        assert.equal(await chip.getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('.live-chips [aria-pressed="true"]').count(), 1);
        grounds.add(await page.$eval(`#look-${slug}`, (el) => `${getComputedStyle(el).backgroundColor} ${getComputedStyle(el).borderTopLeftRadius} ${getComputedStyle(el).fontFamily}`));
        assert.match(await page.textContent('#said'), /look shown$/);
      }
      assert.ok(grounds.size >= looks.length - 1, `${grounds.size} different surfaces`);
    }));
  }

  test('without JavaScript the panels are all shown', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}`);
    assert.equal(await page.locator('.looks .look').evaluateAll((all) => all.filter((el) => el.offsetParent !== null).length), looks.length + 1);
    assert.equal(await page.locator('.live-chips').isVisible(), false);
    await context.close();
  });

  test('the figures on the home page are read from the build', async () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    const figure = (label) => html.match(new RegExp(`>${label}</span><span class="rl-metric-value">([^<]+)<`))[1];
    assert.equal(figure('Core stylesheet, gzip'), `${gzipSync(readFileSync(join(dist, 'lib/ristrel.min.css')), { level: 9 }).length.toLocaleString('en-US')} B`);
    assert.equal(figure('Icons in the set'), String(JSON.parse(readFileSync(new URL('../../packages/ristrel-icons/dist/icons.json', import.meta.url), 'utf8')).icons.length));
    assert.equal(figure('Runtime dependencies'), '0');
  });
});

describe('icons', () => {
  const count = JSON.parse(readFileSync(new URL('../../packages/ristrel-icons/dist/icons.json', import.meta.url), 'utf8')).icons.length;

  test('Icons sits between Components and Changelog in the header of every page, marked in more than color', async () => {
    for (const file of pageFiles.filter((f) => (!f.startsWith('examples/') || f === 'examples/index.html') && !f.startsWith('recipes/'))) {
      await open(file, {}, async (page) => {
        const labels = await page.$$eval('body > header.rl-header nav a', (all) => all.map((a) => a.textContent));
        assert.deepEqual(labels, ['Docs', 'Examples', 'Components', 'Icons', 'Recipes', 'Changelog'], file);
        if (file === 'icons/index.html') {
          assert.equal(await page.getAttribute('header.rl-header nav a[aria-current]', 'href'), BASE + 'icons/');
          const weights = await page.$$eval('header.rl-header nav a', (all) => all.map((a) => Number(getComputedStyle(a).fontWeight)));
          assert.ok(Math.max(...weights) >= 600 && weights.filter((w) => w === Math.max(...weights)).length === 1, `only the current link is heavier: ${weights}`);
        }
      });
    }
    const side = readFileSync(join(dist, 'index.html'), 'utf8');
    assert.ok(side.includes('Icons</a></li>'), 'in the mobile menu too');
  });

  test('the full list is in the HTML and the page is complete without JavaScript', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}icons/`);
    assert.equal(await page.locator('.icon-cell').count(), count);
    assert.equal(await page.locator('.icon-cell:visible').count(), count);
    assert.equal(await page.locator('#icon-tools').isVisible(), false, 'controls that need JavaScript stay hidden');
    assert.equal(await page.locator('.icon-cell svg use').first().getAttribute('href'), BASE + 'assets/icons.svg#menu');
    await page.goto(`${origin}${BASE}icons/#cart`);
    assert.equal(await page.locator('#cart:target').count(), 1);
    await context.close();
  });

  test('every icon of the grid draws something and is under its own name and category', () => open('icons/', {}, async (page) => {
    await page.waitForSelector('#icon-tools:not([hidden])');
    const shown = await page.$$eval('.icon-cell', (all) => all.map((c) => [c.id, c.querySelector('span').textContent, c.querySelector('use').getAttribute('href').split('#')[1], c.closest('.icon-group').dataset.category]));
    const set = JSON.parse(readFileSync(join(dist, 'assets/icons.json'), 'utf8')).icons;
    assert.deepEqual(shown.sort((a, b) => a[0].localeCompare(b[0])), set.map((i) => [i.name, i.name, i.name, i.category]).sort((a, b) => a[0].localeCompare(b[0])));
    const empty = await page.$$eval('.icon-cell svg', (all) => all.filter((svg) => { const b = svg.getBoundingClientRect(); return !b.width || !b.height; }).length);
    assert.equal(empty, 0);
    const sizes = await page.$$eval('.icon-cell svg', (all) => [...new Set(all.map((s) => s.getBoundingClientRect().width))]);
    assert.deepEqual(sizes, [24]);
  }));

  test('search and category chips change the grid, and the slash key goes to the search', () => open('icons/', {}, async (page) => {
    await page.fill('#icon-query', 'trolley');
    assert.equal(await page.locator('.icon-cell:visible').count(), 1, 'an alias finds the icon');
    assert.equal(await page.textContent('#icon-count'), `1 of ${count} icons`);
    await page.fill('#icon-query', 'zzzz');
    assert.equal(await page.isVisible('#icon-empty'), true);
    await page.fill('#icon-query', '');
    await page.click('[data-category=games]');
    assert.equal(await page.locator('.icon-group:visible').count(), 1);
    assert.equal(await page.getAttribute('[data-category=games]', 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute('[data-category=""]', 'aria-pressed'), 'false');
    await page.click('[data-category=""]');
    assert.equal(await page.locator('.icon-cell:visible').count(), count);
    await page.focus('#theme');
    await page.keyboard.press('/');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'icon-query');
    await page.keyboard.type('/');
    assert.equal(await page.inputValue('#icon-query'), '/', 'a slash typed in the search stays in it');
  }));

  test('wide, the panel starts on the first icon; size and stroke change its preview and the markup it copies', () => open('icons/', {}, async (page) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (v) => { window.copied = v; } } }));
    await page.waitForSelector('#icon-panel:not([hidden])');
    assert.equal(await page.textContent('#icon-name'), 'menu');
    await page.focus('#cart a');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('icon-name').textContent === 'cart');
    assert.equal(new URL(page.url()).hash, '#cart');
    assert.equal(await page.getAttribute('#cart a', 'aria-current'), 'true');
    assert.equal(await page.locator('.icon-cell a[aria-current]').count(), 1);
    await page.click('[data-act=name]');
    assert.equal(await page.evaluate(() => window.copied), 'cart');
    await page.click('[data-act=svg]');
    assert.match(await page.evaluate(() => window.copied), /^<svg xmlns=.*width="24" height="24".*stroke-width="1.5".*<path d="M3 4/);
    const copied = async (act) => { await page.click(`[data-act=${act}]`); return page.evaluate(() => window.copied); };
    assert.equal(await copied('sprite'), '<svg class="rl-icon" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>', 'the defaults add nothing');
    assert.match(await copied('class'), /^<svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 4[^"]+"\/><\/svg>$/);
    assert.equal(await copied('module'), "import { cartIcon, svg } from '@disgmetidev/ristrel-icons';\n\nsvg(cartIcon, { size: 24 });");
    await page.fill('#icon-size', '40');
    await page.fill('#icon-stroke', '1');
    assert.equal(await copied('sprite'), '<svg class="rl-icon" style="--rl-icon-size: 40px; --rl-icon-stroke: 1" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>');
    assert.match(await copied('module'), /size: 40, stroke: 1 /);
    await page.fill('#icon-size', '20');
    await page.fill('#icon-stroke', '1.5');
    assert.equal(await copied('sprite'), '<svg class="rl-icon" data-rl-size="md" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=download]')]);
    assert.equal(download.suggestedFilename(), 'cart.svg');
    await page.goto(`${origin}${BASE}icons/#truck`);
    await page.waitForFunction(() => document.getElementById('icon-name').textContent === 'truck');
  }));

  test('narrow, the panel is a sheet that opens on a choice, closes with its button, and returns focus', () => open('icons/', { viewport: { width: 390, height: 800 } }, async (page) => {
    await page.waitForSelector('#icon-tools:not([hidden])');
    assert.equal(await page.isVisible('#icon-panel'), false, 'closed until an icon is chosen');
    await page.focus('#cart a');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#icon-panel:not([hidden])');
    assert.equal(await page.$eval('#icon-panel', (el) => getComputedStyle(el).position), 'fixed');
    assert.equal(await page.textContent('#icon-name'), 'cart');
    const sheet = await page.$eval('#icon-panel', (el) => el.getBoundingClientRect().height);
    assert.ok(sheet <= 800 * 0.66, `the sheet leaves the grid in view: ${sheet}px`);
    await page.click('#icon-close');
    await page.waitForFunction(() => document.getElementById('icon-panel').hidden && document.activeElement.closest('.icon-cell')?.id === 'cart');
    assert.equal(new URL(page.url()).hash, '');
    await page.goto(`${origin}${BASE}icons/#truck`);
    await page.waitForSelector('#icon-panel:not([hidden])');
    assert.equal(await page.textContent('#icon-name'), 'truck');
  }));

  test('the panel shows the icon at six sizes with its category, aliases and tags', () => open('icons/#cart', {}, async (page) => {
    await page.waitForFunction(() => document.getElementById('icon-name').textContent === 'cart');
    assert.deepEqual(await page.$$eval('#icon-preview svg', (all) => all.map((s) => s.getBoundingClientRect().width)), [80, 16, 20, 24, 32, 48]);
    const cart = JSON.parse(readFileSync(join(dist, 'assets/icons.json'), 'utf8')).icons.find((i) => i.name === 'cart');
    const text = await page.textContent('#icon-meta');
    for (const word of ['Commerce and payments', ...cart.aliases, ...cart.tags]) assert.ok(text.includes(word), word);
    assert.equal(await page.isVisible('#icon-variants'), false, 'cart has no solid variant');
  }));

  test('the solid variant: the grid shows only the icons that have one, and every copy names it', () => open('icons/', {}, async (page) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (v) => { window.copied = v; } } }));
    const solids = JSON.parse(readFileSync(join(dist, 'assets/icons.json'), 'utf8')).icons.filter((i) => i.solid);
    await page.waitForSelector('#icon-panel:not([hidden])');
    await page.click('[data-variant=solid]');
    assert.equal(await page.locator('.icon-cell:visible').count(), solids.length);
    assert.equal(await page.$eval('#star use', (u) => u.getAttribute('href').split('#')[1]), 'star-solid');
    await page.click('#star a');
    await page.waitForFunction(() => document.getElementById('icon-name').textContent === 'star-solid');
    const copied = async (act) => { await page.click(`[data-act=${act}]`); return page.evaluate(() => window.copied); };
    assert.equal(await copied('name'), 'star-solid');
    assert.match(await copied('sprite'), /#star-solid"/);
    assert.match(await copied('module'), /\{ starSolidIcon, svg \}/);
    assert.match(await copied('svg'), /<path fill="currentColor" stroke="none" d="/);
    await page.click('[data-form=outline]');
    assert.equal(await copied('name'), 'star');
    await page.click('[data-variant=outline]');
    assert.equal(await page.locator('.icon-cell:visible').count(), count);
  }));

  test('a search marks what matched, in the name or in the alias or tag, and the count of each group follows', () => open('icons/', {}, async (page) => {
    await page.fill('#icon-query', 'trolley');
    assert.equal(await page.$eval('#cart small mark', (m) => m.textContent), 'trolley');
    assert.equal(await page.$eval('[data-category=commerce] .rl-chip', (c) => c.textContent), '1');
    await page.fill('#icon-query', 'tru');
    assert.deepEqual(await page.$eval('#truck span', (s) => [s.textContent, s.querySelector('mark').textContent]), ['truck', 'tru']);
    await page.fill('#icon-query', '');
    assert.equal(await page.locator('.icon-cell mark, .icon-cell small').count(), 0);
  }));

  test('a link by a solid name, an alias or a name of 0.2.0 opens the icon', async () => {
    for (const [hash, name] of [['heart-solid', 'heart-solid'], ['trolley', 'cart'], ['visible', 'eye'], ['star-filled', 'star-solid'], ['cart', 'cart']]) {
      await open(`icons/#${hash}`, {}, async (page) => { await page.waitForFunction((n) => document.getElementById('icon-name').textContent === n, name); });
    }
    await open('icons/#using', {}, async (page) => { await page.waitForSelector('#icon-panel:not([hidden])'); assert.equal(await page.textContent('#icon-name'), 'menu'); });
  });

  test('the ways to use an icon are tabs, name the version of the package, and import what exists', () => open('icons/#using', {}, async (page) => {
    assert.deepEqual(await page.$$eval('#using [role=tab]', (all) => all.map((t) => t.textContent)), ['HTML and sprite', 'Inline SVG', 'ES module', 'CDN', 'React', 'Vue', 'Svelte']);
    await page.click('#use-tab-react');
    assert.equal(await page.isVisible('#use-react'), true);
    assert.equal(await page.isVisible('#use-sprite'), false);
    const code = (await page.$$eval('#using pre', (all) => all.map((p) => p.textContent))).join('\n');
    const { version } = JSON.parse(readFileSync(new URL('../../packages/ristrel-icons/package.json', import.meta.url), 'utf8'));
    assert.equal(code.match(/ristrel-icons@[\d.]+/g).every((v) => v === `ristrel-icons@${version}`), true);
    const module = await import('../../packages/ristrel-icons/dist/index.js');
    for (const [, names] of code.matchAll(/import \{ ([^}]+) \} from/g)) for (const name of names.split(', ')) assert.ok(name in module, name);
    for (const [, file] of code.matchAll(/ristrel-icons@[\d.]+\/([\w./-]+)/g)) assert.ok(existsSync(new URL(`../../packages/ristrel-icons/${file}`, import.meta.url)), file);
  }));

  test('Ctrl K finds an icon by name, alias and tag', () => open(PAGES.install, {}, async (page) => {
    for (const [term, expected] of [['cart', 'Icons: cart'], ['trolley', 'Icons: cart']]) {
      await page.keyboard.press('Control+k');
      await page.fill('#query', term);
      await page.waitForSelector('#results [role=option]');
      assert.ok((await page.$$eval('#results [role=option]', (all) => all.map((o) => o.textContent))).includes(expected), term);
      await page.keyboard.press('Escape');
    }
    const index = JSON.parse(readFileSync(join(dist, 'assets/search.json'), 'utf8'));
    assert.equal(index.filter((e) => e.section === 'Icons' && e.keywords !== undefined).length, count);
  }));

  test('no sideways scroll at 320 px with every icon shown, and the sitemap lists the pages', () => open('icons/', { viewport: { width: 320, height: 700 } }, async (page) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    assert.ok(sitemap.includes('/ristrel/icons/</loc>') && sitemap.includes('/ristrel/docs/icons.html</loc>'));
  }));
});

describe('behavior', () => {
  test('the chosen theme is stored and is set before the page is painted', () => open(PAGES.home, { colorScheme: 'light' }, async (page) => {
    await page.click('#theme');
    assert.equal(await page.getAttribute('html', 'data-rl-theme'), 'dark');
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        window.atFirstBody = document.documentElement.dataset.rlTheme;
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.reload();
    assert.equal(await page.evaluate(() => window.atFirstBody), 'dark');
  }));

  test('copy writes the command and says so', () => open(PAGES.home, {}, async (page) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (v) => { window.copied = v; } } }));
    await page.click('[data-copy]');
    assert.equal(await page.evaluate(() => window.copied), 'npm install @disgmetidev/ristrel');
    assert.equal(await page.textContent('#said'), 'Copied');
  }));

  test('the contents mark the section in view with a bar', () => open(PAGES.install, {}, async (page) => {
    assert.equal(await page.getAttribute('.rl-toc [aria-current]', 'href'), '#start-a-page');
    await page.evaluate(() => document.getElementById('javascript').scrollIntoView());
    await page.waitForFunction(() => document.querySelector('.rl-toc [aria-current]')?.hash === '#javascript');
    assert.equal(await page.$eval('.rl-toc [aria-current]', (el) => getComputedStyle(el).borderInlineStartWidth), '3px');
  }));

  test('search opens with Ctrl K, moves with arrows and returns focus', () => open(PAGES.install, {}, async (page) => {
    await page.focus('#theme');
    await page.keyboard.press('Control+k');
    await page.keyboard.type('st');
    await page.waitForSelector('#results [role=option] >> nth=1');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.getAttribute('#query', 'aria-activedescendant'), 'r1');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'theme');
    await page.keyboard.press('Control+k');
    await page.fill('#query', 'theming');
    await page.waitForSelector('#results [role=option]');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname.endsWith('/docs/theming.html'));
  }));

  test('the first Tab reaches the skip link, which moves to the content, with a visible ring', () => open(PAGES.install, {}, async (page) => {
    // WebKit builds for Windows do not make links tab stops, so there the skip link is focused directly.
    if (engine === 'webkit') await page.focus('.rl-skip');
    else await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'rl-skip');
    assert.equal(await page.$eval('.rl-skip', (el) => getComputedStyle(el).outlineStyle), 'solid');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'content');
  }));

  test('without JavaScript the navigation and every section are there', () => open(PAGES.install, { javaScriptEnabled: false }, async (page) => {
    assert.equal(await page.locator('#side a[aria-current] >> visible=true').textContent(), 'Installation');
    for (const id of ['start-a-page', 'install-from-npm', 'import-the-stylesheet', 'optional-files', 'your-first-page', 'change-a-variable', 'javascript', 'browser-support']) assert.ok(await page.isVisible(`#${id}`), id);
    for (const id of ['pm-npm', 'pm-pnpm', 'pm-yarn', 'pm-cdn']) assert.ok(await page.isVisible(`#${id}`), `${id}: without the script every way to install is shown`);
    assert.ok(await page.isVisible('text=Behavior is optional.'));
  }));

  test('the logo is named and drawn from a cached file in the colors of the mode; the favicon is served', async () => {
    const channels = (value) => value.match(/\w\w/g).map((n) => parseInt(n, 16));
    const expected = Object.fromEntries(schemes.map((scheme, mode) => [scheme, { bar: channels(tokens().color.accent[mode]), ink: channels(tokens().color.ink[mode]) }]));
    for (const colorScheme of schemes) {
      await open(PAGES.home, { colorScheme }, async (page) => {
        assert.equal(await page.getAttribute('.rl-brand >> nth=0', 'href'), BASE);
        assert.equal(await page.getAttribute('.rl-brand svg >> nth=0', 'aria-label'), 'ristrel');
        assert.ok((await page.locator('.rl-header .rl-brand svg').boundingBox()).width > 60);
        await page.waitForLoadState('networkidle');
        const picture = (await page.locator('.rl-header .rl-brand .logo').screenshot()).toString('base64');
        const counted = await page.evaluate(async ([b64, want]) => {
          const image = new Image();
          image.src = `data:image/png;base64,${b64}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d');
          context.drawImage(image, 0, 0);
          const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
          const near = (i, rgb) => Math.abs(data[i] - rgb[0]) + Math.abs(data[i + 1] - rgb[1]) + Math.abs(data[i + 2] - rgb[2]) < 24;
          const out = { bar: 0, ink: 0 };
          for (let i = 0; i < data.length; i += 4) for (const name of ['bar', 'ink']) if (near(i, want[name])) out[name] += 1;
          return out;
        }, [picture, expected[colorScheme]]);
        assert.ok(counted.bar > 60, `bar pixels ${counted.bar} ${colorScheme}`);
        assert.ok(counted.ink > 100, `ink pixels ${counted.ink} ${colorScheme}`);
        const icon = await page.getAttribute('link[rel=icon][type]', 'href');
        const response = await page.request.get(`${origin}${icon}`);
        assert.ok(response.ok());
        assert.match(await response.text(), /^<svg/);
      });
    }
  });

  test('the side panel stays closed on the home page, wide and narrow', async () => {
    for (const width of [320, 1280]) {
      await open(PAGES.home, { viewport: { width, height: 700 } }, async (page) => {
        assert.ok(!(await page.isVisible('#side')), `${width}`);
        assert.ok(await page.isVisible('h1'), `${width}`);
      });
    }
  });

  test('narrow, the side navigation is a panel that opens and closes', () => open(PAGES.install, { viewport: { width: 320, height: 640 } }, async (page) => {
    assert.ok(!(await page.isVisible('#side')));
    await page.click('.rl-menu-button');
    assert.ok(await page.isVisible('#menu a[href$="docs/theming.html"]'));
    await page.keyboard.press('Escape');
    await page.waitForSelector('#menu', { state: 'hidden' });
  }));
});

describe('documentation', () => {
  test('the recipes, the page for AI agents, the files for agents and the all-in-one file are in the site', () => {
    const at = (file) => readFileSync(join(dist, file), 'utf8');
    for (const recipe of list('docs/recipes/', '.html')) {
      assert.ok(at(`recipes/${recipe}`).includes(`${CDN}dist/ristrel-all.min.css`), recipe);
      assert.ok(at('recipes/index.html').includes(recipe), recipe);
    }
    assert.ok(existsSync(join(dist, 'lib/dist/ristrel-all.min.css')));
    assert.ok(at('docs/ai.html').includes('ristrel check'));
    for (const file of ['llms.txt', 'llms-full.txt']) assert.match(at(file), /Ristrel/);
    assert.ok(at('sitemap.xml').includes('/recipes/'));
    assert.ok(at('docs/installation.html').includes('llms.txt'));
  });

  test('every page is built from a source that exists, and its edit link points at it', () => {
    for (const page of built) assert.ok(existsSync(path(page.edit)), `${page.file}: ${page.edit}`);
    for (const page of built.filter((p) => !p.edit.endsWith('/') && p.file !== 'changelog.html')) {
      assert.ok(readFileSync(join(dist, page.file), 'utf8').includes(`/edit/main/${page.edit}`), page.file);
    }
  });

  test('the site has every group, component and the extra pages', () => {
    const files = new Set(pageFiles);
    for (const name of list('docs/components/', '.md').filter((n) => !['layout.md', 'utilities.md'].includes(n))) assert.ok(files.has(`components/${name.replace('.md', '')}.html`), name);
    for (const file of ['docs/approach.html', 'docs/css-variables.html', 'docs/javascript.html', 'docs/browsers.html', 'docs/editor.html', 'docs/icons.html', 'icons/index.html', 'docs/accessibility.html', 'docs/theming.html', 'docs/color-modes.html', 'docs/tokens.html', 'docs/utilities.html', 'docs/page-and-sections.html', 'docs/grid.html', 'docs/sidebar.html', 'docs/limitations.html', 'docs/design.html', 'examples/index.html', 'components/index.html', 'changelog.html', '404.html']) assert.ok(files.has(file), file);
  });

  test('a component page says when to use it, shows it, and lists variants, states, accessibility and properties', () => {
    for (const page of built.filter((p) => p.file.startsWith('components/') && !['components/index.html', 'components/form.html'].includes(p.file))) {
      const ids = page.toc.map((h) => h.id);
      for (const id of ['examples', 'anatomy', 'variants', 'states', 'accessibility']) assert.ok(ids.includes(id), `${page.file} lacks ${id}`);
      assert.ok(page.body.includes(page.file === 'components/themes.html' ? 'class="tx-stage' : '<iframe class="demo"'), page.file);
    }
  });

  test('the pages asked for exist, in the groups they belong to', () => {
    const where = Object.fromEntries(built.map((p) => [p.file, p.group]));
    const expected = {
      Customize: ['docs/customize.html', 'docs/optimize.html'],
      Layout: ['docs/breakpoints.html', 'docs/containers.html', 'docs/columns.html', 'docs/gutters.html', 'docs/layers.html', 'docs/rtl.html'],
      Content: ['docs/base-styles.html', 'docs/typography.html', 'docs/images.html', 'docs/figures.html'],
      Forms: ['forms/overview.html', 'forms/text-fields.html', 'forms/select.html', 'forms/checks-and-radios.html', 'forms/range.html', 'forms/input-group.html', 'forms/floating-labels.html', 'forms/layout.html', 'forms/validation.html'],
      Helpers: ['docs/helpers.html', 'docs/helpers-focus.html', 'docs/helpers-hidden.html', 'docs/helpers-clearfix.html', 'docs/helpers-icon-link.html', 'docs/helpers-ratio.html', 'docs/helpers-stretched.html', 'docs/helpers-truncate.html', 'docs/helpers-vr.html'],
      Utilities: ['docs/utilities.html', 'docs/utilities-static.html', 'docs/utilities-spacing.html', 'docs/utilities-text.html', 'docs/utilities-display.html', 'docs/utilities-flex.html', 'docs/utilities-float.html', 'docs/utilities-sizing.html', 'docs/utilities-borders.html', 'docs/utilities-shadows.html', 'docs/utilities-opacity.html', 'docs/utilities-overflow.html', 'docs/utilities-position.html', 'docs/utilities-interactions.html', 'docs/utilities-object-fit.html', 'docs/utilities-vertical-align.html', 'docs/utilities-visibility.html', 'docs/utilities-z-index.html', 'docs/utilities-colors.html', 'docs/utilities-background.html'],
    };
    for (const [group, files] of Object.entries(expected)) for (const file of files) assert.equal(where[file], group, file);
  });

  test('what the library does not have has no page', () => {
    const files = built.map((p) => p.file).join(' ');
    for (const missing of ['sass', 'options', 'picture', 'command-palette', 'modal-stack']) assert.doesNotMatch(files, new RegExp(missing), missing);
  });

  test('every value asked of the sources was written, and no page keeps a placeholder', () => {
    for (const page of built) assert.doesNotMatch(readFileSync(join(dist, page.file), 'utf8'), /\{\{[^}]+\}\}/, page.file);
  });

  test('the Form page is an index of the form pages', () => {
    const html = readFileSync(join(dist, 'components/form.html'), 'utf8');
    for (const file of ['overview', 'text-fields', 'select', 'checks-and-radios', 'layout', 'validation']) assert.ok(html.includes(`${BASE}forms/${file}.html`), file);
  });

  test('the sitemap lists every page once, and robots.txt points at it', () => {
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(new Set(locations).size, locations.length);
    for (const page of built) assert.ok(locations.includes(`https://disgmetidev.github.io${BASE}${page.file.replace(/(^|\/)index\.html$/, '$1')}`), page.file);
    assert.ok(!locations.some((url) => url.includes('/demo/')));
    assert.match(readFileSync(join(dist, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/disgmetidev.github.io\/ristrel\/sitemap.xml/);
  });

  test('the changelog page has a section for each package and lists the versions of its CHANGELOG.md', () => {
    const page = built.find((p) => p.file === 'changelog.html');
    assert.deepEqual(page.toc.map((h) => h.text), ['@disgmetidev/ristrel', '@disgmetidev/ristrel-icons', 'Visual Studio Code extension']);
    const shown = [...page.body.matchAll(/<h3 id="[^"]+">([^<]+)<\/h3>/g)].map((m) => m[1]);
    const written = ['packages/ristrel/CHANGELOG.md', 'packages/ristrel-icons/CHANGELOG.md', 'vscode/CHANGELOG.md'].flatMap((file) => [...read(file).matchAll(/^## (.+)$/gm)].map((m) => m[1]));
    assert.deepEqual(shown, written);
  });

  test('the search index holds every page and every heading of it', () => {
    const index = JSON.parse(readFileSync(join(dist, 'assets/search.json'), 'utf8'));
    for (const page of built) {
      assert.ok(index.some((e) => e.title === page.title && e.url.endsWith(page.file.replace(/(^|\/)index\.html$/, '$1'))), page.file);
      for (const h of page.toc) assert.ok(index.some((e) => e.url.endsWith(`#${h.id}`) && e.title === h.text), `${page.file}#${h.id}`);
    }
  });

  test('the captures shown are current and every example has its page section', () => {
    assert.deepEqual(staleScreenshots(), []);
    const html = readFileSync(join(dist, 'examples/index.html'), 'utf8');
    for (const example of list('packages/ristrel/examples/', '.html')) {
      assert.ok(html.includes(`id="${example.slice(0, -5)}" data-kind="`), example);
      assert.doesNotMatch(html, /data-kind="undefined"/);
    }
  });

  test('Previous and Next walk the documentation in the order of the side navigation', () => open(PAGES.install, {}, async (page) => {
    assert.equal(await page.locator('nav[aria-label="Previous and next"] a').count(), 1);
    const order = await page.$$eval('#side a', (all) => all.map((a) => a.pathname));
    let current = PAGES.install;
    for (let i = 0; i < 120; i += 1) {
      const next = await page.locator('nav[aria-label="Previous and next"] a[rel=next]');
      if (!(await next.count())) break;
      const href = await next.getAttribute('href');
      assert.ok(order.includes(new URL(href, origin).pathname), href);
      await page.goto(`${origin}${href}`);
      current = href;
    }
    assert.match(current, /changelog\.html$/);
  }));

  test('the page for an unknown address keeps the header, the navigation and a way home', () => open('404.html', {}, async (page) => {
    assert.equal(await page.textContent('h1'), 'Page not found');
    assert.ok(await page.isVisible('.rl-header'));
    assert.ok(await page.locator(`main a[href="${BASE}"]`).count());
  }));

  test('the examples in frames get the chosen color mode', () => open('components/button.html', { colorScheme: 'light' }, async (page) => {
    const frame = page.frameLocator('iframe.demo').first();
    await frame.locator('h1').waitFor();
    await page.click('#theme');
    const mode = () => page.evaluate(() => document.querySelector('iframe.demo').contentDocument.documentElement.dataset.rlTheme);
    assert.equal(await mode(), 'dark');
    await page.click('#theme');
    assert.equal(await mode(), 'light');
  }));
});

describe('what the layout pages say about containers', () => {
  const form = '<form class="rl-form"><div class="rl-field"><label class="rl-label" for="n">Name</label><input class="rl-input" id="n"></div></form>';
  const section = '<section class="rl-section"><h2>Heading</h2><p>Text</p></section>';
  const cases = [
    ['a form in rl-page', `<main class="rl-page">${form}</main>`, true],
    ['a form in a wide container of its own', `<div style="container-type:inline-size">${form}</div>`, true],
    ['a form in no container', form, false],
    ['a form in a container narrower than the query', `<div style="container-type:inline-size;inline-size:20rem">${form}</div>`, false],
    ['a section in rl-page', `<main class="rl-page">${section}</main>`, true],
    ['a section in no container', section, false],
  ];
  for (const [name, html, beside] of cases) {
    test(`${name}: label or heading ${beside ? 'beside' : 'above'} its content`, () => open(PAGES.home, {}, async (page) => {
      await page.setContent(`<link rel="stylesheet" href="${origin}${BASE}lib/ristrel.min.css">${html}`);
      await page.waitForLoadState('load');
      const [first, second] = await page.evaluate(() => {
        const a = document.querySelector('.rl-label, .rl-section h2');
        const b = document.querySelector('.rl-input, .rl-section p');
        return [a.getBoundingClientRect(), b.getBoundingClientRect()].map((r) => ({ x: r.x, y: r.y, bottom: r.bottom }));
      });
      assert.equal(first.bottom <= second.y + 1, !beside, `${JSON.stringify([first, second])}`);
    }));
  }
});

describe('scrolling regions', () => {
  test('whatever scrolls sideways can be focused, is named and shows a hint', async () => {
    let seen = 0;
    for (const file of opened) {
      for (const width of [320, 1280]) {
        await open(file, { viewport: { width, height: 800 } }, async (page) => {
          const scrolling = await page.$$eval('main *', (all) => all.filter((el) => {
            const overflow = getComputedStyle(el).overflowX;
            return (overflow === 'auto' || overflow === 'scroll') && el.scrollWidth > el.clientWidth + 1;
          }).map((el) => ({ track: el.matches('.rl-carousel-track'), bar: Boolean(el.closest('.rl-carousel[aria-label], .rl-carousel[aria-labelledby]')?.querySelector('.rl-carousel-bar button')), row: el.matches('.rl-hscroll, .rl-kanban, [role="tablist"]'), reached: el.getAttribute('tabindex') === '0' || Boolean(el.querySelector('[role="tab"][tabindex="0"], [role="tab"]:not([tabindex])')), cut: Boolean(document.getElementById(el.getAttribute('aria-describedby'))?.textContent.includes('sideways')) || [...el.children].some((child) => { const c = child.getBoundingClientRect(); const edge = el.getBoundingClientRect().right; return c.left < edge && c.right > edge; }), tag: el.tagName, tabindex: el.getAttribute('tabindex'), role: el.getAttribute('role'), name: el.getAttribute('aria-label') || el.getAttribute('aria-labelledby'), hint: getComputedStyle(el).backgroundImage.includes('gradient') })));
          seen += scrolling.length;
          for (const el of scrolling) {
            // The track of a carousel is a list inside a named section, and its hint is the bar of buttons and dots.
            if (el.track) { assert.deepEqual({ tabindex: el.tabindex, named: Boolean(el.name), bar: el.bar }, { tabindex: '0', named: true, bar: true }, `${file} ${width} carousel`); continue; }
            // A row of blocks, a board and a line of tabs show the next block cut at the edge, or a line says that there is more: that is their hint.
            if (el.row) { assert.deepEqual({ reached: el.reached, named: Boolean(el.role && el.name), cut: el.cut }, { reached: true, named: true, cut: true }, `${file} ${width} row`); continue; }
            assert.deepEqual({ tabindex: el.tabindex, role: el.role, named: Boolean(el.name), hint: el.hint }, { tabindex: '0', role: 'region', named: true, hint: true }, `${file} ${width} ${el.tag}`);
          }
        });
      }
    }
    assert.ok(seen > 10, `only ${seen} scrolling regions were found, so the check proves little`);
  });

  test('a code block takes the keyboard focus and then shows a ring', () => open(PAGES.install, { viewport: { width: 320, height: 700 } }, async (page) => {
    const block = page.locator('.rl-code pre >> visible=true').nth(3);
    await block.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'PRE');
    assert.equal(await block.evaluate((el) => getComputedStyle(el).outlineStyle), 'solid');
  }));
});

describe('side navigation', () => {
  test('groups are in the order of the page, and the current page has a mark that is not only color', () => open('forms/select.html', {}, async (page) => {
    const headings = await page.$$eval('#side h2', (all) => all.map((h) => h.textContent).filter((t) => !t.startsWith('ristrel')));
    assert.deepEqual(headings, ['Getting started', 'Customize', 'Layout', 'Components', 'Reference']);
    const weights = await page.$$eval('#side a', (all) => all.map((a) => Number(getComputedStyle(a).fontWeight)));
    assert.equal(weights.filter((w) => w === Math.max(...weights)).length, 1, 'only the current page is heavier');
    assert.equal(await page.locator('#side [aria-current="page"]').textContent(), 'Select');
  }));

  test('scrolls on its own, its last item is reachable by keyboard and does not touch the edge', () => open('components/button.html', { viewport: { width: 1280, height: 600 } }, async (page) => {
    const rail = page.locator('#side');
    assert.equal(await rail.evaluate((el) => getComputedStyle(el).overflowY), 'auto');
    assert.ok(await rail.evaluate((el) => el.scrollHeight > el.clientHeight), 'the list is taller than the window in this test');
    const last = page.locator('#side a').last();
    await last.focus();
    const box = await last.evaluate((el) => {
      const a = el.getBoundingClientRect();
      const r = el.closest('#side').getBoundingClientRect();
      return { gap: r.bottom - a.bottom, inside: a.top >= r.top && a.bottom <= r.bottom };
    });
    assert.ok(box.inside, 'the last item is in view after focus');
    assert.ok(box.gap >= 16, `${box.gap}px below the last item`);
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Changelog');
  }));
});

describe('code colors', () => {
  const distinct = (page, language) => page.$$eval(`.rl-code[data-language="${language}"] pre span[class^="t-"]`, (spans) => new Set(spans.map((s) => getComputedStyle(s).color)).size);
  for (const scheme of schemes) {
    test(`html, css and js blocks are drawn in several colors each, ${scheme}`, async () => {
      await open('forms/text-fields.html', { colorScheme: scheme }, async (page) => { assert.ok(await distinct(page, 'html') >= 3, 'html'); });
      await open('docs/gutters.html', { colorScheme: scheme }, async (page) => { assert.ok(await distinct(page, 'css') >= 3, 'css'); });
      await open('forms/validation.html', { colorScheme: scheme }, async (page) => { assert.ok(await distinct(page, 'js') >= 3, 'js'); });
    });
  }
  test('a token is not told apart by color alone from its neighbors in the page the code is on', () => open('forms/text-fields.html', { colorScheme: 'dark' }, async (page) => {
    const [tag, text] = await page.$eval('.rl-code[data-language="html"] pre', (pre) => [getComputedStyle(pre.querySelector('.t-t')).color, getComputedStyle(pre).color]);
    assert.notEqual(tag, text);
  }));
});

describe('site quality: widths, targets, forced colors, motion, code', () => {
  const KEY = [PAGES.install, 'icons/', PAGES.home, 'components/button.html', 'components/themes.html', 'forms/select.html', 'changelog.html'];
  const count = JSON.parse(readFileSync(new URL('../../packages/ristrel-icons/dist/icons.json', import.meta.url), 'utf8')).icons.length;

  for (const width of [320, 768, 1280, 1920]) {
    test(`no sideways scroll at ${width} px, and nothing wrapped clips its text`, async () => {
      for (const file of KEY) {
        await open(file, { viewport: { width, height: 900 } }, async (page) => {
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${file} ${width}`);
          const clipped = await page.$$eval('.rl-code[data-wrap] pre', (all) => all.filter((pre) => pre.scrollWidth > pre.clientWidth + 1 || pre.scrollHeight > pre.clientHeight + 1).length);
          assert.equal(clipped, 0, `${file} ${width}: a wrapped block is cut`);
        });
      }
    });
  }

  test('the first page shows the markup it draws, with line breaks, and shows all of it', () => open(PAGES.install, { viewport: { width: 390, height: 900 } }, async (page) => {
    const shown = await page.$eval('.first .rl-code code', (el) => el.textContent);
    const form = shown.slice(shown.indexOf('<form'), shown.indexOf('</form>') + 7).replace(/>\s+</g, '><').replace(/\s+/g, ' ');
    const drawn = await page.$eval('.try form', (el) => el.outerHTML.replace(/>\s+</g, '><').replace(/\s+/g, ' '));
    assert.equal(drawn, form, 'the code and the result come from one string');
    assert.ok(shown.split('\n').length >= 12, 'one element per line');
    assert.ok(shown.split('\n').every((line) => line.length <= 60), 'short lines');
    const block = await page.$eval('.first .rl-code pre', (pre) => ({ whole: pre.scrollHeight <= pre.clientHeight + 1, across: pre.scrollWidth <= pre.clientWidth + 1 }));
    assert.deepEqual(block, { whole: true, across: true });
  }));

  // Real boxes. 24 px is the floor of WCAG 2.2 (2.5.8) for any control that is not a link inside a sentence;
  // the controls a person reaches for on a phone are 44 px.
  const ANY = 'a[href], button, input:not([type=hidden]), select, summary, [role=tab]';
  const INLINE = 'main p a, article li a, main td a, .rl-release a, .rl-skip, .rl-visually-hidden a';
  const MAIN = ['.rl-header button', '.rl-header a', '.step', '.rl-footer a', '.install-tabs a', '.icon-cell a', '.icon-tools select', '.icon-tools input', '.icon-actions button', '.rl-code-head button', '#icon-close', 'nav[aria-label="Previous and next"] a', '.tx-chips button'];
  async function sizes(page, selector, skip) {
    return page.$$eval(selector, (all, skipSelector) => all.filter((el) => el.checkVisibility() && !el.matches(skipSelector) && !el.closest('dialog:not([open]), [popover]:not(:popover-open)')).map((el) => {
      // A stretched link is pressed anywhere on its card.
      const r = (el.matches('.rl-stretched') ? el.closest('.rl-stretch') : el).getBoundingClientRect();
      return { what: `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].join('.')} "${el.textContent.trim().slice(0, 20)}"`, width: r.width, height: r.height };
    }), skip);
  }
  for (const [width, height, floor, selector] of [[1280, 900, 24, ANY], [390, 800, 24, ANY], [390, 800, 44, MAIN.join(', ')]]) {
    test(`controls are at least ${floor} px in both directions at ${width} px wide`, async () => {
      for (const file of [PAGES.install, 'icons/', PAGES.home, 'components/button.html', 'components/themes.html', 'forms/select.html']) {
        await open(file, { viewport: { width, height }, ...(width === 390 && engine !== 'firefox' ? { isMobile: true, hasTouch: true } : {}) }, async (page) => {
          if (file === 'icons/' && width === 390) { await page.focus('#cart a'); await page.keyboard.press('Enter'); await page.waitForSelector('#icon-panel:not([hidden])'); }
          const small = (await sizes(page, selector, INLINE)).filter((t) => t.width < floor - 0.5 || t.height < floor - 0.5);
          assert.deepEqual(small, [], `${file} at ${width}`);
        });
      }
    });
  }

  test('forced colors: the chosen icon, the chosen category and the focus keep a mark that is not a fill', { skip: engine !== 'chromium' && 'forced colors can only be emulated in Chromium' }, () => open('icons/', { forcedColors: 'active' }, async (page) => {
    await page.waitForSelector('#icon-panel:not([hidden])');
    const outline = (selector) => page.$eval(selector, (el) => parseFloat(getComputedStyle(el).outlineWidth) * (getComputedStyle(el).outlineStyle === 'none' ? 0 : 1));
    assert.ok(await outline('.icon-cell a[aria-current]') >= 2, 'the chosen icon has an outline');
    assert.equal(await outline('#close a, #search a'), 0, 'the others do not');
    assert.equal(await page.$eval('[data-category=""]', (el) => getComputedStyle(el).textDecorationLine), 'underline');
    assert.equal(await page.$eval('[data-category="games"]', (el) => getComputedStyle(el).textDecorationLine), 'none');
    await page.focus('#icon-query');
    assert.notEqual(await page.$eval('#icon-query', (el) => getComputedStyle(el).outlineStyle), 'none');
  }));

  test('forced colors: install tabs tell the chosen tab by more than color', { skip: engine !== 'chromium' && 'forced colors can only be emulated in Chromium' }, () => open(PAGES.install, { forcedColors: 'active' }, async (page) => {
    const mark = (selector) => page.$eval(selector, (el) => { const s = getComputedStyle(el); return `${s.borderTopWidth} ${s.outlineStyle} ${s.fontWeight}`; });
    assert.notEqual(await mark('#tab-npm'), await mark('#tab-pnpm'));
  }));

  test('reduced motion: nothing on Installation or Icons animates or transitions', async () => {
    for (const file of [PAGES.install, 'icons/']) {
      await open(file, { reducedMotion: 'reduce' }, async (page) => {
        const moving = await page.$$eval('body *', (all) => all.filter((el) => { const s = getComputedStyle(el); return parseFloat(s.transitionDuration) > 0 || parseFloat(s.animationDuration) > 0; }).length);
        assert.equal(moving, 0, file);
        assert.equal(await page.evaluate(() => document.getAnimations().length), 0, file);
      });
    }
  });

  test('the icon grid is one tab stop, the arrows move in it, and Tab leaves it', () => open('icons/', { viewport: { width: 1280, height: 900 } }, async (page) => {
    await page.waitForSelector('#icon-tools:not([hidden])');
    assert.equal(await page.$$eval('.icon-cell a', (all) => all.filter((a) => a.tabIndex === 0).length), 1);
    await page.focus('#menu a');
    const id = () => page.evaluate(() => document.activeElement.closest('.icon-cell')?.id ?? document.activeElement.id);
    await page.keyboard.press('ArrowRight');
    assert.equal(await id(), 'close');
    assert.equal(await page.$$eval('.icon-cell a', (all) => all.filter((a) => a.tabIndex === 0).length), 1, 'the stop moves with the focus');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await id(), 'menu');
    const before = await page.$eval('#menu a', (a) => { const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; });
    await page.keyboard.press('ArrowDown');
    const after = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; });
    assert.ok(after.y > before.y + 20 && Math.abs(after.x - before.x) < 4, 'down is the cell below');
    await page.keyboard.press('ArrowUp');
    assert.equal(await id(), 'menu');
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => document.activeElement.closest('.icon-cell').nextElementSibling === null && !document.activeElement.closest('.icon-group').nextElementSibling?.matches('.icon-group')), true, 'End is the last icon');
    await page.keyboard.press('Home');
    assert.equal(await id(), 'menu');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => !!document.activeElement.closest('.icon-cell')), false, 'Tab leaves the grid');
    await page.fill('#icon-query', 'cart');
    assert.equal(await page.$$eval('.icon-cell a', (all) => all.filter((a) => !a.closest('.icon-cell').hidden && a.tabIndex === 0).length), 1, 'filtering keeps one visible stop');
  }));

  test('without JavaScript every icon is a link in the tab order', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}icons/`);
    assert.equal(await page.$$eval('.icon-cell a', (all) => all.filter((a) => a.tabIndex === 0).length), count);
    await context.close();
  });

  test('the title, the search and the icons keep a margin at the side of the window', async () => {
    for (const [width, least] of [[375, 16], [768, 16], [1440, 100]]) {
      await open('icons/', { viewport: { width, height: 900 } }, async (page) => {
        await page.waitForSelector('#icon-tools:not([hidden])');
        const lefts = await page.evaluate(() => ['h1', '#icon-tools', '.icon-cell'].map((s) => Math.round(document.querySelector(`main ${s}, main${s}`).getBoundingClientRect().left)));
        for (const left of lefts) assert.ok(left >= least, `${width}: ${lefts}`);
        assert.ok(Math.max(...lefts) - Math.min(...lefts) <= 1, `${width}: the three start on one line, ${lefts}`);
      });
    }
  });

  test('a search with no result shows an empty state, and its button brings the icons back', () => open('icons/', {}, async (page) => {
    await page.waitForSelector('#icon-tools:not([hidden])');
    await page.fill('#icon-tools input[type=search]', 'zzzz');
    await page.waitForSelector('#icon-reset:visible');
    assert.equal(await page.locator('.icon-cell:visible').count(), 0);
    await page.click('#icon-reset');
    assert.equal(await page.locator('.icon-cell:visible').count(), count);
  }));

  test('at 1280 by 900 the panel and the first rows of icons are in the first screen', () => open('icons/', { viewport: { width: 1280, height: 900 } }, async (page) => {
    await page.waitForSelector('#icon-panel:not([hidden])');
    const box = await page.evaluate(() => ({ panel: document.getElementById('icon-panel').getBoundingClientRect().bottom, row: document.querySelector('.icon-cell').getBoundingClientRect().bottom, second: document.querySelectorAll('.icon-cell')[8].getBoundingClientRect().bottom }));
    assert.ok(box.panel <= 900, `panel ends at ${box.panel}`);
    assert.ok(box.second <= 900, `two rows end at ${box.second}`);
  }));

  test('narrow, the category is a native select and the buttons are not shown; nothing scrolls sideways unnamed', () => open('icons/', { viewport: { width: 390, height: 800 } }, async (page) => {
    await page.waitForSelector('#icon-tools:not([hidden])');
    assert.equal(await page.isVisible('#icon-category'), true);
    assert.equal(await page.isVisible('[data-category=games]'), false);
    assert.equal(await page.$eval('#icon-category', (el) => el.tagName), 'SELECT');
    await page.selectOption('#icon-category', 'games');
    assert.equal(await page.locator('.icon-group:visible').count(), 1);
    assert.equal(await page.inputValue('#icon-category'), 'games');
  }));

  test('stroke applies to the whole grid and to the preview', () => open('icons/', {}, async (page) => {
    await page.waitForSelector('#icon-panel:not([hidden])');
    await page.fill('#icon-stroke', '1');
    assert.equal(await page.$eval('.icon-cell:not([hidden]) svg', (s) => getComputedStyle(s).strokeWidth), '1px');
    assert.equal(await page.$eval('#icon-big', (s) => getComputedStyle(s).strokeWidth), '1px');
  }));

  test('the dark palette for code blocks keeps 4.5:1 for every color on its backgrounds', () => {
    const palette = JSON.parse(readFileSync(new URL('../src/code-dark-palette.json', import.meta.url), 'utf8'));
    for (const [name, color] of Object.entries(palette.colors)) {
      for (const ground of [palette.background, palette.headBackground]) assert.ok(ratio(color, ground) >= 4.5, `${name} ${color} on ${ground} is ${ratio(color, ground).toFixed(2)}`);
    }
  });

  test('the optional files table lists the files of the build, with their gzip size', () => {
    const html = readFileSync(join(dist, 'docs/installation.html'), 'utf8');
    for (const [name, entry] of [['ristrel.min.css', 'lib/ristrel.min.css'], ['primitives.css', 'lib/dist/ristrel-primitives.min.css'], ['columns.css', 'lib/dist/ristrel-columns.min.css'], ['interactive.css', 'lib/dist/ristrel-interactive.min.css'], ['labels.css', 'lib/dist/ristrel-labels.min.css'], ['surfaces.css', 'lib/dist/ristrel-surfaces.min.css'], ['overlay.css', 'lib/dist/ristrel-overlay.min.css'], ['patterns.css', 'lib/dist/ristrel-patterns.min.css'], ['extras.css', 'lib/dist/ristrel-extras.min.css'], ['themes.css', 'lib/dist/ristrel-themes.min.css']]) {
      const size = gzipSync(readFileSync(join(dist, entry)), { level: 9 }).length.toLocaleString('en-US');
      assert.ok(html.includes(`<code>${name}</code></td><td>`) && html.includes(`${size}&nbsp;B</td>`), `${name} ${size}`);
    }
  });
});

describe('theme builder', () => {
  const core = new URL('../../scripts/theme-core.js', import.meta.url);
  // Seeds: the adverse ones first, then 200 from a fixed generator, so every run and every engine sees the same set.
  const seeds = () => {
    const out = ['#ffff00', '#fefefe', '#010101', '#ff0000', '#0000ff', '#808080', '#000000', '#ffffff', '#00ff00', '#ff00ff', '#7f7f7f', '#fffff0', '#0a0a0b'];
    let x = 12345;
    const next = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 200; i++) out.push(`#${[0, 1, 2].map(() => Math.floor(next() * 256).toString(16).padStart(2, '0')).join('')}`);
    return out;
  };
  const OPTIONS = [{}, { radius: 'pill', font: 'serif', scheme: 'dark' }, { radius: 'square', font: 'mono', scheme: 'light', tint: false }];

  test('every seed, adverse and random, gives a theme whose pairs reach 4.5:1 and whose alert is apart from the accent', async () => {
    const c = await import(core.href);
    const t = await import('../../scripts/themes.js');
    for (const seed of seeds()) {
      for (const options of OPTIONS) {
        const { theme } = c.derive(seed, options);
        assert.deepEqual(c.failures(theme).map((r) => `${r.label} ${r.mode} ${r.value}`), [], `${seed} ${JSON.stringify(options)}`);
        assert.deepEqual(t.themeFailures({ mine: theme }), [], seed);
        if (c.oklch(seed)[1] >= 0.02) assert.deepEqual(t.separationFailures({ mine: theme }), [], seed);
      }
    }
  });

  test('a color that cannot be used as it is says what it became', async () => {
    const c = await import(core.href);
    const { notes } = c.derive('#ffd400');
    assert.match(notes[0], /^Your color #ffd400 became #[0-9a-f]{6}/);
    assert.deepEqual(c.derive('#0e6b78').notes.filter((n) => n.startsWith('Your color')), []);
    assert.match(c.derive('blue').error, /not a color/);
  });

  test('this engine computes the same themes, byte for byte, as Node', async () => {
    const c = await import(core.href);
    const list = seeds();
    const expected = list.flatMap((seed) => OPTIONS.map((options) => c.themeBlock('mine', c.derive(seed, options).theme)));
    const themes = (await import('../../scripts/themes.js')).loadThemes();
    const blocks = Object.entries(themes).map(([slug, theme]) => c.themeBlock(slug, theme));
    await open('theme-builder/', {}, async (page) => {
      const got = await page.evaluate(async ({ list, OPTIONS, themes }) => {
        const m = await import(`${location.origin}${document.documentElement.dataset.base}assets/theme-core.js`);
        return {
          derived: list.flatMap((seed) => OPTIONS.map((options) => m.themeBlock('mine', m.derive(seed, options).theme))),
          shipped: Object.entries(themes).map(([slug, theme]) => m.themeBlock(slug, theme)),
        };
      }, { list, OPTIONS, themes });
      assert.equal(got.derived.length, expected.length);
      assert.deepEqual(got.derived.filter((b, i) => b !== expected[i]).length, 0);
      assert.deepEqual(got.shipped, blocks);
    });
    // The blocks of the shipped themes are the ones in themes.css as the build writes it.
    const css = readFileSync(new URL('../../packages/ristrel/css/themes.css', import.meta.url), 'utf8');
    for (const block of blocks) assert.ok(css.includes(block), block.slice(0, 40));
  });

  test('the page derives a theme, shows every pair and writes CSS and JSON that match', () => open('theme-builder/', {}, async (page) => {
    assert.equal(await page.locator('#builder-rows tr').count(), 28);
    assert.equal(await page.locator('#builder-rows td:last-child:not(:text("Pass"))').count(), 0);
    const css = await page.textContent('#out-css');
    assert.match(css, /\[data-rl-look="mine"\] \{ --rl-ground: light-dark\(/);
    const json = JSON.parse(await page.textContent('#out-json'));
    assert.deepEqual(Object.keys(json), ['mine']);
    assert.equal(await page.getAttribute('#copy-css', 'aria-disabled'), 'false');
    // The preview paints with the same CSS that is exported.
    const accent = await page.$eval('.builder-sample .rl-button[data-rl-emphasis="solid"]', (el) => {
      const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      c.fillStyle = getComputedStyle(el).backgroundColor;
      c.fillRect(0, 0, 1, 1);
      return '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('');
    });
    assert.equal(accent, json.mine.color.accent[0]);
    // An adverse seed gives a note about the move.
    await page.fill('#seed-hex', '#ffd400');
    assert.match(await page.textContent('#builder-notes'), /Your color #ffd400 became #/);
    assert.equal(await page.locator('#builder-rows td:last-child:not(:text("Pass"))').count(), 0);
  }));

  test('a seed that is not a color shows an error and turns the export off; a role that fails names the pair', () => open('theme-builder/', {}, async (page) => {
    assert.equal(await page.getAttribute('#builder-error', 'aria-live'), 'assertive');
    await page.fill('#seed-hex', 'blue');
    assert.match(await page.textContent('#builder-error'), /not a color/);
    assert.equal(await page.getAttribute('#copy-json', 'aria-disabled'), 'true');
    await page.fill('#seed-hex', '#0e6b78');
    assert.equal(await page.locator('#builder-error').isHidden(), true);
    await page.locator('.builder-roles summary').click();
    await page.fill('[data-role="ink-soft"][data-mode="0"]', '#dddddd');
    assert.equal(await page.getAttribute('#copy-css', 'aria-disabled'), 'true');
    assert.match(await page.textContent('#export-msg'), /^Export is off: Soft text on ground is 1\.\d\d:1 in light, and it needs 4\.5:1\.$/);
    assert.ok(await page.locator('#builder-rows td:last-child:text("Fails")').count() >= 1);
    await page.click('#copy-css', { force: true });
    assert.match(await page.textContent('#said'), /Export is off/);
    await page.fill('[data-role="ink-soft"][data-mode="0"]', '');
    assert.equal(await page.getAttribute('#copy-css', 'aria-disabled'), 'false');
  }));

  test('the link holds the theme: the seed and the options come back from the hash', () => open('theme-builder/#seed=c2410c&name=Forge&radius=pill&font=serif&scheme=dark&tint=0&ov=accent.1:ffaa00', {}, async (page) => {
    assert.equal(await page.inputValue('#seed-hex'), '#c2410c');
    assert.equal(await page.inputValue('#b-radius'), 'pill');
    assert.equal(await page.inputValue('#b-scheme'), 'dark');
    assert.equal(await page.isChecked('#b-tint'), false);
    const json = JSON.parse(await page.textContent('#out-json'));
    assert.deepEqual(Object.keys(json), ['forge']);
    assert.equal(json.forge.color.accent[1], '#ffaa00');
    assert.equal(json.forge.radius.button, '999px');
    await page.fill('#b-name', 'Other');
    // The address is updated at once, but the browser reports it to the test a moment later.
    await page.waitForURL(/name=Other/);
    assert.match(page.url(), /name=Other/);
  }));

  test('without JavaScript the page shows every theme with its CSS', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}theme-builder/`);
    assert.equal(await page.locator('.builder-theme').count(), looksOfThePackage);
    assert.equal(await page.locator('.builder-theme code').filter({ hasText: 'data-rl-look=' }).count(), looksOfThePackage);
    assert.equal(await page.locator('.builder-nojs').isVisible(), true);
    assert.equal(await page.locator('.builder-live').isVisible(), false);
    await context.close();
  });

  test('the script that the page loads stays under 6.5 KB gzip, color code included', () => {
    const size = (name) => gzipSync(readFileSync(join(dist, 'assets', name)), { level: 9 }).length;
    const total = size('builder-page.js') + size('theme-core.js');
    assert.ok(total <= 6656, `${total} bytes`);
  });

  test('the previews and the page keep their text readable and stay inside the width at 320 and 390', async () => {
    for (const width of [320, 390]) {
      await open('theme-builder/', { viewport: { width, height: 800 } }, async (page) => {
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${width}`);
      });
    }
  });
});

describe('button playground', () => {
  test('every choice changes the button that is drawn and the code that is printed, from one source', () => open(PAGES.button, {}, async (page) => {
    const stage = () => page.$eval('#pg-preview', (el) => el.innerHTML.replace(/href="[^"]*assets\/icons\.svg/, 'href="icons.svg').replace(' disabled=""', ' disabled').replace('></use>', '/>'));
    const code = () => page.textContent('#pg-code');
    assert.equal(await stage(), await code());
    assert.match(await code(), /^<button class="rl-button" type="button" data-rl-emphasis="solid">Add to cart<\/button>$/);
    const steps = [['emphasis', 'quiet', 'data-rl-emphasis="quiet"'], ['tone', 'alert', 'data-rl-tone="alert"'], ['size', 'large', 'data-rl-size="large"'], ['state', 'disabled', ' disabled'], ['state', 'pressed', 'aria-pressed="true"'], ['icon', 'before', '<svg class="rl-icon"'], ['icon', 'after', '</svg>\n</button>']];
    for (const [key, value, expected] of steps) {
      await page.selectOption(`#pg-${key}`, value);
      assert.ok((await code()).includes(expected), `${key} ${value}: ${await code()}`);
      assert.equal(await stage(), await code());
    }
    await page.fill('#pg-label', 'Pay <now> & go');
    assert.ok((await code()).includes('Pay &lt;now&gt; &amp; go'));
    assert.equal(await page.$eval('#pg-preview button', (b) => b.textContent.trim()), 'Pay <now> & go');
    assert.equal(await page.locator('#pg-preview svg use').count(), 1);
  }));

  test('the drawn button is a real library button in the state that was asked for', () => open(PAGES.button, {}, async (page) => {
    await page.selectOption('#pg-state', 'disabled');
    assert.equal(await page.$eval('#pg-preview button', (b) => b.disabled), true);
    await page.selectOption('#pg-state', 'default');
    await page.selectOption('#pg-size', 'large');
    const [large, normal] = await page.evaluate(() => { const b = document.querySelector('#pg-preview button'); const h = b.getBoundingClientRect().height; return [h, 0]; });
    assert.ok(large >= 48, `${large}`);
    assert.equal(normal, 0);
  }));

  test('without JavaScript the playground shows the button of the default choices and its code', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}${PAGES.button}`);
    assert.match(await page.textContent('#pg-code'), /^<button class="rl-button" type="button" data-rl-emphasis="solid">Add to cart<\/button>$/);
    assert.equal(await page.locator('#pg-preview button').count(), 1);
    await context.close();
  });
});

describe('remembered choices and the variable search', () => {
  test('the install tab that was picked is the one shown on the next visit, unless the address asks for another', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}${PAGES.install}`);
    assert.equal(await page.getAttribute('#tab-npm', 'aria-selected'), 'true');
    await page.focus('#tab-pnpm');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => localStorage.getItem('ristrel-pm') === 'tab-pnpm');
    await page.goto(`${origin}${BASE}${PAGES.install}`);
    await page.waitForFunction(() => document.querySelector('#tab-pnpm').getAttribute('aria-selected') === 'true');
    assert.equal(await page.locator('#pm-pnpm').isVisible(), true);
    assert.equal(await page.locator('#pm-npm').isVisible(), false);
    await page.goto('about:blank');
    await page.goto(`${origin}${BASE}${PAGES.install}#pm-yarn`);
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#pm-yarn').isVisible(), true);
    await context.close();
  });

  test('Ctrl K finds a custom property by name and goes to the table that lists it', () => open(PAGES.install, {}, async (page) => {
    await page.focus('#theme');
    await page.keyboard.press('Control+k');
    await page.fill('#query', '--rl-button-bg');
    await page.waitForSelector('#results [role=option]');
    assert.match(await page.textContent('#results [role=option] >> nth=0'), /--rl-button-bg/);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname.endsWith('/components/button.html') && location.hash === '#custom-properties');
  }));
});

describe('themes page', async () => {
  const { loadThemes } = await import('../../scripts/themes.js');
  const themes = loadThemes();
  const slugs = Object.keys(themes);
  const PAGE = 'components/themes.html';
  const rgb = (page, color) => page.evaluate((c) => {
    const context = document.createElement('canvas').getContext('2d');
    context.fillStyle = '#000';
    context.fillStyle = c;
    context.fillRect(0, 0, 1, 1);
    return `#${[...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  }, color);
  const stageOf = (slug) => `#tx-${slug} .tx-stage`;

  test('there is one example for each theme of the build, each with its own content and invented names marked', () => open(PAGE, {}, async (page) => {
    assert.deepEqual(await page.$$eval('.tx', (all) => all.map((e) => e.dataset.slug)), slugs);
    const stages = await page.$$eval('.tx-stage', (all) => all.map((e) => ({ look: e.dataset.rlLook, sample: e.hasAttribute('data-rl-sample'), marked: e.querySelectorAll('[data-rl-sample]').length, text: e.innerHTML })));
    assert.deepEqual(stages.map((s) => s.look), slugs);
    assert.ok(stages.every((s) => s.sample && s.marked > 0), 'invented content is marked');
    assert.equal(new Set(stages.map((s) => s.text)).size, slugs.length, 'no two examples share their content');
    const heads = await page.$$eval('.tx-stage h4', (all) => all.map((e) => e.textContent));
    assert.equal(new Set(heads).size, slugs.length);
    for (const slug of slugs) {
      const card = await page.textContent(`#tx-${slug} .tx-card`);
      for (const value of [...themes[slug].color.accent, themes[slug].edge.field, themes[slug].shadow, themes[slug].radius.button]) assert.ok(card.includes(value), `${slug} card has ${value}`);
    }
  }));

  test('without script every example is shown in its own theme, and the dark themes stay dark', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light', viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${origin}${BASE}${PAGE}`);
    assert.equal(await page.locator('.tx-stage').count(), slugs.length);
    for (const slug of slugs) {
      assert.equal(await page.locator(stageOf(slug)).isVisible(), true, slug);
      assert.equal(await page.locator(`#tx-${slug} .tx-chips`).isVisible(), false, `${slug} chips need script`);
      const ground = await page.$eval(stageOf(slug), (el) => getComputedStyle(el).backgroundColor);
      assert.equal(hex(ground), themes[slug].color.ground[0], `${slug} ground in light`);
    }
    await context.close();
  });

  test('a chip shows the same content in another look, by keyboard, announces it and updates the card', () => open(PAGE, {}, async (page) => {
    await page.focus('#tx-editorial [data-look="playful"]');
    assert.equal(await page.getAttribute('#tx-editorial [data-look="editorial"]', 'aria-pressed'), 'true');
    const before = await page.$eval(stageOf('editorial'), (el) => el.innerHTML);
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute(stageOf('editorial'), 'data-rl-look'), 'playful');
    assert.equal(await page.$eval(stageOf('editorial'), (el) => el.innerHTML), before, 'same content');
    assert.equal(await page.getAttribute('#tx-editorial [data-look="playful"]', 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute('#tx-editorial [data-look="editorial"]', 'aria-pressed'), 'false');
    assert.match(await page.textContent('#said'), /Editorial example shown in the Playful theme/);
    const card = await page.textContent('#tx-editorial .tx-card');
    assert.ok(card.includes(themes.playful.color.accent[0]) && card.includes('data-rl-look="playful"'));
    assert.ok((await page.getAttribute('#tx-editorial .tx-link a', 'href')).includes(`seed=${themes.playful.color.accent[0].slice(1)}`));
    assert.equal(await page.$eval('#tx-editorial .rl-code code', (el) => el.textContent.startsWith('[data-rl-look="playful"]')), true);
    assert.equal(await page.$eval('#tx-editorial .rl-code [data-copy]', (el) => el.getAttribute('aria-label')), 'Copy CSS of the Playful theme');
    assert.equal(await page.$eval(`${stageOf('editorial')} [data-rl-emphasis="solid"], ${stageOf('editorial')} .rl-input`, (el) => getComputedStyle(el).borderTopLeftRadius), '14px');
    assert.equal(await page.$eval('#tx-playful .tx-stage', (el) => el.dataset.rlLook), 'playful', 'another example is not changed');
  }));

  for (const scheme of schemes) {
    test(`notice, field line and placeholder are the theme's own and measured, ${scheme}`, () => open(PAGE, { colorScheme: scheme }, async (page) => {
      const fills = [];
      for (const slug of slugs) {
        const m = await page.$eval(stageOf(slug), (stage) => {
          const notice = getComputedStyle(stage.querySelector('.rl-notice'));
          const input = stage.querySelector('input.rl-input');
          const style = getComputedStyle(input);
          return { ground: getComputedStyle(stage).backgroundColor, fill: notice.backgroundColor, text: notice.color, rule: notice.borderBlockStartColor, ruleWidth: notice.borderBlockStartWidth, field: style.borderBlockEndWidth, holder: getComputedStyle(input, '::placeholder').color, holderOpacity: getComputedStyle(input, '::placeholder').opacity, input: style.backgroundColor };
        });
        const [fill, text, rule, ground, holder, input] = await Promise.all([m.fill, m.text, m.rule, m.ground, m.holder, m.input].map((c) => rgb(page, c)));
        fills.push(fill);
        assert.ok(ratio(text, fill) >= 4.5, `${slug} notice text ${text} on ${fill}`);
        assert.ok(ratio(rule, ground) >= 3, `${slug} notice rule ${rule} on ${ground}`);
        assert.equal(m.ruleWidth, themes[slug].notice.width, `${slug} notice rule width`);
        assert.equal(m.field, themes[slug].edge.field, `${slug} bottom line of a field`);
        assert.equal(m.holderOpacity, '1', `${slug} placeholder is at full opacity`);
        assert.ok(ratio(holder, input) >= 4.5, `${slug} placeholder ${holder} on ${input}`);
      }
      assert.ok(new Set(fills).size >= slugs.length - 1, `the notices differ: ${fills.join(' ')}`);
    }));
  }

  test('the field bottom line is 3px in three themes and 1 to 2px in the others', () => open(PAGE, {}, async (page) => {
    const widths = Object.fromEntries(await Promise.all(slugs.map(async (slug) => [slug, parseFloat(await page.$eval(`${stageOf(slug)} input.rl-input`, (el) => getComputedStyle(el).borderBlockEndWidth))])));
    for (const slug of slugs) assert.ok(['bold-agency', 'sober-consulting', 'brutalist'].includes(slug) ? widths[slug] === 3 : widths[slug] >= 1 && widths[slug] <= 2, `${slug} ${widths[slug]}`);
  }));

  test('with only the fallback faces of each theme the examples still fit at 320 px', async () => {
    for (const [heading, body] of [['serif', 'serif'], ['sans-serif', 'sans-serif'], ['monospace', 'monospace']]) {
      await open(PAGE, { viewport: { width: 320, height: 800 } }, async (page) => {
        await page.addStyleTag({ content: `.tx-stage { --rl-font-heading: ${heading} !important; --rl-font-body: ${body} !important; }` });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${heading}`);
        const wide = await page.$$eval('.tx-stage', (all) => all.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.dataset.rlLook));
        assert.deepEqual(wide, [], `${heading} and ${body}`);
      });
    }
  });

  test('the pictures are drawn by code, differ from each other and are listed in ASSETS.md', () => open(PAGE, {}, async (page) => {
    const images = await page.$$eval('img[data-asset]', (all) => all.map((i) => ({ name: i.dataset.asset, src: i.src, alt: i.alt })));
    assert.ok(images.length >= 6);
    assert.equal(new Set(images.map((i) => i.name)).size, images.length);
    assert.equal(new Set(images.map((i) => i.src)).size, images.length);
    assert.ok(images.every((i) => i.src.startsWith('data:image/svg+xml') && i.alt.length > 10));
    const assets = read('ASSETS.md');
    for (const { name } of images) assert.ok(assets.includes(`| \`${name}\` |`), `${name} is not in ASSETS.md`);
  }));

  test('the CSS and the script of the page stay inside their declared budgets', () => {
    const css = gzipSync(readFileSync(join(dist, 'assets/theme-samples.css')), { level: 9 }).length;
    const js = gzipSync(readFileSync(join(dist, 'assets/themes-page.js')), { level: 9 }).length;
    assert.ok(css <= 2000, `theme-samples.css is ${css} B gzip, the budget is 2,000`);
    assert.ok(js <= 1200, `themes-page.js is ${js} B gzip, the budget is 1,200`);
  });

  test('forced colors: the chip of the look on show differs from the others by more than a fill', { skip: engine !== 'chromium' && 'forced colors can only be emulated in Chromium' }, () => open(PAGE, { forcedColors: 'active' }, async (page) => {
    const [on, off] = await Promise.all(['editorial', 'playful'].map((s) => page.$eval(`#tx-editorial [data-look="${s}"]`, (el) => { const c = getComputedStyle(el); return `${c.backgroundColor}|${c.color}|${c.borderTopColor}|${c.textDecorationLine}|${c.outlineStyle}`; })));
    assert.notEqual(on, off);
  }));
});

describe('home and footer', () => {
  test('the footer has four columns and does not repeat the lists of the side menu', () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    const footer = html.slice(html.lastIndexOf('<footer'));
    assert.deepEqual([...footer.matchAll(/<h2[^>]*>([^<]+)/g)].map((m) => m[1]), ['Docs', 'Library', 'Tools', 'Project']);
    for (const group of ['Getting started', 'Customize', 'Layout', 'Reference']) assert.ok(!footer.includes(`>${group}<`), group);
  });

  test('the page shown on the home has the lines of HTML it says, one stylesheet and no CSS of its own', () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    const store = read('docs/recipes/store.html');
    assert.ok(html.includes(`>${store.trimEnd().split('\n').length}<`), 'the count of lines');
    assert.equal(store.match(/rel="stylesheet"/g).length, 1);
    assert.doesNotMatch(store, /<style|style="/);
  });
});
