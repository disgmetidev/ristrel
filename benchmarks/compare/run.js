// The same order screen built with Ristrel and with Bootstrap 5.3.9, measured the same way.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { chromium } from 'playwright-core';
import { serve } from '../../scripts/serve.js';
import { buildSubsets, candidateCosts } from './subset.js';
import { moduleWeights } from './modules.js';
import { properties } from '../../scripts/variables.js';

const require = createRequire(import.meta.url);
const repo = new URL('../../', import.meta.url);
const text = (path) => readFileSync(new URL(path, repo), 'utf8').replaceAll('\r\n', '\n');
const axePath = require.resolve('axe-core/axe.min.js');

const brotli = (data) => brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const size = (paths) => {
  const data = Buffer.from(paths.map(text).join(''));
  return { raw: data.length, gzip: gzipSync(data, { level: 9 }).length, brotli: brotli(data) };
};

const libraries = {
  ristrel: {
    page: 'docs/examples/screen.html',
    css: ['packages/ristrel/dist/ristrel.min.css'],
    js: ['benchmarks/results/ristrel-behavior.js'],
    declared: 'packages/ristrel/dist/ristrel.css',
    panel: '#confirm', menu: '#actions', menuToggle: '[popovertarget]', tab: '[role=tab]',
    themeAttribute: 'rlTheme',
  },
  bootstrap: {
    page: 'benchmarks/compare/bootstrap-screen.html',
    css: ['node_modules/bootstrap/dist/css/bootstrap.min.css'],
    js: ['node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'],
    declared: 'node_modules/bootstrap/dist/css/bootstrap.css',
    panel: '#confirm', menu: '.dropdown-menu', menuToggle: '#actions-toggle', tab: '[role=tab]',
    themeAttribute: 'bsTheme',
  },
};
libraries.bootstrapSubset = {
  ...libraries.bootstrap,
  page: 'benchmarks/results/bootstrap-subset-screen.html',
  css: ['benchmarks/results/bootstrap-subset.css'],
  js: ['benchmarks/results/bootstrap-subset.js'],
  declared: 'benchmarks/results/bootstrap-subset.css',
};

// The subset page is the full page with the two asset URLs swapped, so the markup cannot differ.
await buildSubsets();
await moduleWeights();
writeFileSync(new URL(libraries.bootstrapSubset.page, repo), text(libraries.bootstrap.page)
  .replace('../../node_modules/bootstrap/dist/css/bootstrap.min.css', 'bootstrap-subset.css')
  .replace('../../node_modules/bootstrap/dist/js/bootstrap.bundle.min.js', 'bootstrap-subset.js'));

function markup(html) {
  const body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>')).replace(/<script[\s\S]*?<\/script>/g, '');
  const measure = (source) => ({
    lines: source.split('\n').filter((line) => line.trim()).length,
    elements: (source.match(/<[a-z]/g) ?? []).length,
    bytes: Buffer.byteLength(source.replace(/\n\s*/g, '')),
    classNames: [...source.matchAll(/class="([^"]*)"/g)].reduce((n, m) => n + m[1].split(' ').length, 0),
  });
  return { screen: measure(body), form: measure(body.match(/<form[^>]*(needs-validation|data-rl-validate)[\s\S]*?<\/form>/)[0]) };
}

const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });
const url = (path) => `http://localhost:${server.address().port}/${path}`;

async function open(path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  await page.goto(url(path));
  return page;
}
const settle = (page) => page.waitForTimeout(450);

async function violations(library, scheme) {
  const found = {};
  const states = {
    initial: async () => {},
    'invalid form': (page) => page.click('button[type=submit]'),
    'open dialog': (page) => page.click('#open'),
    'open menu': (page) => page.click(library.menuToggle),
  };
  for (const [state, act] of Object.entries(states)) {
    const page = await open(library.page);
    if (scheme === 'dark') await page.evaluate((key) => { document.documentElement.dataset[key] = 'dark'; }, library.themeAttribute);
    await act(page);
    await settle(page);
    await page.addScriptTag({ path: axePath });
    found[state] = await page.evaluate(async () => (await axe.run(document)).violations.map((v) => `${v.id} x${v.nodes.length}`));
    await page.context().close();
  }
  return found;
}

async function behavior(library) {
  const page = await open(library.page);
  const result = {};
  await page.click('button[type=submit]');
  // Two different things: the attribute the library writes, and the state the browser exposes on its own.
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  result.controlsExposedAsInvalidByChromium = nodes.filter((node) => ['textbox', 'checkbox', 'combobox'].includes(node.role?.value)
    && node.properties?.some((p) => p.name === 'invalid' && p.value.value === 'true')).length;
  result.invalidMessagesInDescriptions = nodes.filter((node) => ['textbox', 'checkbox'].includes(node.role?.value)
    && /Enter |Accept /.test(node.description?.value ?? '')).length;
  result.controlsWithAriaInvalidAttribute = await page.$$eval('[aria-invalid="true"]', (all) => all.length);
  result.focusMovedToFirstInvalid = await page.evaluate(() => document.activeElement.id === 'name');

  await page.focus('#open');
  await page.keyboard.press('Enter');
  await settle(page);
  result.dialogTakesFocus = await page.$eval(library.panel, (el) => el.contains(document.activeElement));
  await page.keyboard.press('Escape');
  await settle(page);
  result.dialogReturnsFocus = await page.evaluate(() => document.activeElement.id === 'open');

  await page.focus(`${library.tab} >> nth=0`);
  await page.keyboard.press('ArrowRight');
  await settle(page);
  result.arrowKeysSwitchTabs = await page.$$eval(library.tab, (all) => all[1].getAttribute('aria-selected') === 'true');
  await page.context().close();
  return result;
}

async function withoutJavaScript(library) {
  const page = await open(library.page, { javaScriptEnabled: false });
  const result = {};
  await page.click(library.menuToggle);
  result.menuOpens = await page.isVisible(library.menu);
  if (result.menuOpens) await page.keyboard.press('Escape');
  await page.click('#open');
  await settle(page);
  result.dialogOpens = await page.isVisible(library.panel);
  if (result.dialogOpens) await page.keyboard.press('Escape');
  await page.getByText('Delivery charges', { exact: true }).click();
  await settle(page);
  result.accordionOpens = await page.getByText('Free above 200.').isVisible();
  result.billingContentReachable = await page.getByText('Invoice to the account on file').isVisible();
  await page.context().close();
  return result;
}

async function themeSwitch(library) {
  const page = await open(library.page);
  const median = await page.evaluate((key) => {
    const root = document.documentElement;
    const times = [];
    for (let i = 0; i < 201; i++) {
      const start = performance.now();
      root.dataset[key] = i % 2 ? 'light' : 'dark';
      // Reading a computed value and layout forces the style recalculation.
      void getComputedStyle(document.querySelector('button')).color;
      void document.body.offsetHeight;
      times.push(performance.now() - start);
    }
    return times.sort((a, b) => a - b)[100];
  }, library.themeAttribute);
  await page.context().close();
  return Number(median.toFixed(2));
}

function ssrImport(path) {
  const code = `await import(${JSON.stringify(new URL(path, repo).href)})`;
  return require('node:child_process').spawnSync(process.execPath, ['--input-type=module', '-e', code]).status === 0;
}

async function screenshot(path, width) {
  const page = await open(path, { viewport: { width, height: 900 } });
  const image = await page.screenshot({ fullPage: true });
  await page.context().close();
  return image;
}

// Decodes both captures in the browser, so no image library is needed.
async function differingPixels(first, second) {
  const page = await browser.newPage();
  const count = await page.evaluate(async (images) => {
    const [a, b] = await Promise.all(images.map(async (data) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    }));
    let differing = Math.abs(a.length - b.length) / 4;
    for (let i = 0; i < Math.min(a.length, b.length); i += 4) {
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) differing += 1;
    }
    return differing;
  }, [first.toString('base64'), second.toString('base64')]);
  await page.close();
  return count;
}

async function grid() {
  const pages = { ristrel: 'docs/examples/grid.html', bootstrap: 'benchmarks/compare/bootstrap-grid.html' };
  const region = (path) => text(path).match(/<ul class="(rl-grid|row)[\s\S]*<\/ul>/)[0];
  const rule = text('packages/ristrel/dist/ristrel.min.css').match(/\.rl-grid\{[^}]*\}/)[0];
  const result = {
    ristrelGridRuleBytes: Buffer.byteLength(rule),
    bootstrapGridOnlyCss: size(['benchmarks/results/bootstrap-grid-subset.css']),
    bootstrapGridDistCss: size(['node_modules/bootstrap/dist/css/bootstrap-grid.min.css']),
  };
  for (const [name, path] of Object.entries(pages)) {
    const source = region(path);
    result[name] = {
      elements: (source.match(/<[a-z]/g) ?? []).length,
      bytes: Buffer.byteLength(source.replace(/\n\s*/g, '')),
      classNames: [...source.matchAll(/class="([^"]*)"/g)].reduce((n, m) => n + m[1].split(' ').length, 0),
      columnsAt: {},
    };
    for (const width of [320, 768, 1280]) {
      const page = await open(path, { viewport: { width, height: 900 } });
      result[name].columnsAt[width] = await page.$$eval('main ul > li', (items) => new Set(items.map((li) => Math.round(li.getBoundingClientRect().x))).size);
      await page.context().close();
    }
  }
  return result;
}

// Elements, bytes without indentation and class names of one region of a page.
function region(path, pattern) {
  const source = text(path).match(pattern)[0];
  return {
    elements: (source.match(/<[a-z]/g) ?? []).length,
    bytes: Buffer.byteLength(source.replace(/\n\s*/g, '')),
    classNames: [...source.matchAll(/class="([^"]*)"/g)].reduce((n, m) => n + m[1].split(' ').length, 0),
  };
}
const rules = (pattern) => Buffer.byteLength((text('packages/ristrel/dist/ristrel.min.css').match(pattern) ?? []).join(''));

// Content beside a sidebar: the same two columns in both libraries.
async function sidebar() {
  const pages = {
    ristrel: { path: 'docs/examples/sidebar.html', pattern: /<div class="rl-sidebar">[\s\S]*<\/aside>\s*<\/div>/ },
    bootstrap: { path: 'benchmarks/compare/bootstrap-sidebar.html', pattern: /<div class="row g-4">[\s\S]*<\/aside>\s*<\/div>/ },
  };
  const result = { ristrelSidebarRuleBytes: rules(/\.rl-sidebar[^{}]*\{[^}]*\}/g), bootstrapGridOnlyCss: size(['benchmarks/results/bootstrap-grid-subset.css']) };
  for (const [name, { path, pattern }] of Object.entries(pages)) {
    result[name] = { ...region(path, pattern), sidebarWidthAt: {} };
    for (const width of [320, 768, 1280]) {
      const page = await open(path, { viewport: { width, height: 900 } });
      result[name].sidebarWidthAt[width] = await page.$eval('aside', (el) => Math.round(el.getBoundingClientRect().width));
      await page.context().close();
    }
  }
  return result;
}

const results = { browser: browser.version() };
for (const [name, library] of Object.entries(libraries)) {
  results[name] = {
    css: size(library.css),
    js: size(library.js),
    markup: markup(text(library.page)),
    customPropertiesDeclared: new Set(text(library.declared).match(/--[\w-]+(?=\s*:)/g)).size,
    themeSwitchMs: await themeSwitch(library),
    axeViolations: { light: await violations(library, 'light'), dark: await violations(library, 'dark') },
    behavior: await behavior(library),
    withoutJavaScript: await withoutJavaScript(library),
  };
}
results.subsetPixelsDifferingFromFull = {};
for (const width of [320, 1280]) {
  const full = await screenshot(libraries.bootstrap.page, width);
  const reduced = await screenshot(libraries.bootstrapSubset.page, width);
  results.subsetPixelsDifferingFromFull[width] = await differingPixels(full, reduced);
}
results.ristrel.importsWithoutDom = ssrImport('packages/ristrel/behavior/index.js');
results.bootstrap.importsWithoutDom = ssrImport('node_modules/bootstrap/dist/js/bootstrap.esm.min.js');
results.bootstrapEquivalentsCss = size(['benchmarks/results/bootstrap-equivalents.css']);
results.grid = await grid();
results.sidebar = await sidebar();
results.ristrel.customPropertiesSettable = properties().length;
results.bootstrapEquivalentsJs = size(['benchmarks/results/bootstrap-equivalents.js']);
results.drawer = {
  ristrelRuleBytes: rules(/\.rl-dialog\[data-rl-side[^{}]*\{[^}]*\}/g),
  ristrelMarkup: region('docs/examples/drawer.html', /<div><button[\s\S]*<\/dialog>/),
  bootstrapMarkup: region('benchmarks/compare/bootstrap-components.html', /<button class="btn btn-secondary" type="button" data-bs-toggle="offcanvas"[\s\S]*(?=<script)/),
};
results.candidateCostsOverSubset = await candidateCosts();

await browser.close();
server.close();
writeFileSync(new URL('benchmarks/results/compare.json', repo), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results, null, 1));
