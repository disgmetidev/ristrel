// The examples of the site (web/gallery): what each file holds, what its card says, and each one used in a browser.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../src/build.js';
import { PACKAGE, SITE } from '../src/gallery-data.js';
import { BASE } from '../config.js';
import { list, path, read } from '../lib/sources.js';
import { serve } from '../scripts/serve.js';
import { checkHtml, loadVocabulary } from '../../packages/ristrel/cli/check.js';
import { ratio } from '../../scripts/contrast.js';

const playwright = await import('playwright-core');
const engine = process.env.BROWSER ?? 'chromium';
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const PHOTOS = 'https://images.unsplash.com/';
const files = list('web/gallery/', '.html');
const names = files.map((file) => file.slice(0, -5));
const source = (name) => read(`web/gallery/${name}.html`);
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => m[0]);
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

const dist = mkdtempSync(join(tmpdir(), 'ristrel-examples-'));
build(dist);
const page = readFileSync(join(dist, 'examples/index.html'), 'utf8');
const cards = [...page.matchAll(/<article class="rl-example"[^>]*>[\s\S]*?<\/article>/g)].map((m) => m[0]);

describe('the files of the examples', () => {
  test('each file has its entry and each entry its file', () => {
    assert.deepEqual([...names].sort(), Object.keys(SITE).sort());
    assert.deepEqual(list('packages/ristrel/examples/', '.html').map((file) => file.slice(0, -5)).sort(), Object.keys(PACKAGE).sort());
  });

  test('ristrel check finds nothing but the photos of Unsplash', () => {
    const vocabulary = loadVocabulary();
    for (const name of names) {
      const { problems, ownCss } = checkHtml(source(name), vocabulary);
      assert.deepEqual(problems.filter((p) => p.code !== 'remote-image').map((p) => `${name}:${p.line} ${p.message}`), []);
      for (const p of problems) assert.ok(p.message.includes(PHOTOS), `${name}: ${p.message}`);
      assert.deepEqual(ownCss, { styleLines: 0, styleAttributes: 0 }, name);
      // The login page has only labels: there is no made up content to mark. The code of the camp is the one of a video, so its card says it.
      if (name === 'camp-page') assert.match(SITE[name].text, /The camp is made up/);
      else if (name !== 'login-looks') assert.ok(source(name).includes('data-rl-sample'), `${name} does not mark its content as made up`);
    }
  });

  test('each photo has its size, an alt and waits until it is near', () => {
    for (const name of names) {
      for (const img of tags(source(name), 'img')) {
        for (const size of ['width', 'height']) assert.match(attribute(img, size) ?? '', /^[1-9]\d*$/, `${name}: ${size} of ${img}`);
        assert.notEqual(attribute(img, 'alt'), undefined, `${name}: ${img}`);
        assert.doesNotMatch(attribute(img, 'alt'), /^(image|photo|picture)$/i, name);
        assert.equal(attribute(img, 'loading'), 'lazy', name);
        assert.equal(attribute(img, 'decoding'), 'async', name);
      }
    }
  });

  test('every icon is one of the package, drawn with its path', () => {
    const { icons } = JSON.parse(read('packages/ristrel-icons/dist/icons.json'));
    const paths = new Set(icons.map((icon) => icon.path));
    const known = new Set(icons.map((icon) => icon.name));
    for (const name of names) {
      for (const [, d] of source(name).matchAll(/<path d="([^"]+)"/g)) assert.ok(paths.has(d), `${name}: ${d}`);
      for (const [, id] of source(name).matchAll(/sprite\.svg#([\w-]+)/g)) assert.ok(known.has(id), `${name}: ${id}`);
    }
    const shown = [...source('icon-grid').matchAll(/<path d="([^"]+)"\/><\/svg> <span>([\w-]+)<\/span>/g)];
    assert.ok(shown.length >= 24);
    for (const [, d, id] of shown) assert.equal(icons.find((icon) => icon.name === id)?.path, d, id);
  });

  test('the utilities shown are the ones the command writes', () => {
    const decode = (text) => text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
    const [markup, , written] = [...source('utilities-by-size').matchAll(/<code(?: id="written")?>([^<]*)<\/code><\/pre>/g)].map((m) => decode(m[1]));
    const file = join(dist, 'markup.html');
    writeFileSync(file, markup);
    assert.equal(execFileSync(process.execPath, [path('packages/ristrel/cli/ristrel.js'), 'utilities', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), written);
  });
});

describe('the page of examples', () => {
  test('there is one card for each example, with a kind, a line about it and the files it needs', () => {
    assert.equal(cards.length, names.length + Object.keys(PACKAGE).length);
    for (const card of cards) {
      const id = attribute(card, 'id');
      const [kind, text] = PACKAGE[id] ?? [SITE[id].kind, SITE[id].text];
      assert.ok(card.includes(`data-kind="${kind}"`) && card.includes(`<span class="rl-chip">${kind}</span>`), id);
      assert.ok(text.length > 20 && card.includes(text.slice(0, 15)), id);
      assert.ok(card.includes(`href="#${id}"`), `${id} has no link to itself`);
      assert.ok(card.includes('data-copy'), `${id} has no code to copy`);
      const needs = [...card.match(/Needs [\s\S]*?<\/p>/)[0].matchAll(/<code>([^<]+)<\/code>/g)].map((m) => m[1]);
      assert.ok(needs.length, id);
      for (const file of needs) assert.ok(existsSync(path(`packages/ristrel/${file.startsWith('behavior/') ? '' : 'dist/'}${file}`)), `${id}: ${file}`);
    }
  });

  test('the files a card names are the ones that hold its classes and its functions', () => {
    const needs = (id) => cards.find((card) => attribute(card, 'id') === id).match(/Needs [\s\S]*?<\/p>/)[0];
    for (const [id, wanted] of [['kanban', ['ristrel-apps.min.css', 'behavior/apps.js']], ['kinetic-type', ['ristrel-stage.min.css', 'behavior/motion.js']], ['bento', ['ristrel-stage.min.css']], ['motion-presets', ['ristrel-motion-scroll.min.css']], ['text-elements', ['ristrel-content.min.css']], ['new-looks', ['ristrel-themes.min.css']], ['icon-sizes', ['ristrel-labels.min.css']]]) {
      for (const file of wanted) assert.ok(needs(id).includes(`<code>${file}</code>`), `${id}: ${needs(id)}`);
    }
    assert.ok(!needs('bento').includes('behavior/'), 'a stage needs no script');
  });

  test('the number of examples is counted, and there is a filter for each kind', () => {
    assert.ok(page.includes(`${cards.length} examples`));
    const kinds = [...new Set(cards.map((card) => attribute(card, 'data-kind')))].sort();
    assert.deepEqual([...page.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]), ['All', ...kinds]);
    for (const kind of ['Apps', 'Stage', 'Motion', 'Looks', 'Images', 'Icons']) assert.ok(kinds.includes(kind), kind);
  });

  test('the search of the site finds each example by its name and by its classes', () => {
    const index = JSON.parse(readFileSync(join(dist, 'assets/search.json'), 'utf8'));
    for (const card of cards) assert.ok(index.some((entry) => entry.url === `${BASE}examples/#${attribute(card, 'id')}`), attribute(card, 'id'));
    assert.match(index.find((entry) => entry.url === `${BASE}examples/#kanban`).keywords, /rl-kanban/);
  });

  test('the page says where the photos come from', () => {
    assert.match(page, /photos are from Unsplash/);
    const footer = page.slice(page.lastIndexOf('<footer'));
    assert.match(footer, /Unsplash/);
  });
});

let server;
let browser;
let origin;
before(async () => {
  server = await serve(0, dist);
  origin = `http://localhost:${server.address().port}`;
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
  rmSync(dist, { recursive: true, force: true });
});

// Each photo is answered with a drawing of the size its img says, so the tests do not depend on another site. photos: false is a network without it.
const drawn = new Map(names.flatMap((name) => tags(source(name), 'img')).flatMap((img) => [attribute(img, 'src'), ...(attribute(img, 'srcset') ?? '').split(/\s+\d+w,?\s*/)].filter(Boolean).map((url) => [url.replaceAll('&amp;', '&'), [attribute(img, 'width'), attribute(img, 'height')]])));
const drawing = (url) => { const [w, h] = drawn.get(url); return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="gray"/></svg>`; };
async function open(file, options, run) {
  const { photos = true, ...rest } = options;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...rest });
  await context.route(`${PHOTOS}**`, (route) => (photos ? route.fulfill({ body: drawing(route.request().url()), contentType: 'image/svg+xml' }) : route.abort()));
  const view = await context.newPage();
  const problems = [];
  view.on('pageerror', (error) => problems.push(error.message));
  view.on('console', (message) => message.type() === 'error' && !(photos === false && /ERR_FAILED|images\.unsplash/.test(message.text() + message.location().url)) && problems.push(message.text()));
  view.on('request', (request) => { if (!request.url().startsWith(origin) && !request.url().startsWith(PHOTOS) && !request.url().startsWith('data:')) problems.push(`another site: ${request.url()}`); });
  view.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  try {
    await view.goto(`${origin}${BASE}${file}`, { waitUntil: 'load' });
    await run(view);
    assert.deepEqual(problems, [], file);
  } finally {
    await context.close();
  }
}
const alone = (name, options, run) => open(`examples/${name}.html`, options, run);

describe('each example on its own', () => {
  for (const colorScheme of ['light', 'dark']) {
    test(`passes axe and does not scroll sideways at 390, 768 and 1280 px, ${colorScheme}`, async () => {
      for (const name of names) {
        for (const width of [390, 768, 1280]) {
          await alone(name, { colorScheme, viewport: { width, height: 800 } }, async (view) => {
            assert.equal(await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${name} ${width}`);
            await view.addScriptTag({ path: axe });
            const found = await view.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} ${v.nodes[0].target}`));
            assert.deepEqual(found, [], `${name} ${width}`);
          });
        }
      }
    });
  }

  test('without the photos the boxes keep their size and every alt is still there', async () => {
    for (const name of names.filter((n) => source(n).includes(PHOTOS))) {
      const boxes = (view) => view.$$eval('.rl-ratio, .rl-mask, .rl-media, .rl-card, .rl-bento > *', (all) => all.map((el) => { const b = el.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
      let whole;
      const load = (view) => view.$$eval('img', (all) => Promise.all(all.map((img) => { img.loading = 'eager'; return img.complete ? null : new Promise((done) => { img.onload = done; img.onerror = done; }); })));
      await alone(name, {}, async (view) => { await load(view); whole = await boxes(view); });
      await alone(name, { photos: false }, async (view) => {
        await load(view);
        assert.deepEqual(await boxes(view), whole, name);
        assert.equal(await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, name);
        const alts = await view.$$eval('img', (all) => all.map((img) => [img.naturalWidth, img.alt]));
        assert.ok(alts.every(([width]) => width === 0), `${name}: a photo got through`);
        assert.deepEqual(alts.map(([, alt]) => alt), tags(source(name), 'img').map((img) => attribute(img, 'alt')), name);
      });
    }
  });

  test('with reduced motion the examples of motion show everything and nothing moves', async () => {
    for (const name of names.filter((n) => SITE[n].kind === 'Motion' || n === 'marquee' || n === 'stack-cards')) {
      await alone(name, {}, async (view) => {
        await view.waitForTimeout(150);
        const running = await view.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
        assert.equal(running, 0, `${name}: ${running} animations`);
        const hidden = await view.$$eval('main *', (all) => all.filter((el) => el.checkVisibility() && (Number(getComputedStyle(el).opacity) < 1 || getComputedStyle(el).position === 'sticky')).map((el) => el.outerHTML.slice(0, 60)));
        assert.deepEqual(hidden, [], name);
      });
    }
  });
});

const text = (view, selector) => view.locator(selector).first().textContent();
const ring = (view) => view.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; });
const rowNames = (view) => view.$$eval('tbody tr', (rows) => rows.filter((r) => r.checkVisibility()).map((r) => r.querySelector('th').textContent));

describe('each example used', () => {
  test('command palette: Ctrl K, a word that is not in the label, Enter, and Escape gives the focus back', () => alone('command-palette', {}, async (view) => {
    await view.keyboard.press('Control+k');
    assert.ok(await view.isVisible('#commands'));
    await view.keyboard.type('reboot');
    assert.deepEqual(await view.$$eval('#commands li', (all) => all.filter((li) => li.checkVisibility()).map((li) => li.textContent.trim())), ['Restart the server']);
    await view.keyboard.press('Enter');
    assert.equal(await text(view, '#ran'), 'server: restart');
    assert.equal(await view.isVisible('#commands'), false);
    await view.locator('[commandfor="commands"]').focus();
    assert.ok(await ring(view));
    await view.keyboard.press('Enter');
    await view.keyboard.type('zzz');
    assert.ok(await view.isVisible('[data-rl-when="empty"]'));
    await view.keyboard.press('Escape');
    assert.equal(await view.evaluate(() => document.activeElement.getAttribute('commandfor')), 'commands');
  }));

  test('combobox and multiselect: by keyboard, and the native select has the value', async () => {
    await alone('combobox', {}, async (view) => {
      await view.keyboard.press('Tab');
      assert.ok(await ring(view));
      await view.keyboard.type('sao');
      await view.keyboard.press('ArrowDown');
      await view.keyboard.press('Enter');
      assert.equal(await view.$eval('select', (s) => s.value), 'S\u00e3o Paulo');
    });
    await alone('multiselect', {}, async (view) => {
      await view.locator('input').focus();
      await view.keyboard.type('elena');
      await view.keyboard.press('ArrowDown');
      await view.keyboard.press('Enter');
      assert.equal(await text(view, '#count'), '3 chosen');
      await view.keyboard.press('Escape');
      await view.keyboard.press('Backspace');
      assert.equal(await text(view, '#count'), '2 chosen');
    });
  });

  test('date pickers: a day and a range by keyboard', async () => {
    await alone('date-picker', {}, async (view) => {
      await view.locator('.rl-datepicker button').first().focus();
      await view.keyboard.press('Enter');
      await view.waitForFunction(() => document.activeElement.matches('[role="gridcell"]')); // The toggle event of a popover comes a moment later.
      await view.keyboard.press('ArrowRight');
      assert.ok(await ring(view));
      await view.keyboard.press('Enter');
      assert.equal(await view.inputValue('#day'), '2026-03-13');
      assert.ok(await view.locator('[data-rl-mode="inline"] table, [data-rl-mode="inline"] [role="grid"]').first().isVisible(), 'the inline one stays');
    });
    await alone('date-range', {}, async (view) => {
      await view.locator('.rl-datepicker button').first().focus();
      await view.keyboard.press('Enter');
      await view.waitForFunction(() => document.activeElement.matches('[role="gridcell"]')); // The toggle event of a popover comes a moment later.
      await view.keyboard.press('ArrowRight');
      await view.keyboard.press('Enter');
      await view.keyboard.press('ArrowDown');
      await view.keyboard.press('Enter');
      assert.equal(await text(view, '#period'), '2026-06-11 to 2026-06-18');
    });
  });

  test('data grid: sorts by keyboard, pages, changes a column and shows the empty state', () => alone('data-grid', {}, async (view) => {
    assert.deepEqual(await rowNames(view), ['atlas', 'birch', 'cobalt', 'delta']);
    await view.locator('th[data-rl-sort] button').nth(2).focus();
    await view.keyboard.press('Enter');
    assert.deepEqual(await rowNames(view), ['delta', 'birch', 'grove', 'atlas']);
    assert.ok(await ring(view));
    const width = () => view.$eval('thead th', (th) => th.getBoundingClientRect().width);
    const start = await width();
    await view.locator('thead [role="separator"]').first().focus();
    for (let i = 0; i < 4; i++) await view.keyboard.press('ArrowRight');
    assert.ok(await width() > start + 20, `${start} to ${await width()}`);
    await view.click('#clear');
    assert.ok(await view.isVisible('[data-rl-when="empty"]'));
    await view.click('#restore');
    assert.equal(await view.isVisible('[data-rl-when="empty"]'), false);
    assert.equal((await rowNames(view)).length, 4);
  }));

  test('data grid with filters: a pill, the search, the chosen rows and a new row', () => alone('data-grid-filters', {}, async (view) => {
    await view.click('button[value="Open"]');
    assert.deepEqual(await rowNames(view), ['Bistro Norte', 'Delta Print']);
    await view.check('input[value="102"]');
    assert.equal(await text(view, '#state'), '2 rows, 1 chosen');
    await view.click('#pay');
    assert.deepEqual(await rowNames(view), ['Delta Print']);
    await view.click('#add');
    assert.deepEqual(await rowNames(view), ['Delta Print', 'Client 106']);
    await view.click('button[value=""]');
    await view.fill('#search', 'casa');
    await view.waitForFunction(() => [...document.querySelectorAll('tbody tr')].filter((r) => r.checkVisibility()).length === 1);
    assert.deepEqual(await rowNames(view), ['Casa Lumen']);
    await view.fill('#search', 'nobody');
    await view.waitForSelector('[data-rl-when="empty"]:visible');
  }));

  test('tree: opens, closes and chooses by keyboard; in the explorer it fills the table', async () => {
    await alone('tree', {}, async (view) => {
      await view.keyboard.press('Tab');
      assert.ok(await ring(view));
      await view.keyboard.press('Home');
      await view.keyboard.press('ArrowDown');
      await view.keyboard.press('ArrowRight');
      await view.keyboard.press('ArrowRight');
      await view.keyboard.press('Enter');
      assert.equal(await text(view, '#chosen'), 'site/images/cover.webp');
    });
    await alone('explorer', {}, async (view) => {
      await view.click('text=Contracts');
      assert.deepEqual(await rowNames(view), ['lease.pdf', 'power.pdf']);
      await view.click('text=Everything');
      assert.equal((await rowNames(view)).length, 5);
    });
  });

  test('split pane: with the pointer, the arrows, End and Enter', () => alone('split-pane', {}, async (view) => {
    const line = view.locator('[role="separator"]').first();
    const now = async () => Number(await line.getAttribute('aria-valuenow'));
    const box = await line.boundingBox();
    await view.mouse.move(box.x + box.width / 2, box.y + 20);
    await view.mouse.down();
    await view.mouse.move(box.x + 160, box.y + 20, { steps: 5 });
    await view.mouse.up();
    const dragged = await now();
    assert.ok(dragged > 40 && dragged <= 70, `${dragged}`);
    await line.focus();
    await view.keyboard.press('ArrowLeft');
    assert.equal(await now(), dragged - 5);
    assert.ok(await ring(view));
    await view.keyboard.press('End');
    assert.equal(await now(), 70);
    await view.keyboard.press('Enter');
    assert.ok(await now() < 20, 'closed');
    const wide = await view.locator('.rl-split-pane').nth(1).boundingBox();
    assert.equal(Math.round(wide.width), 1280, 'data-rl-bleed reaches both edges');
  }));

  test('kanban: a card goes with the pointer and with the keyboard', () => alone('kanban', {}, async (view) => {
    const cardIds = (id) => view.$$eval(`#${id} li`, (all) => all.map((li) => li.id));
    await view.locator('#racks strong').hover();
    await view.mouse.down();
    const to = await view.locator('#doing ul').boundingBox();
    await view.mouse.move(to.x + 40, to.y + 10, { steps: 12 });
    await view.mouse.move(to.x + 44, to.y + 14, { steps: 3 });
    await view.mouse.up();
    assert.ok((await cardIds('doing')).includes('racks'), 'dragged');
    assert.equal(await text(view, '#moved'), 'racks: todo to doing');
    await view.locator('#cables button').first().focus();
    await view.keyboard.press('ArrowRight');
    assert.ok((await cardIds('doing')).includes('cables'), 'moved with an arrow');
    assert.equal(await text(view, '#todo .rl-kanban-count'), '1');
    assert.ok(await ring(view));
  }));

  test('stepper: an empty field stops it, and it goes to the end by keyboard', () => alone('stepper', {}, async (view) => {
    await view.locator('#name').focus();
    await view.keyboard.press('Enter');
    assert.ok((await text(view, '#name-error')).length > 5);
    assert.ok(await view.isVisible('#name'));
    await view.keyboard.type('atlas');
    await view.keyboard.press('Enter');
    assert.ok(await view.isVisible('#mail'));
    await view.locator('#mail').focus();
    await view.keyboard.type('a@example.com');
    await view.keyboard.press('Enter');
    assert.ok(await view.isVisible('#note'));
    assert.equal(await view.isVisible('[data-rl-go="next"]'), false);
    await view.click('[data-rl-go="prev"]');
    assert.ok(await view.isVisible('#mail'));
    await view.click('[data-rl-go="next"]');
    await view.click('text=Create the server');
    assert.equal(await text(view, '#sent'), 'atlas is ready.');
  }));

  test('toast queue: both tones, an action and no more than three', () => alone('toast-queue', {}, async (view) => {
    const shown = () => view.$$eval('[data-rl-tone]', (all) => all.filter((el) => el.checkVisibility()).map((el) => el.dataset.rlTone));
    await view.click('#undo');
    await view.click('button:text-is("Undo")');
    await view.click('#warn');
    await view.click('#ok');
    await view.click('#ok');
    assert.deepEqual((await shown()).filter((tone) => ['ok', 'warn'].includes(tone)).sort(), ['ok', 'ok', 'warn']);
    assert.match(await view.locator('body').innerText(), /Backup restored[\s\S]*The disk is almost full/);
  }));

  test('the methods open, close, choose and move', () => alone('component-methods', {}, async (view) => {
    const call = (c) => view.click(`main > .rl-row [data-call="${c}"], main .rl-stack [data-call="${c}"]`);
    await call('more show');
    assert.equal(await view.$eval('#more', (d) => d.open), true);
    await call('more toggle');
    assert.equal(await view.$eval('#more', (d) => d.open), false);
    await call('hours toggle');
    assert.ok(await view.isVisible('#hours'));
    await view.click('#hours button');
    assert.equal(await view.isVisible('#hours'), false);
    await call('note show');
    assert.ok(await view.isVisible('#note'));
    await view.click('#note button');
    await call('note toggle');
    assert.ok(await view.$eval('#note', (d) => d.matches(':modal')));
    await view.keyboard.press('Escape');
    await call('halls select river');
    assert.ok(await view.isVisible('#river') && !await view.isVisible('#north'));
    await call('halls select 0');
    assert.ok(await view.isVisible('#north'));
    const at = () => view.$eval('#slides .rl-carousel-track', (el) => el.scrollLeft);
    await call('slides next');
    await view.waitForFunction(() => document.querySelector('#slides .rl-carousel-track').scrollLeft > 50);
    await call('slides previous');
    await view.waitForFunction(() => document.querySelector('#slides .rl-carousel-track').scrollLeft < 5);
    assert.ok(await at() < 5);
    await view.click('#say');
    await view.waitForSelector('text=Saved');
    await view.click('#unsay');
    await view.waitForFunction(() => ![...document.querySelectorAll('.rl-toast')].some((t) => t.checkVisibility()));
  }));

  test('photo gallery and carousel: Enter opens, Escape closes, next and previous move', async () => {
    await alone('photo-gallery', {}, async (view) => {
      await view.keyboard.press('Tab');
      await view.keyboard.press('Enter');
      assert.ok(await view.isVisible('#photo-aisle img'));
      await view.keyboard.press('Escape');
      assert.equal(await view.isVisible('#photo-aisle'), false);
      assert.equal(await view.evaluate(() => document.activeElement.getAttribute('commandfor')), 'photo-aisle');
    });
    await alone('photo-carousel', {}, async (view) => {
      await view.click('#on');
      await view.waitForFunction(() => document.querySelector('.rl-carousel-track').scrollLeft > 50);
      await view.click('#back');
      await view.waitForFunction(() => document.querySelector('.rl-carousel-track').scrollLeft < 5);
      assert.equal(await view.locator('.rl-carousel-dots button').count() > 1, true);
    });
  });

  test('the icon grid copies the SVG of the tile', () => alone('icon-grid', {}, async (view) => {
    await view.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.copied = t; return Promise.resolve(); } } }); });
    await view.locator('.rl-icon-tile').nth(1).focus();
    await view.keyboard.press('Enter');
    assert.match(await view.evaluate(() => window.copied ?? ''), /^<svg [^>]*><path d="/);
  }));

  for (const name of ['login-looks', 'camp-page']) test(`${name} shows its whole file as its code, with no script and no controls of the example`, () => {
    const card = cards.find((c) => attribute(c, 'id') === name);
    const shown = card.match(/<pre[^>]*>([\s\S]*?)<\/pre>/)[1].replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&').trim();
    const { version } = JSON.parse(read('packages/ristrel/package.json'));
    const file = source(name).replace(/\r/g, '').replace('  <link rel="icon" href="data:,">\n', '').replace('../../packages/ristrel/', `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@${version}/`).trim();
    assert.equal(shown, file);
    assert.doesNotMatch(shown, /<script|<select|<!--|data-rl-sample/);
  });
  for (const width of [390, 1280, 1920]) test(`the title, the fields and the button of the login page are one column at ${width}`, () => alone('login-looks', { viewport: { width, height: 800 } }, async (view) => {
    const boxes = await view.$$eval('h1, input, button', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.bottom]; }));
    const [left, right] = boxes[1];
    for (const [l, r] of boxes.slice(1)) { assert.ok(Math.abs(l - left) < 1 && Math.abs(r - right) < 1, JSON.stringify(boxes)); }
    assert.ok(Math.abs(boxes[0][0] - left) < 1, JSON.stringify(boxes));
    assert.ok(right - left <= 720 && right - left >= Math.min(width - 48, 480), `${right - left} px wide`);
    assert.ok(Math.abs((left + right) / 2 - width / 2) < 2, 'not in the middle');
    assert.ok(boxes.at(-1)[2] < 800, 'the button is under the first screen');
    assert.equal(await view.evaluate(() => document.documentElement.scrollWidth), width);
  }));
  for (const [width, features, tents] of [[390, 1, 1], [768, 3, 2], [1280, 3, 2], [1920, 3, 2]]) test(`the page of the camp has ${features} and ${tents} columns at ${width}`, () => alone('camp-page', { viewport: { width, height: 800 } }, async (view) => {
    const columns = (selector) => view.$$eval(selector, (all) => new Set(all.map((e) => Math.round(e.getBoundingClientRect().left))).size);
    assert.equal(await columns('li.rl-surface'), features);
    assert.equal(await columns('.rl-plan'), tents);
    assert.equal(await view.evaluate(() => document.documentElement.scrollWidth), width);
    const [title, limit] = await view.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('h1')); return [r.getBoundingClientRect().right, innerWidth]; });
    assert.ok(title < limit, `the title ends at ${title}`);
  }));
  test('each look changes the page and the mode', () => alone('new-looks', {}, async (view) => {
    const seen = new Set();
    for (const look of ['brutalist', 'editorial-mag', 'kinetic', 'mono', 'glass-aurora']) {
      await view.evaluate((value) => { const c = [...document.querySelectorAll('button, option, input')].find((el) => el.value === value || el.dataset.look === value); if (c.tagName === 'OPTION') { c.parentElement.value = value; c.parentElement.dispatchEvent(new Event('change', { bubbles: true })); } else c.click(); }, look);
      assert.equal(await view.evaluate(() => document.documentElement.dataset.rlLook), look);
      seen.add(await view.evaluate(() => { const s = getComputedStyle(document.querySelector('.rl-card')); const b = getComputedStyle(document.querySelector('.rl-button')); return [s.borderRadius, s.borderWidth, b.fontFamily, b.backgroundColor, getComputedStyle(document.body).backgroundColor].join(); }));
    }
    assert.equal(seen.size, 5, [...seen].join('\n'));
  }));
});

describe('the examples in the page', () => {
  test('the frames follow the theme of the site, filters and direct links work and nothing scrolls sideways', async () => {
    for (const width of [390, 768, 1280]) {
      await open('examples/', { viewport: { width, height: 900 } }, async (view) => {
        assert.equal(await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${width}`);
        await view.click('[data-filter="Apps"]');
        const kinds = await view.$$eval('.rl-example', (all) => [...new Set(all.filter((el) => el.checkVisibility()).map((el) => el.dataset.kind))]);
        assert.deepEqual(kinds, ['Apps']);
        await view.locator('#tree iframe').scrollIntoViewIfNeeded();
        const frame = await (await view.waitForSelector('#tree iframe')).contentFrame();
        await frame.waitForSelector('.rl-tree');
        for (const theme of ['dark', 'light']) {
          await view.evaluate((value) => { document.documentElement.dataset.rlTheme = value; }, theme);
          await frame.waitForFunction((value) => document.documentElement.dataset.rlTheme === value, theme);
        }
      });
    }
    await open('examples/#photo-gallery', {}, async (view) => assert.ok(await view.locator('#photo-gallery').evaluate((el) => { const b = el.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; })));
  });

  test('a frame without a height of its own shows its content whole on a computer', () => open('examples/', {}, async (view) => {
    for (const name of names.filter((n) => !SITE[n].height)) {
      const frame = view.locator(`#${name} iframe`);
      await frame.scrollIntoViewIfNeeded();
      const inner = await (await frame.elementHandle()).contentFrame();
      await inner.waitForLoadState('load');
      await view.waitForTimeout(60);
      const rest = await inner.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const tall = await frame.evaluate((el) => el.getBoundingClientRect().height / 16);
      assert.ok(rest <= 1 || tall >= 47, `${name}: ${rest} px do not fit in ${tall}rem`);
    }
  }));

  test('the icons keep 3 to 1 against their ground, also over a photo', async () => {
    const worst = {};
    for (const colorScheme of ['light', 'dark']) {
      for (const name of names.filter((n) => SITE[n].kind === 'Icons')) {
        await alone(name, { colorScheme }, async (view) => {
          const pairs = await view.$$eval('.rl-icon', (all) => {
            const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const rgba = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
            const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
            return all.filter((svg) => svg.checkVisibility() && (!svg.closest('.rl-overlay') || svg.closest('.rl-badge'))).map((svg) => {
              let ground = [255, 255, 255];
              const line = [];
              for (let el = svg; el; el = el.parentElement) line.unshift(rgba(getComputedStyle(el).backgroundColor));
              for (const [r, g, b, a] of line) ground = ground.map((v, i) => v + ([r, g, b][i] - v) * (a / 255));
              return [hex(rgba(getComputedStyle(svg).color)), hex(ground), svg.parentElement.textContent.trim().slice(0, 30)];
            });
          });
          for (const [ink, ground, label] of pairs) {
            const value = ratio(ink, ground);
            if (!(value >= (worst[colorScheme]?.[0] ?? 99))) worst[colorScheme] = [value, `${name}: ${label}`];
            assert.ok(value >= 3, `${colorScheme} ${name} ${label}: ${value.toFixed(2)}`);
          }
        });
      }
    }
    console.log(`Lowest contrast of an icon: ${Object.entries(worst).map(([scheme, [value, where]]) => `${scheme} ${value.toFixed(2)} (${where})`).join(', ')}`);
  });
});
