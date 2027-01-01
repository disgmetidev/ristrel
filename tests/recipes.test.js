// The recipes in docs/recipes are complete pages with no CSS of their own. Each one is opened in a browser, in light and dark,
// and must pass axe, scroll sideways at no width, and use only names that `ristrel check` knows.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.js';
import { problems } from '../scripts/recipes-check.mjs';
import { CDN } from '../scripts/recipes-local.mjs';
import { checkHtml, loadVocabulary } from '../packages/ristrel/cli/check.js';

const engine = process.env.BROWSER ?? 'chromium';
const playwright = await import(process.env.OLD_ENGINES ? 'playwright-old' : 'playwright-core');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const recipes = readdirSync(new URL('../docs/recipes/', import.meta.url)).filter((f) => f.endsWith('.html'));
let server;
let browser;

before(async () => {
  server = await serve(0);
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL ?? 'msedge' } : {});
});
after(async () => {
  await browser?.close();
  server.close();
});

test('there are twenty recipes; the studio has a second page, its case study', () => {
  assert.deepEqual([...recipes].sort(), ['agency.html', 'blog.html', 'booking-admin.html', 'conference.html', 'cooking.html', 'courses.html', 'dashboard.html', 'hosting.html', 'inbox.html', 'kinetic.html', 'news.html', 'restaurant.html', 'saas.html', 'scrollstory.html', 'server-panel.html', 'settings.html', 'shop.html', 'store.html', 'studio-case.html', 'studio.html', 'taskboard.html']);
});

// The animations that end: a marquee has no end, and an entry that follows the scroll ends when the page is there.
const settle = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline && Number.isFinite(a.effect.getComputedTiming().endTime)).map((a) => a.finished)));
const read = (file) => readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8');
test('every recipe loads one stylesheet, from the CDN at the version of the package, and has no CSS of its own', () => {
  for (const file of recipes) assert.deepEqual(problems(read(file)), [], file);
});

test('recipes-check finds a style element, a style attribute, a local sheet, a second sheet and another version', () => {
  const page = read('store.html');
  const link = `<link rel="stylesheet" href="${CDN}dist/ristrel-all.min.css">`;
  assert.ok(page.includes(link));
  for (const broken of [
    page.replace('</head>', '<style>p{color:red}</style></head>'),
    page.replace('<h1 ', '<h1 style="color:red" '),
    page.replace(link, '<link rel="stylesheet" href="store.css">'),
    page.replace(link, `${link}<link rel="stylesheet" href="extra.css">`),
    page.replace(CDN, CDN.replace(/@[\d.]+\/$/, '@latest/')),
  ]) assert.notDeepEqual(problems(broken), []);
});

const assets = readFileSync(new URL('../ASSETS.md', import.meta.url), 'utf8');

test('the drawings in the recipes are those of the icon set, hidden from the names of the controls', () => {
  const folder = new URL('../packages/ristrel-icons/dist/svg/', import.meta.url);
  const drawings = new Set(readdirSync(folder).filter((f) => f.endsWith('.svg')).map((f) => readFileSync(new URL(f, folder), 'utf8').match(/ d="([^"]+)"/)[1]));
  let count = 0;
  for (const file of recipes) {
    for (const [svg, d] of read(file).matchAll(/<svg class="rl-icon"[^>]*><path d="([^"]+)"\/><\/svg>/g)) {
      assert.ok(drawings.has(d), `${file}: ${d}`);
      assert.match(svg, /aria-hidden="true"/, file);
      count += 1;
    }
  }
  assert.ok(count >= 40, `${count} icons`);
});

test('in every recipe the navigation marks the section that is read, by scroll and by click', async () => {
  for (const file of recipes) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
    const links = await page.$$eval('header nav.rl-nav a[href^="#"]', (all) => all.map((a) => a.getAttribute('href')).filter((h) => h.length > 1));
    const marked = () => page.$$eval('header nav.rl-nav [aria-current]', (all) => all.map((a) => a.getAttribute('href')));
    for (const href of links) {
      await page.click(`header nav.rl-nav a[href="${href}"]`);
      await page.waitForFunction((h) => [...document.querySelectorAll('header nav.rl-nav [aria-current]')].map((a) => a.getAttribute('href')).join() === h, href, { timeout: 5000 }).catch(() => {});
      assert.deepEqual(await marked(), [href], `${file}: after a click on ${href}`);
    }
    await page.mouse.move(640, 400);
    // Firefox 132 moves one window for each event of the wheel, whatever its distance.
    for (let turn = 0; turn < 20 && await page.evaluate(() => scrollY > 0); turn++) {
      await page.mouse.wheel(0, -20000);
      await page.waitForTimeout(100);
    }
    assert.equal(await page.evaluate(() => scrollY), 0, `${file}: the wheel goes back to the top`);
    await page.waitForTimeout(150);
    assert.ok((await marked()).length <= 1 && !(await marked()).includes(links.at(-1)), `${file}: back at the top ${await marked()}`);
    await context.close();
  }
});

test('every recipe says at the top that it is a simulation, and loads the demonstration script', () => {
  for (const file of recipes) {
    const html = read(file);
    assert.match(html, /<aside class="rl-notice" aria-label="Simulation"><p><strong>This is a demo page\.<\/strong> <span class="rl-hide-sm-down">Buttons, forms and links here are a simulation: nothing is sent, saved or bought\.<\/span> <a href="\.\/">All recipes<\/a><\/p><button [^>]*data-rl-theme-toggle><\/button><\/aside>/, file);
    assert.match(html.split('</head>')[0], /<script src="theme\.js"><\/script>/, `${file}: the mode is set before the first paint`);
    assert.ok(html.indexOf('aria-label="Simulation"') < html.indexOf('<header'), `${file}: the notice comes before the header`);
    assert.match(html, /<script type="module" src="simulation\.js"><\/script>/, file);
    assert.match(html, /<meta name="description" content="[^"]{20,}">/, file);
  }
});

test('every picture is a photograph of the repository with its author, license, source and checksum in ASSETS.md, and none comes from another site', () => {
  const used = new Set();
  for (const file of recipes) {
    for (const [tag] of read(file).matchAll(/<img\b[^>]*>/g)) {
      const src = tag.match(/src="([^"]+)"/)?.[1];
      assert.match(src, /^\.\.\/photos\/[a-z0-9-]+\.webp$/, `${file}: ${src}`);
      assert.match(tag, /alt="[^"]{12,}"/, `${file}: ${src} has no description`);
      assert.match(tag, /width="\d+"/, `${file}: ${src} has no width`);
      assert.match(tag, /height="\d+"/, `${file}: ${src} has no height`);
      const set = [...(tag.match(/srcset="([^"]+)"/)?.[1] ?? '').split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean)];
      for (const path of [src, ...set]) {
        assert.ok(existsSync(new URL(`../docs/${path.slice(3)}`, import.meta.url)), `${file}: ${path} is missing`);
        used.add(`docs/${path.slice(3)}`);
      }
    }
  }
  assert.ok(used.size >= 20, `${used.size} pictures`);
  const rows = [...assets.matchAll(/^\| `(docs\/photos\/[a-z0-9-]+\.webp)` \|(.+)\|$/gm)];
  const listed = new Map(rows.map((m) => [m[1], m[2].split('|').map((cell) => cell.trim())]));
  for (const name of used) {
    const cells = listed.get(name);
    assert.ok(cells, `${name} is not in ASSETS.md`);
    const [title, subject, author, license, source, date, sha, usedIn] = cells;
    assert.ok(title && subject && author && date && usedIn, `${name} has an empty column`);
    assert.match(license, /^(CC0 1\.0|Public Domain Mark 1\.0|Public domain)$/, `${name}: ${license}`);
    assert.match(source, /^https:\/\//, `${name}: ${source}`);
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, `${name}: ${date}`);
    assert.equal(createHash('sha256').update(readFileSync(new URL(`../${name}`, import.meta.url))).digest('hex'), sha, `${name}: the checksum is not the file's`);
    assert.ok(statSync(new URL(`../${name}`, import.meta.url)).size <= 200 * 1024, `${name} is over 200 KB`);
  }
  for (const name of listed.keys()) assert.ok(used.has(name), `${name} is in ASSETS.md and no recipe uses it`);
  // A file with no row is not allowed to sit in the folder either.
  for (const file of readdirSync(new URL('../docs/photos/', import.meta.url)).filter((f) => f.endsWith('.webp'))) assert.ok(listed.has(`docs/photos/${file}`), `docs/photos/${file} has no row in ASSETS.md`);
});

test('the demonstration script is small, the motion is under 1,500 B gzip, neither adds CSS, and the motion moves only transform and opacity', () => {
  const script = readFileSync(new URL('../docs/recipes/simulation.js', import.meta.url), 'utf8');
  const motion = readFileSync(new URL('../docs/recipes/motion.js', import.meta.url), 'utf8');
  assert.ok(gzipSync(script, { level: 9 }).length <= 4096, `${gzipSync(script, { level: 9 }).length} B gzip`);
  assert.ok(gzipSync(motion, { level: 9 }).length <= 1500, `motion.js ${gzipSync(motion, { level: 9 }).length} B gzip`);
  for (const source of [script, motion]) assert.doesNotMatch(source, /createElement\('style'\)|adoptedStyleSheets|insertRule|<style/);
  const properties = [...(motion + script).matchAll(/(?:move|animate)\([^,\[]*,?\s*\[(\{[^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((k) => k[1]));
  assert.ok(properties.length > 0);
  assert.deepEqual([...new Set(properties)].filter((p) => !['opacity', 'transform'].includes(p)), []);
});

for (const file of recipes) {
  test(`${file}: pressing every button, submitting every form and following every link to nowhere sends nothing and leaves the page`, async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);
    const sent = [];
    page.on('request', (request) => sent.push(`${request.method()} ${request.url()}`));
    const before = page.url();
    const count = await page.locator('button[type="submit"], form button:not([type]), a[href="#"], button.rl-button:not([command]):not([popovertarget]):not([aria-pressed]):not([type="reset"])').count();
    for (let i = 0; i < count; i += 1) {
      const target = page.locator('button[type="submit"], form button:not([type]), a[href="#"], button.rl-button:not([command]):not([popovertarget]):not([aria-pressed]):not([type="reset"])').nth(i);
      if (!(await target.isVisible())) continue;
      await target.click({ timeout: 2000, trial: false }).catch(() => {});
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(sent.filter((line) => !/\.(webp|png|jpe?g|svg|woff2?)(\?|$)/.test(line)), [], `${file} sent something`);
    assert.equal(page.url().split('#')[0], before.split('#')[0], 'the page did not navigate');
    await context.close();
  });
}

test('the recipes use every look, and no look more than twice', async () => {
  const { loadThemes } = await import('../scripts/themes.js');
  const looks = recipes.map((file) => readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8').match(/data-rl-look="([^"]+)"/)?.[1]);
  const counts = looks.reduce((m, look) => m.set(look, (m.get(look) ?? 0) + 1), new Map());
  assert.deepEqual([...counts.keys()].sort(), Object.keys(loadThemes()).sort());
  assert.ok([...counts.values()].every((n) => n <= 2), looks.join(', '));
});

for (const file of recipes) {
  test(`${file}: no own CSS, no unknown name, no remote picture, no error from ristrel check`, () => {
    const report = checkHtml(readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8'), loadVocabulary());
    assert.deepEqual(report.problems.filter((p) => p.level !== 'note').map((p) => `${p.line} ${p.message}`), []);
    assert.equal(report.ownCss.styleLines, 0);
    assert.equal(report.ownCss.styleAttributes, 0);
  });

  for (const colorScheme of ['light', 'dark']) {
    test(`${file} ${colorScheme}: axe without violations, no sideways scroll at 360, 390, 736 and 1280, 4xx on no request`, async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme });
      const page = await context.newPage();
      const failed = [];
      page.on('response', (response) => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
      await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
      await page.waitForLoadState('load');
      // A transition of the first paint (seen once, on a cold start) would make axe read a color in between.
      await settle(page);
      await page.addScriptTag({ path: axePath });
      const run = () => page.evaluate(async () => (await axe.run(document)).violations.map((v) => `${v.id} ${v.nodes.slice(0, 2).map((n) => n.target).join(' ')}`));
      // A block that enters with the scroll has no color to read before it enters: such a page is read whole with reduced motion, and moving for everything else.
      const enters = await page.locator('[data-rl-motion], [data-rl-stagger], .rl-marquee').count() > 0;
      assert.deepEqual((await run()).filter((line) => !enters || !line.startsWith('color-contrast')), []);
      if (enters) {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        // Opened again, as a person with that setting opens it: a word caught in the middle of its entry has no final color.
        await page.reload({ waitUntil: 'load' });
        await settle(page);
        await page.addScriptTag({ path: axePath });
        assert.deepEqual(await run(), []);
      }
      for (const width of [360, 390, 736, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 0, `${file} scrolls ${overflow}px sideways at ${width}`);
      }
      assert.deepEqual(failed.filter((line) => !line.includes('favicon')), []);
      await context.close();
    });
  }
}

for (const file of recipes) {
  test(`${file}: on a phone, after reading to the end, it transferred under 500 KB, shifted nothing and printed no error`, { skip: engine !== 'chromium' && 'layout shifts and the mobile emulation are measured in Chromium' }, async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
    const page = await context.newPage();
    const sizes = new Map();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', async (r) => { try { const body = await r.body(); sizes.set(r.url(), /\.(html|css|js|json|svg)$/.test(r.url()) ? gzipSync(body, { level: 9 }).length : body.length); } catch { /* a redirect has no body */ } });
    await page.addInitScript(() => { window.__cls = 0; new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
    await page.waitForLoadState('load');
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(80); }
    await page.waitForTimeout(500);
    const total = [...sizes.values()].reduce((a, b) => a + b, 0);
    assert.ok(total <= 500 * 1024, `${file}: ${Math.round(total / 1024)} KB`);
    assert.ok((await page.evaluate(() => window.__cls)) <= 0.01, `${file} shifted`);
    assert.deepEqual(errors.filter((e) => !/favicon/.test(e)), []);
    await context.close();
  });
}

// The demonstration script: what moves, and what it says when something does nothing.
async function open(file, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
  await page.waitForLoadState('load');
  await settle(page);
  return { page, close: () => context.close() };
}
const shown = (page, selector) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => !el.hidden && el.getClientRects().length).length, selector);
const toastText = async (page) => { await page.waitForFunction(() => document.querySelector('.rl-toast:popover-open')?.textContent); return page.evaluate(() => document.querySelector('.rl-toast:popover-open').textContent); };

test('a link to nowhere and a form say that this is a simulation, and the page does not move', async () => {
  const { page, close } = await open('agency.html');
  await page.click('.rl-masonry a >> nth=0');
  assert.equal(await toastText(page), 'Simulation: nothing was sent.');
  assert.equal(new URL(page.url()).hash, '');
  await page.fill('#email', 'name@example.com');
  await page.fill('#name', 'Ana');
  await page.click('button[type="submit"]');
  assert.equal(await toastText(page), 'Simulation: nothing was sent.');
  await close();
});

test('the store: filters and search hide and show cards, and a bag button raises the counter and says it is not real', async () => {
  const { page, close } = await open('store.html');
  const total = await shown(page, '.rl-catalog > li');
  assert.equal(total, 6);
  await page.click('.rl-pill:has-text("Women")');
  assert.equal(await shown(page, '.rl-catalog > li'), 1);
  assert.equal(await page.getAttribute('.rl-pill:has-text("Women")', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('.rl-pill:has-text("All")', 'aria-pressed'), 'false');
  await page.click('.rl-pill:has-text("All")');
  await page.fill('#search', 'bag');
  assert.equal(await shown(page, '.rl-catalog > li'), 1);
  // Nothing found: the page says so and offers the way back.
  await page.fill('#search', 'zzz');
  assert.equal(await shown(page, '.rl-catalog > li'), 0);
  assert.equal(await page.locator('[data-sim="empty"]').isVisible(), true);
  await page.click('[data-sim="clear"]');
  assert.equal(await page.locator('[data-sim="empty"]').isVisible(), false);
  await page.fill('#search', '');
  assert.equal(await shown(page, '.rl-catalog > li'), total);
  const before = Number(await page.textContent('[data-sim="count"]'));
  await page.click('[data-sim="add"] >> nth=0');
  assert.equal(Number(await page.textContent('[data-sim="count"]')), before + 1);
  assert.equal(await toastText(page), 'Simulation: nothing was sent.');
  await close();
});

test('the shop: at 390, 768 and 1280 the header is one line, its menu opens and no category is alone in a row', async () => {
  for (const width of [390, 768, 1280]) {
    const { page, close } = await open('shop.html', { viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const middles = await page.$$eval('.rl-header > :not(nav), .rl-header > nav:not([popover]:popover-open) a', (all) => all.filter((el) => el.checkVisibility() && el.getBoundingClientRect().height).map((el) => { const box = el.getBoundingClientRect(); return Math.round(box.top + box.height / 2); }));
    assert.ok(Math.max(...middles) - Math.min(...middles) <= 2, `${width}: ${middles}`);
    const rows = await page.$$eval('.rl-tiles > li', (all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
    assert.equal(new Set(rows).size, 1, `${width}: ${rows}`);
    if (width < 1280) {
      await page.click('.rl-menu-button');
      assert.equal(await page.locator('.rl-header nav a').first().isVisible(), true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.rl-header nav a').first().isVisible(), false);
    }
    await close();
  }
});

test('the shop: weather, words, order and saved pieces change the list, and the bag counts, adds and removes with the keyboard', async () => {
  const { page, close } = await open('shop.html', { reducedMotion: 'reduce' });
  const names = () => page.$$eval('#list > li:not([hidden]) h3', (all) => all.map((el) => el.textContent));
  const pill = (name) => page.click(`#kinds .rl-pill:text-is("${name}")`);
  assert.equal((await names()).length, 7);
  await pill('Snow');
  assert.deepEqual(await names(), ['Minus Ten down jacket', 'First Snow parka', 'Long Frost puffer']);
  assert.equal(await page.textContent('#shown'), '3 pieces');
  await page.selectOption('#order', 'low');
  assert.deepEqual(await names(), ['Minus Ten down jacket', 'Long Frost puffer', 'First Snow parka']);
  await page.fill('#search', 'zzz');
  assert.equal(await page.locator('#nothing').isVisible(), true);
  await page.click('#clear');
  assert.equal((await names()).length, 7);
  await page.selectOption('#order', 'new');
  // A category with a photo is a link to the list, already filtered.
  await page.click('.rl-tile[data-show="Rain"]');
  assert.deepEqual(await names(), ['All Day shell']);
  await pill('All');
  const card = (name) => page.locator('#list > li', { hasText: name });
  await card('North hat').locator('[data-save]').click();
  assert.equal(await card('North hat').locator('[data-save]').getAttribute('aria-pressed'), 'true');
  await pill('Saved');
  assert.deepEqual(await names(), ['North hat']);
  await pill('All');
  // The message has the way to the bag, and nothing says that this is a simulation until the checkout.
  for (const name of ['North hat', 'North hat', 'Ridge coat']) await card(name).locator('[data-add]').click();
  assert.equal(await page.textContent('#bag-count'), '3');
  await page.locator('.rl-toast-queue button:text-is("Open the bag")').first().click();
  assert.equal(await page.locator('#bag').evaluate((el) => el.matches(':modal')), true);
  assert.equal(await page.textContent('#bag-total'), '$356');
  const more = page.getByRole('button', { name: 'One more: North hat' });
  await more.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.textContent('#bag-total'), '$394');
  assert.equal(await more.evaluate((el) => el === document.activeElement), true, 'the focus stays on the button');
  await page.getByRole('button', { name: 'Remove: North hat' }).press('Enter');
  assert.equal(await page.textContent('#bag-total'), '$280');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'bag-close', 'the button is gone: the focus goes to the first control of the bag');
  await page.getByRole('button', { name: 'One less: Ridge coat' }).press('Enter');
  assert.equal(await page.locator('#bag-empty').isVisible(), true);
  assert.equal(await page.locator('#bag-foot').isVisible(), false);
  assert.equal(await page.textContent('#bag-count'), '0');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#bag').isVisible(), false);
  await close();
});

test('the SaaS page switches its prices, the hosting page prices a slider, the cooking page scales its quantities, the dashboard filters its alerts', async () => {
  let { page, close } = await open('saas.html');
  await page.click('.rl-pill:has-text("Yearly")');
  assert.deepEqual(await page.$$eval('[data-monthly]', (els) => els.map((e) => e.textContent)), ['$41', '$166']);
  await page.click('.rl-pill:has-text("Monthly")');
  assert.deepEqual(await page.$$eval('[data-monthly]', (els) => els.map((e) => e.textContent)), ['$49', '$199']);
  await close();
  ({ page, close } = await open('hosting.html'));
  await page.fill('#slots', '50');
  assert.equal(await page.textContent('[data-sim-players]'), '50');
  assert.equal(await page.textContent('[data-sim-price]'), '$ 24.00');
  await close();
  ({ page, close } = await open('cooking.html'));
  await page.click('.rl-pill:has-text("4 servings")');
  assert.deepEqual(await page.$$eval('[data-qty]', (els) => els.map((e) => e.textContent)), ['400 g', '80 g', '2 lemons', '60 g']);
  await close();
  ({ page, close } = await open('dashboard.html'));
  assert.equal(await shown(page, 'tbody tr'), 4);
  await page.click('.rl-pill:has-text("Critical")');
  assert.equal(await shown(page, 'tbody tr'), 1);
  await close();
});

test('with reduced motion nothing in a recipe animates, and the numbers that move by themselves stand still', async () => {
  for (const file of recipes) {
    const { page, close } = await open(file, { reducedMotion: 'reduce' });
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(2300);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, file);
    await close();
  }
});

test('the figures that move by themselves are only touched while the window shows them', async () => {
  const { page, close } = await open('hosting.html');
  await page.locator('[data-sim="live"]').first().scrollIntoViewIfNeeded();
  const seen = new Set([await page.textContent('[data-sim="live"]')]);
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(2100); seen.add(await page.textContent('[data-sim="live"]')); }
  assert.ok(seen.size > 1, 'the figure changed at least once in 13 seconds');
  assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), 0, 'no animation is left running');
  await close();
});

test('no recipe has the same id twice: a button would open the first one', () => {
  for (const file of recipes) {
    const ids = [...read(file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], file);
  }
});

test('every recipe has one h1, a language and a description of each picture and placeholder', () => {
  for (const file of recipes) {
    const html = read(file);
    assert.equal([...html.matchAll(/<h1[\s>]/g)].length, 1, file);
    assert.match(html, /<html lang="en"/, file);
    for (const [tag] of html.matchAll(/<[a-z]+ [^>]*class="[^"]*\brl-placeholder\b[^>]*>/g)) assert.match(tag, /aria-hidden="true"|role="img" aria-label="[^"]{8,}"/, `${file}: ${tag}`);
  }
});

test('the studio: the section of projects scrolls sideways with the keyboard, the line has a pause and the case study is one click away and back', async () => {
  const { page, close } = await open('studio.html');
  const rail = page.locator('.rl-hscroll');
  assert.equal(await rail.getAttribute('tabindex'), '0');
  assert.ok(await rail.evaluate((el) => el.scrollWidth > el.clientWidth));
  const pause = page.locator('.rl-marquee-pause input').first();
  await pause.check();
  assert.equal(await page.locator('.rl-marquee-track').first().evaluate((el) => el.getAnimations()[0].playState), 'paused');
  // The block enters as it is scrolled to: the link moves 18 px on the way.
  const link = page.locator('a[href^="studio-case.html"]').first();
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  await settle(page);
  await link.click();
  await page.waitForURL(/studio-case/);
  assert.equal(await page.locator('.rl-case').count(), 1);
  assert.ok(await page.locator('main a[href^="studio.html"]').count() > 0);
  await close();
});

test('the pages with motion: no shift, and everything in its place at the end', { skip: engine !== 'chromium' && 'layout shifts are measured in Chromium' }, async () => {
  // The studio moves on its own: a marquee and the stacked cards.
  const moving = recipes.filter((file) => file === 'studio.html' || /data-rl-(motion|stagger)/.test(readFileSync(new URL(`../docs/recipes/${file}`, import.meta.url), 'utf8')));
  assert.ok(moving.length >= 5, String(moving));
  for (const file of moving) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.addInitScript(() => { window.shift = 0; new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await page.goto(`http://localhost:${server.address().port}/docs/recipes/${file}`);
    await page.waitForLoadState('load');
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 400) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(60); }
    assert.ok(await page.evaluate(() => window.shift) <= 0.01, `${file}: ${await page.evaluate(() => window.shift)}`);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-rl-motion]:not([data-rl-motion="progress"]), [data-rl-stagger] > *')].filter((el) => el.getBoundingClientRect().bottom <= innerHeight && getComputedStyle(el).opacity !== '1').length), 0, file);
    await context.close();
  }
});

test('the board: a card moves with the keyboard, the palette moves and creates, and the panel saves', async () => {
  const { page, close } = await open('taskboard.html', { reducedMotion: 'reduce' });
  const column = (id) => page.evaluate((card) => document.getElementById(card).closest('.rl-kanban-column').id, id);
  const first = await page.locator('.rl-kanban-column li[id]').first().getAttribute('id');
  await page.locator(`#${first} .rl-kanban-move`).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await column(first), 'doing');
  const cards = await page.locator('.rl-kanban-column li[id]').count();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('new card');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.rl-kanban-column li[id]').count(), cards + 1);
  assert.equal(await page.inputValue('#title'), 'New card');
  await page.fill('#title', 'Water the beds');
  await page.click('#editor button[type="submit"], #editor button:not([type])');
  assert.equal(await page.locator('#c10 strong').textContent(), 'Water the beds');
  await page.waitForFunction(() => /Card saved/.test(document.querySelector('.rl-toast-queue')?.textContent));
  await close();
});

test('the inbox: a folder changes the table, the table chooses and the messages are given to a person', async () => {
  const { page, close } = await open('inbox.html', { reducedMotion: 'reduce' });
  const rows = () => page.locator('#messages tbody tr:visible').count();
  const all = await page.evaluate(() => document.querySelectorAll('#messages tbody tr').length);
  const folder = page.locator('#folders li[data-value]:not([data-value=""]) > [role="treeitem"]').first();
  await folder.click();
  assert.ok(await page.evaluate(() => document.querySelectorAll('#messages tbody tr').length) < all);
  assert.ok(await rows() > 0);
  await page.locator('#messages tbody input[type="checkbox"]').first().check();
  assert.equal(await page.textContent('#chosen'), '1 chosen');
  await page.getByRole('treeitem', { name: 'Everything' }).click();
  assert.equal(await page.evaluate(() => document.querySelectorAll('#messages tbody tr').length), all);
  await close();
});

test('the bookings: a day of the calendar filters the table, and the form in steps adds a row', async () => {
  const { page, close } = await open('booking-admin.html', { reducedMotion: 'reduce' });
  const count = () => page.evaluate(() => document.querySelectorAll('#bookings tbody tr').length);
  const shownFirst = await count();
  await page.click('#every');
  const every = await count();
  assert.ok(every > shownFirst);
  await page.locator('#booking').evaluate((form) => {
    // The WebKit of Windows has no date or time field and calls them text: the type is the one that is written.
    const written = (control) => control.getAttribute('type');
    for (const control of form.querySelectorAll('input, select')) if (control.required && !control.value) control.value = written(control) === 'email' ? 'ana@example.com' : written(control) === 'tel' ? '099 123 456' : written(control) === 'date' ? '2026-10-09' : written(control) === 'time' ? '20:30' : 'Ana Sosa';
    form.elements.name.value = 'Ana Sosa';
  });
  for (let i = 0; i < 2; i += 1) await page.click('#booking [data-rl-go="next"]');
  await page.click('#booking button:not([type="button"]):visible');
  await page.waitForFunction((n) => document.querySelectorAll('#bookings tbody tr').length === n + 1, every);
  assert.ok((await page.locator('#bookings tbody').textContent()).includes('Ana Sosa'));
  await close();
});

test('the dashboard: the period draws other charts, a closed alert comes back with undo, and a server opens in the panel', async () => {
  const { page, close } = await open('dashboard.html', { reducedMotion: 'reduce' });
  const shapes = () => page.$$eval('#traffic path, #errors path', (all) => all.map((el) => el.getAttribute('d')));
  const day = await shapes();
  await page.click('#period button:text-is("7 days")');
  const week = await shapes();
  assert.ok(week[0] !== day[0] && week[1] !== day[1]);
  assert.match(await page.getAttribute('#traffic', 'aria-label'), /last 7 days/);
  assert.equal(await page.locator('#period [aria-pressed="true"]').textContent(), '7 days');
  await page.click('#period button:text-is("24 hours")');
  assert.deepEqual(await shapes(), day);
  const alerts = () => page.$$eval('#alerts tbody tr', (all) => all.map((el) => el.cells[0].textContent));
  const all = await alerts();
  await page.click('#alerts tbody tr:nth-child(2) [data-answer="closed"]');
  assert.equal((await alerts()).length, all.length - 1);
  await page.click('.rl-toast-queue button:text-is("Undo")');
  assert.deepEqual(await alerts(), all);
  assert.equal(await page.textContent('#inside-title'), 'db-1');
  await page.click('#machines li:nth-child(1) [data-open]');
  assert.equal(await page.textContent('#inside-title'), 'web-1');
  await page.click('#inspector .rl-close');
  assert.equal(await page.locator('#inspector').isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.closest('li').querySelector('h3').textContent), 'web-1');
  await close();
});

test('the panel of servers: one stops, starts and restarts, another one opens, and the console answers', async () => {
  const { page, close } = await open('server-panel.html', { reducedMotion: 'reduce' });
  const text = (selector) => page.textContent(selector);
  const hedge = (field) => `[data-server="hedge"] [data-field="${field}"]`;
  const power = (value) => `#dashboard [role="group"] button[value="${value}"]`;
  const queue = (words) => page.waitForFunction((w) => document.querySelector('.rl-toast-queue')?.textContent.includes(w), words);
  assert.equal(await text('#running'), '4 of 5 online, 71 people playing');
  // The sums of the page are those of its server cards, and the dashboard opens on the first one.
  assert.equal(await page.locator('#list [data-field="state"]:text-is("Online")').count(), 4);
  assert.equal(await text('#cpu'), await text(hedge('cpu')));
  assert.equal(await text('#memory'), await text(hedge('memory')));
  // What a card says and what the dashboard says are the same server.
  await page.click(hedge('power'));
  assert.equal(await text(hedge('state')), 'Stopped');
  assert.equal(await text('#state'), 'Stopped');
  assert.equal(await text('#players-now'), '0 of 40');
  assert.equal(await page.getAttribute(hedge('power'), 'aria-label'), 'Start Hedge Maze');
  assert.equal(await text('#running'), '3 of 5 online, 53 people playing');
  assert.deepEqual([await page.isDisabled(power('start')), await page.isDisabled(power('restart')), await page.isDisabled(power('stop'))], [false, true, true]);
  await queue('Hedge Maze stopped');
  await page.click('.rl-toast-queue button:text-is("Start again")');
  assert.equal(await text('#state'), 'Starting');
  await queue('Hedge Maze is online');
  assert.equal(await text('#players-now'), '18 of 40');
  await page.click(power('restart'));
  assert.equal(await text('#state'), 'Starting');
  await page.waitForFunction(() => document.getElementById('state').textContent === 'Online');
  // Another server: its name, its address, its photo and its figures.
  await page.click('[data-server="circuit"] [data-field="open"]');
  assert.equal(await text('#name'), 'Night Circuit');
  assert.equal(await text('#address'), 'circuit.pixelpit.example');
  assert.equal(await page.inputValue('#sftp-address'), 'sftp://circuit.pixelpit.example:2022');
  assert.equal(await text('#players-now'), '32 of 60');
  assert.equal(await page.getAttribute('#photo', 'alt'), await page.getAttribute('[data-server="circuit"] img', 'alt'));
  assert.deepEqual(await page.$$eval('[data-field="open"][aria-current="true"]', (all) => all.map((el) => el.closest('li').dataset.server)), ['circuit']);
  const say = async (line) => { await page.fill('#command input', line); await page.press('#command input', 'Enter'); return (await text('#log')).split('\n').at(-1); };
  assert.match(await say('list'), /32 of 60 people online$/);
  assert.match(await say('say <b>hello</b>'), /\[Server\] <b>hello<\/b>$/);
  assert.match(await say('fly'), /There is no command "fly"\. Type help\.$/);
  assert.match(await say('constructor'), /There is no command "constructor"/);
  for (let i = 0; i < 9; i += 1) await say('help');
  assert.equal((await text('#log')).split('\n').length, 9);
  await close();
});

test('the panel of servers: the detail of the cards, the palette, the files, the plugins, the copies and a person who comes back', async () => {
  const { page, close } = await open('server-panel.html', { reducedMotion: 'reduce' });
  const lines = () => page.locator('[data-field="advanced"]:visible').count();
  assert.equal(await lines(), 0);
  await page.click('#detail button[value="advanced"]');
  assert.equal(await lines(), 5);
  await page.click('#detail button[value="simple"]');
  assert.equal(await lines(), 0);
  await page.keyboard.press('Control+k');
  await page.fill('#commands input', 'minigames');
  await page.keyboard.press('Enter');
  assert.equal(await page.textContent('#name'), 'Arcade Lobby');
  assert.equal(await page.locator('#commands').isVisible(), false);
  await page.click('#tree button:text-is("night-shop.yml"), #tree [role="treeitem"]:text-is("night-shop.yml")');
  assert.equal(await page.textContent('#file-name'), 'night-shop.yml');
  assert.match(await page.textContent('#file'), /opens: sunset/);
  await page.click('#switches label:has-text("Duels")');
  assert.equal(await page.textContent('#plugins-on'), '5 of 6 on');
  const copies = await page.locator('#copies > li').count();
  await page.click('#save');
  assert.equal(await page.locator('#copies > li').count(), copies + 1);
  const people = () => page.$$eval('#people strong', (all) => all.map((el) => el.textContent));
  const all = await people();
  await page.click('#people button[aria-label="Remove kettle"]');
  assert.deepEqual(await people(), all.filter((name) => name !== 'kettle'));
  await page.click('.rl-toast-queue button:text-is("Undo")');
  assert.deepEqual(await people(), all);
  await close();
});

test('the bookings: the figures are the sum of the rows, and a table of the room is taken and left', async () => {
  const { page, close } = await open('booking-admin.html', { reducedMotion: 'reduce' });
  const right = () => page.evaluate(() => {
    const rows = [...document.querySelectorAll('#bookings tbody tr')];
    const people = rows.filter((row) => row.cells[4].textContent !== 'Cancelled').reduce((sum, row) => sum + Number(row.cells[3].textContent), 0);
    return { rows: [String(rows.length), document.getElementById('sum-bookings').textContent], people: [String(people), document.getElementById('sum-people').textContent], chart: document.querySelector('#hours path').getAttribute('d') };
  });
  const first = await right();
  await page.click('#every');
  const every = await right();
  for (const { rows, people } of [first, every]) { assert.equal(rows[0], rows[1]); assert.equal(people[0], people[1]); }
  assert.notEqual(first.chart, every.chart);
  assert.equal(await page.textContent('#free'), '5 free, 20 seats');
  await page.click('#room button:has-text("Table 7")');
  assert.equal(await page.textContent('#free'), '4 free, 12 seats');
  await page.click('#room button:has-text("Table 7")');
  assert.equal(await page.textContent('#free'), '5 free, 20 seats');
  await close();
});

test('the inbox: a message opens with a draft, the tone writes another, and the answer closes it', async () => {
  const { page, close } = await open('inbox.html', { reducedMotion: 'reduce' });
  const first = page.locator('#messages tbody tr').first();
  await first.locator('[data-read]').click();
  assert.equal(await page.locator('#message').evaluate((el) => el.matches(':modal')), true);
  assert.equal(await page.textContent('#message-from'), 'Ana Pereira');
  assert.match(await page.inputValue('#draft'), /^Hello Ana,/);
  await page.click('#tone button:text-is("Warm")');
  assert.match(await page.inputValue('#draft'), /^Dear Ana,/);
  await page.click('#reply button[type="submit"]');
  assert.equal(await page.locator('#message').isVisible(), false);
  assert.equal(await first.locator('.rl-chip').textContent(), 'Closed');
  assert.equal(await page.textContent('#today'), '15 of 20 answered today');
  await close();
});

test('the board: one person at a time, and the bar counts what is done', async () => {
  const { page, close } = await open('taskboard.html', { reducedMotion: 'reduce' });
  const people = () => page.$$eval('#board li[id]:not([hidden]) .rl-muted', (all) => [...new Set(all.map((el) => el.textContent))]);
  await page.click('#whose button:text-is("Luis")');
  assert.deepEqual(await people(), ['Luis']);
  await page.click('#whose button:text-is("Everybody")');
  assert.equal((await people()).length, 3);
  await page.evaluate(() => document.getElementById('board').move('c1', 'done'));
  await page.waitForFunction(() => document.getElementById('ready').textContent === '3 of 9 done');
  // A card keeps its day and its labels when it is opened in the panel and saved.
  await page.selectOption('#card', 'c6', { force: true });
  assert.equal(await page.inputValue('#due'), '2026-03-12');
  await page.fill('#due', '2026-03-18');
  await page.click('#editor button[type="submit"]');
  assert.equal(await page.textContent('#c6 time'), '18 March');
  assert.deepEqual(await page.$$eval('#c6 .rl-chip', (all) => all.map((el) => el.textContent).sort()), ['Code', 'Photos']);
  await close();
});

test('the shop: the slider of degrees lists what is warm enough, and the pages with a form of their own say what they kept', async () => {
  const shop = await open('shop.html', { reducedMotion: 'reduce' });
  const list = () => shop.page.$$eval('#cold-list strong', (all) => all.map((el) => el.textContent));
  assert.equal(await shop.page.textContent('#cold-now'), '-6');
  assert.ok((await list()).includes('North hat'));
  await shop.page.fill('#cold', '18');
  assert.deepEqual(await list(), ['Long Frost puffer']);
  await shop.page.fill('#cold', '-10');
  assert.equal((await list()).length, 3);
  await shop.close();
  const settings = await open('settings.html', { reducedMotion: 'reduce' });
  await settings.page.fill('#profile-form [name="display"]', 'Ana R.');
  await settings.page.click('#profile-form button[type="submit"]');
  await settings.page.waitForFunction(() => /^Ana R\., Lisbon time: saved/.test(document.querySelector('.rl-toast-queue')?.textContent ?? ''));
  await settings.close();
});

// axe does not look at the text of an empty field, so a field whose text has the color of its own ground passes it.
test('what is typed in a field of a recipe can be read, in light and dark', async () => {
  for (const file of recipes) for (const colorScheme of ['light', 'dark']) {
    const { page, close } = await open(file, { colorScheme, reducedMotion: 'reduce' });
    const low = await page.evaluate(() => {
      const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const rgba = (color) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
      const light = (color) => { const [r, g, b] = [...color].map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ground = (el) => { const color = rgba(getComputedStyle(el).backgroundColor); return color[3] > 200 || !el.parentElement ? color : ground(el.parentElement); };
      return [...document.querySelectorAll('.rl-input')].filter((el) => {
        const [a, b] = [light(rgba(getComputedStyle(el).color)), light(ground(el))].sort((x, y) => y - x);
        return (a + 0.05) / (b + 0.05) < 4.5;
      }).map((el) => el.outerHTML.slice(0, 90));
    });
    assert.deepEqual(low, [], `${file} ${colorScheme}`);
    await close();
  }
});
