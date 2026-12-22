import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { read, root, save } from './lib.js';
import { fixtures } from './fixtures.js';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const shots = `${root}results/focus/`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });

async function open(name, { rtlSheet = false, dir = 'ltr', theme, ...emulation } = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...emulation });
  const themeAttribute = theme ? ` data-bs-theme="${theme}"` : '';
  const css = read(`dist/css/bootstrap${rtlSheet ? '.rtl' : ''}.min.css`);
  const js = read('dist/js/bootstrap.bundle.min.js');
  // Inline so the script runs before `load`: tabs and carousels initialize on that event.
  await page.setContent(`<!doctype html><html lang="en" dir="${dir}"${themeAttribute}><head><title>fixture</title><style>${css}</style></head><body><main>${fixtures[name]}</main><a href="#" id="after">After</a><script>${js}</script></body></html>`);
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-bs-toggle="tooltip"]')) new bootstrap.Tooltip(el);
    for (const el of document.querySelectorAll('[data-bs-toggle="popover"]')) new bootstrap.Popover(el);
    for (const el of document.querySelectorAll('[data-bs-ride="carousel"]')) new bootstrap.Carousel(el);
  });
  return page;
}

// Bootstrap transitions last at most 350 ms.
const settle = (page) => page.waitForTimeout(500);
const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return el === document.body ? 'body' : el.id || el.textContent.trim().slice(0, 20) || el.className;
});
async function press(page, key) {
  await page.keyboard.press(key);
  await settle(page);
}

async function overlay(name) {
  const page = await open(name);
  await page.click('#trigger');
  await settle(page);
  const panel = name === 'modal' ? '#m' : '#o';
  const result = await page.$eval(panel, (el) => ({
    role: el.getAttribute('role'),
    ariaModal: el.getAttribute('aria-modal'),
    nativeDialog: el.tagName === 'DIALOG',
    focusInside: el.contains(document.activeElement),
  }));
  result.behindIsInert = await page.evaluate(() => Boolean(document.querySelector('#trigger').closest('[inert],[aria-hidden="true"]')));
  result.tabOrder = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.$eval(panel, (el) => el.contains(document.activeElement));
    result.tabOrder.push(`${inside ? 'inside' : 'outside'}:${await focused(page)}`);
  }
  result.focusReachesPageBehind = result.tabOrder.some((step) => /outside:(trigger|behind|after)/.test(step));
  await press(page, 'Escape');
  result.escapeCloses = await page.$eval(panel, (el) => !el.classList.contains('show'));
  result.focusReturns = (await focused(page)) === 'trigger';
  await page.close();
  return result;
}

async function dropdown() {
  const page = await open('dropdown');
  await page.focus('#trigger');
  await press(page, 'Enter');
  const result = {
    expanded: await page.getAttribute('#trigger', 'aria-expanded'),
    menuRole: await page.getAttribute('.dropdown-menu', 'role'),
    hasPopup: await page.getAttribute('#trigger', 'aria-haspopup'),
    focusAfterEnter: await focused(page),
  };
  for (const key of ['ArrowDown', 'ArrowDown', 'End', 'Home', 'c']) {
    await press(page, key);
    result[`after ${key}${key === 'ArrowDown' && result['after ArrowDown'] ? ' x2' : ''}`] = await focused(page);
  }
  await press(page, 'Escape');
  result.escapeCloses = !(await page.isVisible('.dropdown-menu'));
  result.focusReturns = (await focused(page)) === 'trigger';
  await page.close();
  return result;
}

async function tabs() {
  const page = await open('tabs');
  await page.focus('#t1');
  const state = async () => ({
    focus: await focused(page),
    selected: await page.$$eval('[role=tab]', (els) => els.find((el) => el.ariaSelected === 'true').id),
    tabindex: await page.$$eval('[role=tab]', (els) => els.map((el) => el.getAttribute('tabindex'))),
  });
  const result = { initial: await state() };
  for (const key of ['ArrowRight', 'End', 'Home']) {
    await press(page, key);
    result[key] = await state();
  }
  await page.close();
  return result;
}

async function accordion() {
  const page = await open('accordion');
  await page.focus('#trigger');
  await press(page, 'ArrowDown');
  const result = { focusAfterArrowDown: await focused(page), nativeDetails: (await page.$('details')) !== null };
  await press(page, 'Enter');
  result.expandedAfterEnter = await page.getAttribute('#trigger', 'aria-expanded');
  await page.close();
  return result;
}

async function hint(name) {
  const page = await open(name);
  const selector = name === 'tooltip' ? '.tooltip' : '.popover';
  if (name === 'tooltip') await page.focus('#trigger');
  else await page.click('#trigger');
  await settle(page);
  const result = {
    shown: (await page.$(selector)) !== null,
    describedBy: (await page.getAttribute('#trigger', 'aria-describedby')) !== null,
  };
  await press(page, 'Escape');
  result.escapeDismisses = (await page.$(selector)) === null;
  await page.close();
  return result;
}

async function carousel() {
  const result = {};
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await open('carousel', { reducedMotion });
    const first = await page.textContent('.carousel-item.active');
    await page.waitForTimeout(1600);
    result[`autoplays with ${reducedMotion}`] = (await page.textContent('.carousel-item.active')) !== first;
    result.hasPauseControl = (await page.$('[data-bs-slide="pause"]')) !== null;
    result.ariaLive = await page.getAttribute('.carousel-inner', 'aria-live');
    await page.close();
  }
  return result;
}

const themeColors = (page) => page.evaluate(() => {
  const value = (id, property) => getComputedStyle(document.getElementById(id))[property];
  return {
    button: value('button', 'backgroundColor'),
    link: value('link', 'color'),
    checkbox: value('check', 'backgroundColor'),
    navPill: value('pill', 'backgroundColor'),
    progressBar: value('bar', 'backgroundColor'),
    pagination: value('page', 'backgroundColor'),
  };
});

async function runtimeTheming() {
  const page = await open('theming', { reducedMotion: 'reduce' });
  const before = await themeColors(page);
  await page.addStyleTag({ content: ':root { --bs-primary: rgb(0, 128, 0); --bs-primary-rgb: 0, 128, 0; }' });
  const after = await themeColors(page);
  await page.close();
  return Object.fromEntries(Object.keys(before).map((key) => [key, { before: before[key], after: after[key], follows: before[key] !== after[key] }]));
}

async function darkMode() {
  const body = async (options) => {
    const page = await open('theming', options);
    const color = await page.$eval('body', (el) => getComputedStyle(el).backgroundColor);
    const scheme = await page.$eval('html', (el) => getComputedStyle(el).colorScheme);
    await page.close();
    return { background: color, colorScheme: scheme };
  };
  return {
    light: await body({}),
    systemDark: await body({ colorScheme: 'dark' }),
    attributeDark: await body({ theme: 'dark' }),
  };
}

const channels = (color) => color.match(/[\d.]+/g).slice(0, 4).map(Number);
const luminance = (rgb) => rgb
  .map((v) => v / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((total, v, i) => total + v * [0.2126, 0.7152, 0.0722][i], 0);

// The first color may be translucent; it is composited over the second.
function contrastRatio(color, backdrop) {
  const [r, g, b, alpha = 1] = channels(color);
  const under = channels(backdrop).slice(0, 3);
  const over = [r, g, b].map((v, i) => v * alpha + under[i] * (1 - alpha));
  const [low, high] = [luminance(over), luminance(under)].sort((x, y) => x - y);
  return Number(((high + 0.05) / (low + 0.05)).toFixed(2));
}

// A focus indicator is visible only if focusing changes at least one pixel around the control.
async function focusVisibility(forcedColors) {
  const result = {};
  for (const id of ['button', 'input', 'check', 'close']) {
    const page = await open('focus', { forcedColors, reducedMotion: 'reduce' });
    const box = await page.locator(`#${id}`).boundingBox();
    const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
    const restingBorder = await page.$eval(`#${id}`, (el) => getComputedStyle(el).borderTopColor);
    const resting = await page.screenshot({ clip, caret: 'hide', path: `${shots}${id}-${forcedColors}-rest.png` });
    for (let i = 0; i < 5 && (await focused(page)) !== id; i++) await page.keyboard.press('Tab');
    const active = await page.screenshot({ clip, caret: 'hide', path: `${shots}${id}-${forcedColors}-focus.png` });
    const style = await page.$eval(`#${id}`, (el) => {
      const computed = getComputedStyle(el);
      return { outline: computed.outlineStyle, boxShadow: computed.boxShadow, borderColor: computed.borderColor };
    });
    // Contrast of each focus cue against what it replaces: the ring against the white page,
    // and the border against its own resting color.
    const ring = style.boxShadow === 'none' ? null : contrastRatio(style.boxShadow, 'rgb(255, 255, 255)');
    const borderChange = contrastRatio(style.borderColor, restingBorder);
    result[id] = { visible: !resting.equals(active), ...style, restingBorder, ringContrastOnWhite: ring, borderChangeContrast: borderChange, size: `${box.width}x${box.height}` };
    await page.close();
  }
  return result;
}

async function validation() {
  const page = await open('forms');
  const result = await page.$eval('#f', (el) => ({
    ariaInvalid: el.getAttribute('aria-invalid'),
    ariaDescribedby: el.getAttribute('aria-describedby'),
    messageVisible: getComputedStyle(document.querySelector('.invalid-feedback')).display !== 'none',
  }));
  await page.close();
  return result;
}

async function contrast(theme) {
  const page = await open('contrast', { theme, reducedMotion: 'reduce' });
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const report = await axe.run(document, { runOnly: ['color-contrast'] });
    return report.violations.flatMap((v) => v.nodes.map((n) => {
      const data = n.any[0].data;
      return { element: document.querySelector(n.target[0]).textContent.trim().slice(0, 40), ratio: data.contrastRatio, foreground: data.fgColor, background: data.bgColor };
    }));
  });
  await page.close();
  return violations;
}

async function rtl() {
  const margin = async (rtlSheet) => {
    const page = await open('theming', { dir: 'rtl', rtlSheet });
    await page.$eval('#button', (el) => el.classList.add('ms-3'));
    const value = await page.$eval('#button', (el) => ({ marginLeft: getComputedStyle(el).marginLeft, marginRight: getComputedStyle(el).marginRight }));
    await page.close();
    return value;
  };
  return { ltrSheetInRtlDocument: await margin(false), rtlSheetInRtlDocument: await margin(true) };
}

save('browser', {
  browser: browser.version(),
  modal: await overlay('modal'),
  offcanvas: await overlay('offcanvas'),
  dropdown: await dropdown(),
  tabs: await tabs(),
  accordion: await accordion(),
  tooltip: await hint('tooltip'),
  popover: await hint('popover'),
  carousel: await carousel(),
  validation: await validation(),
  runtimeTheming: await runtimeTheming(),
  darkMode: await darkMode(),
  focus: await focusVisibility('none'),
  focusForcedColors: await focusVisibility('active'),
  contrastLight: await contrast('light'),
  contrastDark: await contrast('dark'),
  rtl: await rtl(),
});
await browser.close();
