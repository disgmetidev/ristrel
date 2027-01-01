// Themes without imports: color math, the contrast pairs, the derivation of a whole theme from one seed color, and the
// CSS and JSON written from a theme. The build and the tests run this file in Node and the Theme builder page runs the
// same file in the browser, so what the page exports is what the build would write for the same theme.

export const ROLES = ['ground', 'plane', 'raised', 'line', 'ink', 'ink-soft', 'accent', 'alert'];

// The pairs held to 4.5:1 in every theme and mode. Control borders and the focus ring are drawn with ink-soft and accent
// in the core, so these pairs also cover the 3:1 of non-text contrast. `line` is a divider and is not held to a ratio.
export const PAIRS = [
  ...['ink', 'ink-soft', 'accent', 'alert'].flatMap((text) => ['ground', 'plane', 'raised'].map((surface) => [text, surface, 4.5])),
  ['ground', 'accent', 4.5], ['ground', 'alert', 4.5],
];

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const hexOf = (rgb) => `#${rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('')}`;

// #rgb or #rrggbb, with or without the #, to [r, g, b] in 0..1; null when it is not a color.
export function parse(text) {
  let h = String(text).trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(h)) h = [...h].map((c) => c + c).join('');
  return /^[0-9a-f]{6}$/.test(h) ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) : null;
}
export const normal = (text) => { const rgb = parse(text); return rgb && hexOf(rgb); };

export function ratio(a, b) {
  const y = (hex) => { const [r, g, bl] = parse(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [y(a), y(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

// OKLCH: lightness 0..1, chroma, hue in degrees.
export function oklch(hex) {
  const [r, g, b] = parse(hex).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const k = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, k), (Math.atan2(k, a) * 180 / Math.PI + 360) % 360];
}
const linear = (L, C, H) => {
  const a = C * Math.cos(H * Math.PI / 180);
  const b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
const inside = (rgb) => rgb.every((c) => c >= -0.0005 && c <= 1.0005);
// The color at this lightness and hue; when the chroma does not fit in sRGB it is reduced until it does.
export function fromOklch(L, C, H) {
  if (!inside(linear(L, C, H))) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (inside(linear(L, mid, H))) lo = mid; else hi = mid; }
    C = lo;
  }
  return hexOf(linear(L, C, H).map(gam));
}

// Hue in degrees of an #rrggbb color, the way HSL measures it.
export function hue(hex) {
  const [r, g, b] = parse(hex);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return 0;
  const raw = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (raw * 60 + 360) % 360;
}
// A grey has no hue: it cannot read as another color, so its gap to any color is the widest.
export const isGrey = (hex) => oklch(hex)[1] < 0.02;
export const colorGap = (a, b) => (isGrey(a) || isGrey(b) ? 180 : hueGap(hue(a), hue(b)));
export const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

export const RADII = {
  square: { button: '0', field: '0', large: '0' },
  slight: { button: '2px', field: '2px' },
  medium: { button: '6px', field: '4px', large: '8px' },
  round: { button: '10px', field: '8px', large: '14px' },
  pill: { button: '999px', field: '14px', large: '24px' },
};
// Only system stacks: a theme never asks the person to load a font.
export const FONTS = {
  system: undefined,
  serif: { heading: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, serif", body: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, serif" },
  display: { heading: "'Arial Black', 'Helvetica Neue', Impact, sans-serif", body: "'Helvetica Neue', Arial, sans-serif" },
  mono: { heading: "ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace", body: "ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace" },
};

const worst = (hex, surfaces, inverse) => Math.min(...surfaces.map((s) => ratio(hex, s)), ...(inverse ? [ratio(inverse, hex)] : []));
// Moves lightness by `step` from `start` until the color reaches 4.5:1 on every surface (and the text color on it).
function settle(start, C, H, step, surfaces, inverse) {
  let L = start;
  let hex = fromOklch(L, C, H);
  for (let i = 0; i < 400 && worst(hex, surfaces, inverse) < 4.5; i++) {
    L = Math.min(1, Math.max(0, L + step));
    hex = fromOklch(L, C, H);
  }
  return hex;
}

// One seed color to a whole theme. `options`: tint (neutrals take a little of the seed's hue), radius and font (keys of
// RADII and FONTS), scheme ('both', 'dark' or 'light'), name. Every pair of PAIRS reaches 4.5:1 in both modes by
// construction; `notes` says what was moved and why. A seed that is not a color gives { error }.
export function derive(seed, { tint = true, radius = 'medium', font = 'system', scheme = 'both', name = 'Mine' } = {}) {
  const parsed = normal(seed);
  if (!parsed) return { error: `${seed} is not a color. Use #rgb or #rrggbb.` };
  const [sl, sc, sh] = oklch(parsed);
  const base = sc < 0.01 ? 250 : sh;
  const n = tint ? Math.min(sc * 0.2, 0.02) : 0;
  const light = { ground: fromOklch(0.985, n, base), plane: fromOklch(0.95, n, base), raised: '#ffffff', line: fromOklch(0.86, n, base), ink: fromOklch(0.2, n, base) };
  const dark = { ground: fromOklch(0.17, n, base), plane: fromOklch(0.22, n, base), raised: fromOklch(0.2, n, base), line: fromOklch(0.38, n, base), ink: fromOklch(0.95, n, base) };
  const surfaces = (set) => [set.ground, set.plane, set.raised];
  light['ink-soft'] = settle(0.45, n, base, -0.01, surfaces(light));
  dark['ink-soft'] = settle(0.78, n, base, 0.01, surfaces(dark));
  const notes = [];
  light.accent = settle(Math.min(sl, 0.62), sc, sh, -0.005, surfaces(light), light.ground);
  dark.accent = settle(Math.max(sl, 0.7), sc, sh, 0.005, surfaces(dark), dark.ground);
  if (light.accent !== parsed) {
    const [, c] = oklch(light.accent);
    notes.push(`Your color ${parsed} became ${light.accent} in light mode: it reaches 4.5:1 on the surfaces, and the surface color on it does too${c < sc * 0.9 ? ', and its chroma was reduced to stay inside sRGB' : ''}.`);
  }
  // The alert is a red that keeps 40 degrees of hue from the accent in both modes; a grey accent has no hue to avoid.
  const make = (h) => [settle(0.5, 0.19, h, -0.005, surfaces(light), light.ground), settle(0.78, 0.15, h, 0.005, surfaces(dark), dark.ground)];
  const gap = ([l, d]) => Math.min(hueGap(hue(l), hue(light.accent)), hueGap(hue(d), hue(dark.accent)));
  let pick = make(27);
  if (sc >= 0.02 && gap(pick) < 40) {
    const options = [350, 45, 330, 65, 10, 300].map((h) => [h, make(h)]);
    const [h, found] = options.find(([, o]) => gap(o) >= 40) ?? options.reduce((x, y) => (gap(y[1]) > gap(x[1]) ? y : x));
    pick = found;
    notes.push(`The alert color moved to hue ${h} to stay apart from your accent.`);
  }
  [light.alert, dark.alert] = pick;
  const theme = { title: name, color: Object.fromEntries(ROLES.map((r) => [r, [light[r], dark[r]]])) };
  if (scheme === 'dark') { theme.scheme = 'dark'; for (const r of ROLES) theme.color[r] = [dark[r], dark[r]]; }
  if (scheme === 'light') { theme.scheme = 'light'; for (const r of ROLES) theme.color[r] = [light[r], light[r]]; }
  if (FONTS[font]) theme.font = { ...FONTS[font] };
  theme.radius = { ...RADII[radius] };
  return { theme, notes };
}

const NAMES = { ink: 'Text', 'ink-soft': 'Soft text', accent: 'Accent', alert: 'Alert', ground: 'Ground', plane: 'Plane', raised: 'Raised' };
// Every pair of a theme in both modes, with its ratio and whether it passes.
export function rows(theme) {
  return ['light', 'dark'].flatMap((mode, i) => PAIRS.map(([a, b, min]) => {
    const value = ratio(theme.color[a][i], theme.color[b][i]);
    return { mode, a, b, min, value, ok: value >= min, label: a === 'ground' ? `${NAMES[b]} text on ${NAMES[a].toLowerCase()}` : `${NAMES[a]} on ${NAMES[b].toLowerCase()}` };
  }));
}
export const failures = (theme) => rows(theme).filter((r) => !r.ok);

// Shadow styles of data-rl-elevation 1, 2 and 3: soft is a blurred shadow tinted by the ink, hard is an offset block with
// no blur, none draws nothing.
export const SHADOWS = {
  soft: ['0 1px 2px color-mix(in srgb, var(--rl-ink) 14%, transparent)', '0 6px 18px color-mix(in srgb, var(--rl-ink) 14%, transparent)', '0 16px 40px color-mix(in srgb, var(--rl-ink) 18%, transparent)'],
  hard: ['2px 2px 0 var(--rl-ink)', '4px 4px 0 var(--rl-ink)', '8px 8px 0 var(--rl-ink)'],
  none: ['none', 'none', 'none'],
};
// What a color-mix(in srgb, a p%, b) computes: each channel mixed in the encoded values, then rounded to 8 bits.
export const mix = (a, b, percent) => hexOf(parse(a).map((c, i) => (c * percent + parse(b)[i] * (100 - percent)) / 100));
// The fill and the rule of a notice in one mode: the source color (accent or ink-soft) mixed into the plane and the ground.
export const noticeColors = (theme, i) => ({
  bg: mix(theme.color[theme.notice.from][i], theme.color.plane[i], theme.notice.tint),
  rule: mix(theme.color[theme.notice.from][i], theme.color.ground[i], theme.notice.rule),
});
// The pairs of a notice, in both modes: the text, the alert text and a link on its fill at 4.5:1, its rule on the ground at 3:1.
export function noticeRows(theme) {
  if (!theme.notice) return [];
  return ['light', 'dark'].flatMap((mode, i) => {
    const { bg, rule } = noticeColors(theme, i);
    return [['Text on notice', theme.color.ink[i], bg, 4.5], ['Alert text on notice', theme.color.alert[i], bg, 4.5], ['Link on notice', (theme.link ?? theme.color.accent)[i], bg, 4.5], ['Notice rule on ground', rule, theme.color.ground[i], 3]]
      .map(([label, a, b, min]) => ({ mode, label, min, value: ratio(a, b), ok: ratio(a, b) >= min }));
  });
}
// The placeholder takes the soft ink, which is held to 4.5:1 on ground, plane and raised, and is drawn at full opacity.
export const PLACEHOLDER = 'color: var(--rl-ink-soft); opacity: 1;';
const unit = (rem, scale) => `${+(rem * scale).toFixed(3)}rem`;
// The block of one theme, as build.js writes it into themes.css. Keys other than color, font, radius and scheme are
// optional: edge (field, base, thin), notice (from, tint, rule, width), shadow (a key of SHADOWS), density (a factor on the
// spacing steps), heading (weight, leading, h1, h2, display, displayWeight, displayLeading, tracking, style), body (leading, measure),
// link (light, dark), ok (bg, ink: the tone ok when it is not made from the accent), tints (four fills for shapes) and aurora (stops, glass), a ground of three colors that fade into it.
export function themeBlock(slug, theme) {
  const lines = ROLES.map((role) => `--rl-${role}: light-dark(${theme.color[role][0]}, ${theme.color[role][1]});`);
  if (theme.font?.heading) lines.push(`--rl-font-display: ${theme.font.heading};`);
  if (theme.font?.body) lines.push(`--rl-font-body: ${theme.font.body};`);
  for (const [key, value] of Object.entries(theme.radius ?? {})) lines.push(`--rl-radius-${key}: ${value};`);
  // Cards, tiles and chips follow the radii of the theme, never the large ones of the base look.
  const { button = '6px', field = '0', large = field } = theme.radius ?? {};
  lines.push(`--rl-radius-tile: ${large};`, `--rl-radius-card: ${large};`, `--rl-radius-chip: ${button};`);
  if (theme.edge?.field) lines.push(`--rl-edge-field: ${theme.edge.field};`);
  if (theme.edge?.base) lines.push(`--rl-edge-base: ${theme.edge.base};`);
  if (theme.edge?.thin) lines.push(`--rl-edge-thin: ${theme.edge.thin};`);
  if (theme.link) lines.push(`--rl-link-color: light-dark(${theme.link.join(', ')});`, '--rl-focus-color: var(--rl-link-color);');
  (theme.tints ?? []).forEach((value, i) => lines.push(`--rl-tint-${i + 1}: ${value};`));
  const n = theme.notice;
  if (n) lines.push(`--rl-notice-bg: color-mix(in srgb, var(--rl-${n.from}) ${n.tint}%, var(--rl-plane));`, `--rl-notice-border: color-mix(in srgb, var(--rl-${n.from}) ${n.rule}%, var(--rl-ground));`, `--rl-notice-border-width: ${n.width};`);
  if (theme.shadow) SHADOWS[theme.shadow].forEach((value, i) => lines.push(`--rl-shadow-${i + 1}: ${value};`));
  if (theme.shadow !== 'soft') lines.push('--rl-button-glow: none;');
  if (theme.density) [2, 3, 4, 6, 8].forEach((step) => lines.push(`--rl-space-${step}: ${unit(step / 4, theme.density)};`));
  const h = theme.heading ?? {};
  for (const [name, value] of [['heading-weight', h.weight], ['heading-leading', h.leading], ['h1-size', h.h1], ['h2-size', h.h2], ['display-size', h.display], ['display-weight', h.displayWeight], ['display-leading', h.displayLeading], ['display-tracking', h.tracking]]) if (value !== undefined) lines.push(`--rl-${name}: ${value};`);
  if (theme.body?.leading) lines.push(`--rl-leading-body: ${theme.body.leading};`);
  if (theme.body?.measure) lines.push(`--rl-measure-prose: ${theme.body.measure};`);
  if (theme.scheme) lines.push(`color-scheme: ${theme.scheme};`);
  return `  [data-rl-look="${slug}"] { ${lines.join(' ')} }`;
}

// What a look sets besides properties, after the rules that every look shares.
export function themeExtras(slug, theme) {
  const own = `[data-rl-look="${slug}"]`;
  const lines = [];
  if (theme.heading?.style) lines.push(`  ${own} :is(h1, h2, .rl-display, .rl-mega) { font-style: ${theme.heading.style}; }`);
  if (theme.ok) lines.push(`  ${own} { --rl-ok-bg: light-dark(${theme.ok.bg.join(', ')}); --rl-ok-ink: light-dark(${theme.ok.ink.join(', ')}); }`);
  // A face with one heavy weight is not made heavier by the browser.
  if (theme.heading?.weight === 900) lines.push(`  ${own} { font-synthesis-weight: none; }`);
  if (theme.aurora) {
    const [a, b, c] = theme.aurora.stops.map(([light, dark]) => `light-dark(${light}, ${dark})`);
    const part = (role) => `color-mix(in srgb, var(--rl-${role}) ${theme.aurora.glass}%, transparent)`;
    lines.push(`  ${own} { background: radial-gradient(70rem 45rem at 8% 0, ${a}, transparent 70%) fixed, radial-gradient(60rem 50rem at 100% 35%, ${b}, transparent 70%) fixed, radial-gradient(70rem 50rem at 35% 110%, ${c}, transparent 70%) fixed, var(--rl-ground); }`,
      `  @supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
    ${own} { --rl-card-bg: ${part('raised')}; --rl-surface-bg: ${part('raised')}; --rl-band-bg: ${part('plane')}; }
    ${own} :is(.rl-card, .rl-surface) { -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
    @media (prefers-reduced-transparency: reduce) { ${own} { --rl-card-bg: var(--rl-raised); --rl-surface-bg: var(--rl-raised); --rl-band-bg: var(--rl-plane); } }
  }`);
  }
  return lines;
}

// The two rules that follow the blocks of a sheet: the look sets the base text and ground, and the placeholder color.
// The roles the base look has and a theme does not name are made from the eight it does.
export const LOOK_RULES = `  [data-rl-look] { --rl-font-heading: var(--rl-font-display); font-family: var(--rl-font-body); color: var(--rl-ink); background: var(--rl-ground); --rl-raised-2: var(--rl-raised); --rl-line-strong: color-mix(in srgb, var(--rl-ink) 22%, var(--rl-ground)); --rl-field-edge: var(--rl-ink-soft); --rl-on-accent: var(--rl-ground); --rl-ok-bg: color-mix(in srgb, var(--rl-accent) 12%, var(--rl-ground)); --rl-ok-ink: var(--rl-ink); --rl-warn-bg: color-mix(in srgb, var(--rl-alert) 12%, var(--rl-ground)); --rl-warn-ink: var(--rl-alert); --rl-shade: #000; --rl-heading-tracking: normal; }
  [data-rl-look] ::placeholder { ${PLACEHOLDER} }`;

// The sheet around the blocks. `layer` is where the rules go; a person's own theme goes in a layer named user.
export function themeSheet(themes, { layer, header } = {}) {
  const blocks = Object.entries(themes).map(([slug, theme]) => themeBlock(slug, theme));
  const body = [...blocks, LOOK_RULES, ...Object.entries(themes).flatMap(([slug, theme]) => themeExtras(slug, theme))].join('\n');
  return `${header ? `${header}\n` : ''}${layer ? `@layer ${layer} {\n${body}\n}` : body.replace(/^  /gm, '')}\n`;
}
