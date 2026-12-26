// Themes: each one is a set of color roles, optional fonts and radii. Checked here, rendered to css/themes.css by build.js.
import { readFileSync } from 'node:fs';
import { ratio } from './contrast.js';
import { ROLES, PAIRS, themeBlock, themeExtras, hue, hueGap, colorGap, mix, noticeRows, LOOK_RULES } from './theme-core.js';

export { themeBlock, hue, hueGap };

export const loadThemes = () => JSON.parse(readFileSync(new URL('../packages/ristrel/tokens/themes.json', import.meta.url), 'utf8'));

const pairs = PAIRS;

export function themeFailures(themes) {
  return Object.entries(themes).flatMap(([slug, theme]) => {
    const missing = ROLES.filter((role) => !theme.color?.[role]).map((role) => `${slug}: no ${role}`);
    if (missing.length) return missing;
    return ['light', 'dark'].flatMap((mode, index) => pairs
      .filter(([text, surface, minimum]) => ratio(theme.color[text][index], theme.color[surface][index]) < minimum)
      .map(([text, surface]) => `${slug} ${mode}: ${text} on ${surface} is ${ratio(theme.color[text][index], theme.color[surface][index]).toFixed(2)}`));
  });
}

// The radius of a button, as a class. Without a value the button keeps the core radius of 6px.
export function radiusClass(value) {
  const px = value === undefined ? 6 : parseFloat(value);
  if (px === 0) return 'square';
  if (px < 4) return 'slight';
  if (px < 8) return 'small';
  if (px < 13) return 'medium';
  return px >= 999 ? 'pill' : 'large';
}

// The least hue, in degrees, two accents may have between them, in light and in dark. Two looks with a smaller gap have to differ in
// at least two of the traits below: what a person sees before the color.
export const MIN_HUE_GAP = 30;

// The gap of every pair of accents: the smaller of the light and the dark gap, lowest first.
export function hueTable(themes) {
  const entries = Object.entries(themes);
  return entries.flatMap(([a, x], i) => entries.slice(i + 1).map(([b, y]) => ({
    a, b, gap: Math.min(...[0, 1].map((mode) => colorGap(x.color.accent[mode], y.color.accent[mode]))),
  }))).sort((p, q) => p.gap - q.gap);
}

const face = (theme) => (/mono/.test(theme.font?.heading) ? 'mono' : /Impact/.test(theme.font?.heading) ? 'display' : /(?<!sans-)serif$/.test(theme.font?.heading) ? 'serif' : 'sans');
export const traits = (theme) => ({
  face: face(theme), radius: radiusClass(theme.radius?.button), shadow: theme.shadow, line: theme.edge?.thin ?? '1px',
  ground: ratio(theme.color.ground[0], '#ffffff') > 10 ? 'dark' : theme.aurora ? 'gradient' : 'plain', title: theme.heading?.h1 ?? '',
});
export function differences(a, b) {
  const [x, y] = [traits(a), traits(b)];
  return Object.keys(x).filter((key) => x[key] !== y[key]);
}
export const distinctionFailures = (themes) => hueTable(themes).filter((r) => r.gap < MIN_HUE_GAP && differences(themes[r.a], themes[r.b]).length < 2)
  .map((r) => `${r.a} and ${r.b}: accents ${Math.round(r.gap)} degrees apart, the least is ${MIN_HUE_GAP}`);

// The notice of each theme: text and alert text on its fill at 4.5:1 and its rule on the ground at 3:1, in both modes.
export const noticeFailures = (themes) => Object.entries(themes).flatMap(([slug, theme]) => (theme.notice ? noticeRows(theme) : [{ mode: '', label: 'no notice', ok: false, value: 0 }])
  .filter((r) => !r.ok).map((r) => `${slug} ${r.mode}: ${r.label} is ${r.value.toFixed(2)}`));

// The placeholder is the soft ink at full opacity: its ratio on the ground, the plane and the raised surface that a field can sit on.
export function placeholderTable(themes) {
  return Object.entries(themes).flatMap(([slug, theme]) => ['light', 'dark'].map((mode, index) => ({
    slug, mode, ratios: ['ground', 'plane', 'raised'].map((surface) => ratio(theme.color['ink-soft'][index], theme.color[surface][index])),
  })));
}

// A card is the raised surface, usually on a plane band: the two must differ enough to see the edge of the card without its border.
export const MIN_SURFACE_STEP = 1.1;
export const surfaceFailures = (themes) => Object.entries(themes).flatMap(([slug, theme]) => [0, 1]
  .filter((mode) => ratio(theme.color.raised[mode], theme.color.plane[mode]) < MIN_SURFACE_STEP)
  .map((mode) => `${slug} ${mode ? 'dark' : 'light'}: raised on plane is ${ratio(theme.color.raised[mode], theme.color.plane[mode]).toFixed(2)}`));

// The alert must not read as the accent: at least 40 degrees of hue between them, in light and in dark.
export function separationFailures(themes) {
  return Object.entries(themes).flatMap(([slug, theme]) => [0, 1]
    .filter((mode) => colorGap(theme.color.accent[mode], theme.color.alert[mode]) < 40)
    .map((mode) => `${slug} ${mode ? 'dark' : 'light'}: accent and alert are ${Math.round(colorGap(theme.color.accent[mode], theme.color.alert[mode]))} degrees apart`));
}

// Contrast of the secondary text on each surface, for the report.
export function secondaryTable(themes) {
  return Object.entries(themes).flatMap(([slug, theme]) => ['light', 'dark'].map((mode, index) => ({
    slug, mode, ratios: ['ground', 'plane', 'raised'].map((surface) => ratio(theme.color['ink-soft'][index], theme.color[surface][index])),
  })));
}

// The optional colors of a look: a link color reads on the three surfaces, and the ink of the tints reads on each of them.
export const ON_TINT = '#101014';
export const BASE_TINTS = ['#ff8f70', '#b9a4ff', '#4fd1a1', '#ffd23f'];
export function extraFailures(themes) {
  const low = (slug, what, a, b) => (ratio(a, b) < 4.5 ? [`${slug}: ${what} is ${ratio(a, b).toFixed(2)}`] : []);
  return [...BASE_TINTS.flatMap((tint) => low('base', `text on ${tint}`, ON_TINT, tint)), ...Object.entries(themes).flatMap(([slug, theme]) => [
    ...(theme.tints ?? []).flatMap((tint) => low(slug, `text on ${tint}`, ON_TINT, tint)),
    ...(theme.link ?? []).flatMap((link, i) => ['ground', 'plane', 'raised'].flatMap((surface) => low(slug, `link on ${surface}`, link, theme.color[surface][i]))),
    // A title over a loose shape of a stage: the tint in light, 45% of it over black in dark. A look that is dark in both modes has only the second.
    ...(theme.tints ?? BASE_TINTS).flatMap((tint) => [...(theme.color.ink[0] === theme.color.ink[1] ? [] : low(slug, `light title over ${tint}`, theme.color.ink[0], tint)), ...low(slug, `dark title over the dark ${tint}`, theme.color.ink[1], mix(tint, '#000000', 45))]),
  ])];
}
// A ground of several colors is checked where it is worst: every mix of its stops in steps of a quarter, bare and under the glass of a
// card and of a plane band. Returns the lowest ratio of each text color in each mode.
export function auroraTable(themes) {
  const shares = [0, 25, 50, 75, 100];
  return Object.entries(themes).filter(([, theme]) => theme.aurora).flatMap(([slug, theme]) => ['light', 'dark'].flatMap((mode, i) => {
    const { stops, glass } = theme.aurora;
    const grounds = shares.flatMap((a) => shares.flatMap((b) => shares.map((c) => mix(stops[0][i], mix(stops[1][i], mix(stops[2][i], theme.color.ground[i], c), b), a))));
    const all = grounds.flatMap((ground) => [ground, mix(theme.color.raised[i], ground, glass), mix(theme.color.plane[i], ground, glass)]);
    return ['ink', 'ink-soft', 'accent', 'alert'].map((role) => ({ slug, mode, role, value: Math.min(...all.map((ground) => ratio(theme.color[role][i], ground))) }));
  }));
}
export const auroraFailures = (themes) => auroraTable(themes).filter((r) => r.value < 4.5).map((r) => `${r.slug} ${r.mode}: ${r.role} on the gradient is ${r.value.toFixed(2)}`);

// The flat look is written by hand: it restores component properties, not only color roles.
const classic = () => readFileSync(new URL('../packages/ristrel/css/classic.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n').trimEnd();

export function themeCss(themes) {
  const blocks = Object.entries(themes).map(([slug, theme]) => themeBlock(slug, theme));
  return `/* Optional themes. Generated from tokens/themes.json by scripts/build.js: edit the JSON, not this file. A separate file. The core stylesheet does not contain it. */
@layer rl.tokens {
${blocks.join('\n')}
${[LOOK_RULES, ...Object.entries(themes).flatMap(([slug, theme]) => themeExtras(slug, theme))].join('\n')}
${classic()}
}
`;
}
