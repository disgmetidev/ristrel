// The optional patterns file, measured in a browser: the grid never leaves one card alone in the last row, the footer does not orphan a block,
// the menu works from the keyboard without script of the page, the controls are touch size, the group has a usable width.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../scripts/serve.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
let server;
let browser;

before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
  console.log(`engine: ${engine} ${browser.version()}`);
});
after(async () => {
  await browser?.close();
  server.close();
});

const WIDTHS = [360, 390, 600, 736, 1024, 1280];
const origin = () => `http://localhost:${server.address().port}/`;
async function open(html, width, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, ...options });
  const page = await context.newPage();
  const dist = `${origin()}packages/ristrel/dist/`;
  // The page is served from the same origin as the files, so that a module of the package can be imported on every engine.
  const document = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="${dist}ristrel-all.min.css"></head><body>${html}</body></html>`;
  await page.route(`${origin()}__page.html`, (route) => route.fulfill({ contentType: 'text/html', body: document }));
  await page.goto(`${origin()}__page.html`);
  await page.waitForLoadState('load');
  return { page, close: () => context.close() };
}

const card = (i, meta = true) => `<li class="rl-card"><div class="rl-ratio" data-rl-ratio="4x5"><div class="rl-placeholder"></div></div><div class="rl-stack"><h3>Item ${i} with a name</h3>${meta && i % 2 ? '<span class="rl-rating" data-rl-value="4" role="img" aria-label="4 out of 5"></span>' : ''}<div class="rl-stack" data-rl-anchor="end"><strong>$ ${i}</strong><button class="rl-button" type="button">Add to bag</button></div></div></li>`;
const catalog = (n) => `<section class="rl-band"><ul class="rl-catalog">${Array.from({ length: n }, (_, i) => card(i + 1)).join('')}</ul></section>`;

test('a catalog leaves no card alone in the last row, for 2 to 13 cards at six widths', async () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    for (const width of WIDTHS) {
      const { page, close } = await open(catalog(n), width);
      const r = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.rl-catalog > li')].map((el) => el.getBoundingClientRect());
        const rows = new Map();
        for (const box of cards) rows.set(Math.round(box.top), (rows.get(Math.round(box.top)) ?? 0) + 1);
        const counts = [...rows.values()];
        const last = cards.at(-1);
        return { counts, firstWidth: cards[0].width, lastWidth: last.width, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      await close();
      const columns = Math.max(...r.counts);
      const alone = columns > 1 && r.counts.at(-1) === 1 && r.lastWidth < r.firstWidth * 1.4;
      assert.equal(alone, false, `${n} cards at ${width}: rows ${r.counts.join('+')}`);
      assert.equal(r.overflow, false, `${n} cards at ${width} scrolls sideways`);
    }
  }
});

test('a catalog shows two columns on a phone, with a picture no taller than 300px', async () => {
  for (const width of [360, 390]) {
    const { page, close } = await open(catalog(4), width);
    const r = await page.evaluate(() => ({ tops: [...document.querySelectorAll('.rl-catalog > li')].map((el) => Math.round(el.getBoundingClientRect().top)), picture: document.querySelector('.rl-ratio').getBoundingClientRect().height }));
    await close();
    assert.equal(new Set(r.tops).size, 2, `4 cards at ${width} are in two rows of two`);
    assert.ok(r.picture <= 300, `the picture is ${Math.round(r.picture)}px at ${width}`);
  }
});

test('a picture with a control over it keeps the shape of its ratio: the photos of a row are as tall as each other and the control is inside, at six widths', async () => {
  const photo = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"/>`)}`;
  const cards = [[800, 1200], [800, 1000], [1440, 960], [600, 600]].map(([w, h]) => `<li class="rl-card"><div class="rl-ratio rl-media" data-rl-ratio="4x5"><img src="${photo(w, h)}" width="${w}" height="${h}" alt=""><div class="rl-overlay"><button class="rl-button rl-icon-button" type="button" aria-label="Save">+</button></div></div><div class="rl-stack"><h3>Name</h3></div></li>`).join('');
  const { page, close } = await open(`<section class="rl-band"><ul class="rl-catalog">${cards}</ul></section>`, 1280);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.rl-media')].map((el) => { const place = (e) => e.getBoundingClientRect(); const [box, image, button] = [place(el), place(el.querySelector('img')), place(el.querySelector('button'))]; return { ratio: box.width / box.height, image: Math.abs(image.height - box.height), inside: button.bottom <= box.bottom && button.top >= box.top }; }));
    for (const { ratio, image, inside } of boxes) {
      assert.ok(Math.abs(ratio - 0.8) < 0.01, `${width}: ${ratio}`);
      assert.ok(image < 1, `${width}: the picture is ${image} px off`);
      assert.ok(inside, `${width}: the control is outside`);
    }
  }
  await close();
});

test('the title of a tile is inside it with an upright photo and with a wide one, at six widths', async () => {
  const photo = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"/>`)}`;
  const { page, close } = await open(`<section class="rl-band"><ul class="rl-tiles" tabindex="0" aria-label="Kinds">${[[800, 1200], [800, 1000], [1440, 960], [600, 600]].map(([w, h]) => `<li><a class="rl-media rl-tile" href="#x"><img src="${photo(w, h)}" width="${w}" height="${h}" alt=""><span class="rl-overlay">Wind</span></a></li>`).join('')}</ul></section>`, 1280);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.rl-tile')].map((el) => Math.round(Math.abs(el.querySelector('.rl-overlay').getBoundingClientRect().bottom - el.getBoundingClientRect().bottom)))), [0, 0, 0, 0], `${width}`);
  }
  await close();
});

test('an icon button over a photo has a ground of its own, and its icon reads at 3:1 or more on it, pressed or not, in every look', async () => {
  const { loadThemes } = await import('../scripts/themes.js');
  const button = (pressed) => `<button class="rl-button rl-icon-button" type="button" aria-label="Save" aria-pressed="${pressed}"><svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19"/></svg></button>`;
  const { page, close } = await open(`<ul class="rl-catalog"><li class="rl-card"><div class="rl-ratio rl-media" data-rl-ratio="4x5"><div class="rl-placeholder" aria-hidden="true"></div><div class="rl-overlay rl-row">${button(false)}${button(true)}</div></div></li></ul>`, 1280, { reducedMotion: 'reduce' });
  for (const look of Object.keys(loadThemes())) for (const theme of ['light', 'dark']) {
    const result = await page.evaluate(async ([l, t]) => {
      Object.assign(document.documentElement.dataset, { rlLook: l, rlTheme: t });
      await Promise.all(document.getAnimations().map((a) => a.finished));
      const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const read = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
      const light = (rgb) => { const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return [...document.querySelectorAll('.rl-icon-button')].map((el) => { const css = getComputedStyle(el), ground = read(css.backgroundColor), ink = read(css.color); const [a, b] = [light(ground), light(ink)].sort((x, y) => y - x); return { opaque: ground[3] === 255, ratio: (a + 0.05) / (b + 0.05) }; });
    }, [look, theme]);
    for (const { opaque, ratio } of result) { assert.ok(opaque, `${look} ${theme}: the ground lets the photo through`); assert.ok(ratio >= 3, `${look} ${theme}: ${ratio.toFixed(2)}`); }
  }
  await close();
});

test('the price and the button of a card line up across a row, with or without a rating', async () => {
  const { page, close } = await open(catalog(4), 1280);
  const r = await page.evaluate(() => [...document.querySelectorAll('.rl-catalog > li')].map((li) => ({ price: Math.round(li.querySelector('strong').getBoundingClientRect().top), button: Math.round(li.querySelector('button').getBoundingClientRect().bottom) })));
  await close();
  assert.equal(new Set(r.map((x) => x.price)).size, 1, `prices ${r.map((x) => x.price)}`);
  assert.equal(new Set(r.map((x) => x.button)).size, 1, `buttons ${r.map((x) => x.button)}`);
});

const footer = (links) => `<footer class="rl-band" data-rl-theme="dark"><div class="rl-footer"><div class="rl-stack"><strong class="rl-brand">NOVA WEAR</strong><p>A proposal of contemporary fashion.</p></div>${Array.from({ length: links }, (_, i) => `<nav class="rl-stack" aria-label="Group ${i}"><h3>Group ${i}</h3><ul class="rl-stack"><li><a href="#">One</a></li><li><a href="#">Two</a></li></ul></nav>`).join('')}</div></footer>`;
test('the footer leaves no block alone in a row, with two, three or four link blocks, at six widths', async () => {
  for (const links of [2, 3, 4]) {
    for (const width of WIDTHS) {
      const { page, close } = await open(footer(links), width);
      const r = await page.evaluate(() => {
        const all = [...document.querySelector('.rl-footer').children];
        const brandRow = all.filter((el) => Math.round(el.getBoundingClientRect().top) === Math.round(all[0].getBoundingClientRect().top)).length;
        const kids = all.slice(1);
        const rows = new Map();
        for (const el of kids) rows.set(Math.round(el.getBoundingClientRect().top), (rows.get(Math.round(el.getBoundingClientRect().top)) ?? 0) + 1);
        return { counts: [...rows.values()], brandRow, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      await close();
      const alone = Math.max(...r.counts) > 1 && r.counts.at(-1) === 1;
      assert.equal(alone, false, `${links} link blocks at ${width}: rows ${r.counts.join('+')}`);
      assert.equal(r.overflow, false);
      if (width >= 1024 && links <= 3) assert.equal(r.brandRow, links + 1, `${links} link blocks at ${width}: the brand shares the row with the links`);
      if (width === 600 && links === 3) assert.equal(r.brandRow, 1, 'brand has its own row at 600');
    }
  }
});

const header = `<header class="rl-header"><a class="rl-brand" href="#">NOVA WEAR</a><nav class="rl-nav" aria-label="Main"><ul class="rl-row"><li><a href="#" aria-current="page">Home</a></li><li><a href="#shop">Shop</a></li></ul></nav><div class="rl-row"><button class="rl-button" type="button">Bag <span class="rl-badge" data-rl-tone="accent">2</span></button><button class="rl-button rl-menu-button" id="open" type="button" command="show-modal" commandfor="menu" aria-label="Menu">Menu</button></div></header>
<dialog class="rl-dialog" id="menu" data-rl-side="start" aria-labelledby="mt"><form method="dialog" class="rl-stack"><h2 id="mt">Menu</h2><nav class="rl-nav" aria-label="Menu"><ul class="rl-stack"><li><a href="#">Home</a></li><li><a href="#shop">Shop</a></li></ul></nav><button class="rl-button" value="close">Close</button></form></dialog><main><h1>Page</h1></main>`;
test('the menu button shows under 48rem, opens the side panel from the keyboard and Escape closes it; at 1280 the navigation shows and the button does not', async () => {
  for (const width of [360, 390, 600, 736]) {
    const { page, close } = await open(header, width);
    await page.addScriptTag({ type: 'module', content: `import { initInvokers } from '${origin()}packages/ristrel/behavior/index.js'; initInvokers(document); window.__ready = true;` });
    await page.waitForFunction(() => window.__ready === true);
    const state = await page.evaluate(() => ({ nav: getComputedStyle(document.querySelector('.rl-header > nav')).display, button: getComputedStyle(document.querySelector('#open')).display, height: document.querySelector('#open').getBoundingClientRect().height }));
    assert.equal(state.nav, 'none', `navigation is replaced at ${width}`);
    assert.notEqual(state.button, 'none', `menu button shows at ${width}`);
    assert.ok(state.height >= 44, `menu button is ${state.height}px high at ${width}`);
    await page.focus('#open');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.querySelector('#menu').open), true, `Enter opens the menu at ${width}`);
    assert.equal(await page.evaluate(() => document.querySelector('#menu').contains(document.activeElement)), true, 'focus moves into the panel');
    await page.keyboard.press('Escape');
    // Closing is native and can take a frame or two in an older engine.
    await page.waitForFunction(() => !document.querySelector('#menu').open, null, { timeout: 3000 }).catch(() => {});
    assert.equal(await page.evaluate(() => document.querySelector('#menu').open), false, `Escape closes the menu at ${width}`);
    await close();
  }
  const { page, close } = await open(header, 1280);
  const wide = await page.evaluate(() => ({ nav: getComputedStyle(document.querySelector('.rl-header > nav')).display, button: getComputedStyle(document.querySelector('#open')).display }));
  await close();
  assert.notEqual(wide.nav, 'none');
  assert.equal(wide.button, 'none');
});

test('data-rl-collapse moves the width where the navigation gives way to the menu', async () => {
  for (const [value, under, over] of [['small', 520, 600], ['large', 1000, 1100]]) {
    for (const [width, expectMenu] of [[under, true], [over, false]]) {
      const { page, close } = await open(header.replace('class="rl-header"', `class="rl-header" data-rl-collapse="${value}"`), width);
      const shown = await page.evaluate(() => getComputedStyle(document.querySelector('#open')).display !== 'none');
      await close();
      assert.equal(shown, expectMenu, `${value} at ${width}`);
    }
  }
});

test('the controls of the patterns are 44px high on a phone', async () => {
  const toolbar = `<div class="rl-toolbar"><div class="rl-field"><label class="rl-label" for="q">Search</label><input class="rl-input" id="q" type="search"></div><div class="rl-row" role="group" aria-label="Category"><button class="rl-pill" type="button" aria-pressed="true">All</button><button class="rl-pill" type="button">Men</button></div></div>`;
  for (const width of [360, 390]) {
    const { page, close } = await open(header + toolbar + catalog(2), width);
    const small = await page.evaluate(() => [...document.querySelectorAll('.rl-header .rl-button, .rl-toolbar .rl-pill, .rl-toolbar .rl-input, .rl-card .rl-button')].map((el) => [el.className, Math.round(el.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
    await close();
    assert.deepEqual(small, [], `controls under 44px at ${width}`);
  }
});

test('with the fade scrim the text over the photo of a card starts where the text under it does', async () => {
  const html = '<section class="rl-band"><ul class="rl-grid" data-rl-cols="1 sm:3"><li class="rl-card"><div class="rl-ratio rl-media" data-rl-ratio="3x2" data-rl-scrim="fade"><div class="rl-placeholder"></div><div class="rl-overlay"><h2>Hedge Maze</h2></div></div><div class="rl-stack"><p>Playing Survival</p></div></li></ul></section>';
  for (const width of [1280, 360]) {
    const { page, close } = await open(html, width);
    const [over, under] = await page.evaluate(() => ['h2', '.rl-card p'].map((selector) => Math.round(document.querySelector(selector).getBoundingClientRect().left)));
    await close();
    assert.equal(over, under, `at ${width}`);
  }
});

test('tiles scroll sideways on a phone and fill a grid from 40rem, with no page overflow', async () => {
  const tiles = `<section class="rl-band"><ul class="rl-tiles" tabindex="0" aria-label="Categories">${['Women', 'Men', 'Accessories'].map((name) => `<li><a class="rl-media rl-tile" data-rl-scrim="bottom" href="#"><div class="rl-placeholder"></div><span class="rl-overlay">${name}</span></a></li>`).join('')}</ul></section>`;
  const narrow = await open(tiles, 390);
  const a = await narrow.page.evaluate(() => { const el = document.querySelector('.rl-tiles'); return { scroll: el.scrollWidth > el.clientWidth, page: document.documentElement.scrollWidth > innerWidth }; });
  await narrow.close();
  assert.equal(a.scroll, true, 'the row scrolls');
  assert.equal(a.page, false, 'the page does not');
  const wide = await open(tiles, 1280);
  const b = await wide.page.evaluate(() => { const el = document.querySelector('.rl-tiles'); return { scroll: el.scrollWidth > el.clientWidth, rows: new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().top))).size }; });
  await wide.close();
  assert.equal(b.scroll, false);
  assert.equal(b.rows, 1, 'three tiles in one row');
});

test('a group in a stack grows to a usable width and never wider than its column', async () => {
  const form = `<form class="rl-stack"><div class="rl-group" data-rl-justify="center"><input class="rl-input" type="email" aria-label="Email" placeholder="name@example.com"><button class="rl-button" type="submit">Subscribe</button></div></form>`;
  for (const [width, min] of [[1280, 320], [360, 0]]) {
    const { page, close } = await open(`<section class="rl-band">${form}</section>`, width);
    const r = await page.evaluate(() => ({ width: document.querySelector('.rl-group').getBoundingClientRect().width, overflow: document.documentElement.scrollWidth > innerWidth }));
    await close();
    assert.ok(r.width >= min, `group is ${Math.round(r.width)}px at ${width}`);
    assert.equal(r.overflow, false);
  }
});

test('a placeholder fills its ratio box and differs between light and dark', async () => {
  const html = '<div class="rl-ratio" data-rl-ratio="4x5" style="inline-size: 200px"><div class="rl-placeholder"></div></div>';
  const seen = [];
  for (const colorScheme of ['light', 'dark']) {
    const { page, close } = await open(html, 800, { colorScheme });
    const r = await page.evaluate(() => { const ph = document.querySelector('.rl-placeholder'); const box = document.querySelector('.rl-ratio').getBoundingClientRect(); const b = ph.getBoundingClientRect(); return { fills: Math.abs(b.width - box.width) < 1 && Math.abs(b.height - box.height) < 1, image: getComputedStyle(ph).backgroundImage }; });
    await close();
    assert.equal(r.fills, true, `fills the box in ${colorScheme}`);
    assert.notEqual(r.image, 'none');
    seen.push(r.image);
  }
  assert.notEqual(seen[0], seen[1], 'the placeholder follows the color scheme');
});

test('the links of the footer take the color of its text, and in every look the accent reads at 6.5:1 or more on the ground, the plane and the raised surface', async () => {
  const { page, close } = await open(footer(3), 1280, { colorScheme: 'dark' });
  const r = await page.evaluate(() => ({ link: getComputedStyle(document.querySelector('.rl-footer a')).color, text: getComputedStyle(document.querySelector('.rl-footer p')).color }));
  await close();
  assert.equal(r.link, r.text, 'the footer link is not the accent');
  const { loadThemes } = await import('../scripts/themes.js');
  const { ratio } = await import('../scripts/contrast.js');
  const low = [];
  for (const [slug, theme] of Object.entries(loadThemes())) for (const [mode, index] of [['light', 0], ['dark', 1]]) for (const surface of ['ground', 'plane', 'raised']) {
    const value = ratio(theme.color.accent[index], theme.color[surface][index]);
    if (value < 6.5) low.push(`${slug} ${mode} accent on ${surface}: ${value.toFixed(2)}`);
  }
  assert.deepEqual(low, []);
});

test('a header with a search link, a cart button and a menu button does not overflow at 360 and 390 (found by a blind test)', async () => {
  const crowded = `<header class="rl-header"><a class="rl-brand" href="#">NOVA WEAR</a><nav class="rl-nav" aria-label="Main"><ul class="rl-row"><li><a href="#">Home</a></li></ul></nav><div class="rl-row"><a class="rl-button" data-rl-emphasis="quiet" href="#s">Search</a><button class="rl-button" type="button">Cart (<span>0</span>)</button><button class="rl-button rl-menu-button" type="button">Menu</button></div></header><main class="rl-page"><p>x</p></main>`;
  for (const width of [320, 360, 390]) {
    const { page, close } = await open(crowded, width);
    const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    await close();
    assert.equal(sizes.scroll, sizes.client, `overflow at ${width}`);
  }
});

test('a long address in a footer column is not broken in the middle of a word, and a centered stack in a band keeps its width', async () => {
  const column = (title) => `<div class="rl-stack"><h2>${title}</h2><ul class="rl-stack"><li><a href="#">hello@novawear.example</a></li><li><a href="#">Instagram</a></li></ul></div>`;
  const footerHtml = `<footer class="rl-band"><div class="rl-footer"><div class="rl-stack"><a class="rl-brand" href="#">NOVA WEAR</a><p>Considered everyday clothing, made to last.</p></div>${column('Shop')}${column('Contact')}${column('Follow')}</div></footer>`;
  for (const width of [1280, 1024, 736]) {
    const { page, close } = await open(footerHtml, width);
    const lines = await page.evaluate(() => { const a = [...document.querySelectorAll('.rl-footer a')].find((x) => x.textContent.includes('@')); const r = document.createRange(); r.selectNodeContents(a); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; });
    await close();
    assert.equal(lines, 1, `the address is broken at ${width}`);
  }
  const newsletter = '<section class="rl-band"><div class="rl-center rl-stack"><h2>Join</h2><form class="rl-form"><div class="rl-field"><div class="rl-group"><input class="rl-input" type="email" aria-label="Email"><button class="rl-button" type="submit">Subscribe</button></div></div></form></div></section>';
  for (const [width, least] of [[1280, 480], [390, 300]]) {
    const { page, close } = await open(newsletter, width);
    const group = await page.evaluate(() => document.querySelector('.rl-group').getBoundingClientRect().width);
    await close();
    assert.ok(group >= least, `the subscription field is ${group}px at ${width}`);
  }
});
