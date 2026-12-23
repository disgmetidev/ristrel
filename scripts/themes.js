// Themes: each one is a set of color roles, optional fonts and radii. Checked here, rendered to css/themes.css by build.js.
import { readFileSync } from 'node:fs';
import { ratio } from './contrast.js';
import { ROLES, PAIRS, themeBlock, hue, hueGap, noticeRows, LOOK_RULES } from './theme-core.js';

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

// The least hue, in degrees, two accents may have between them, in light and in dark, whatever their radii are.
export const MIN_HUE_GAP = 30;

// The gap of every pair of accents: the smaller of the light and the dark gap, lowest first.
export function hueTable(themes) {
  const entries = Object.entries(themes);
  return entries.flatMap(([a, x], i) => entries.slice(i + 1).map(([b, y]) => ({
    a, b, gap: Math.min(...[0, 1].map((mode) => hueGap(hue(x.color.accent[mode]), hue(y.color.accent[mode])))),
  }))).sort((p, q) => p.gap - q.gap);
}

export const distinctionFailures = (themes) => hueTable(themes).filter((r) => r.gap < MIN_HUE_GAP)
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
    .filter((mode) => hueGap(hue(theme.color.accent[mode]), hue(theme.color.alert[mode])) < 40)
    .map((mode) => `${slug} ${mode ? 'dark' : 'light'}: accent and alert are ${Math.round(hueGap(hue(theme.color.accent[mode]), hue(theme.color.alert[mode])))} degrees apart`));
}

// Contrast of the secondary text on each surface, for the report.
export function secondaryTable(themes) {
  return Object.entries(themes).flatMap(([slug, theme]) => ['light', 'dark'].map((mode, index) => ({
    slug, mode, ratios: ['ground', 'plane', 'raised'].map((surface) => ratio(theme.color['ink-soft'][index], theme.color[surface][index])),
  })));
}

// The flat look is written by hand: it restores component properties, not only color roles.
const classic = () => readFileSync(new URL('../packages/ristrel/css/classic.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n').trimEnd();

export function themeCss(themes) {
  const blocks = Object.entries(themes).map(([slug, theme]) => themeBlock(slug, theme));
  return `/* Optional themes. Generated from tokens/themes.json by scripts/build.js: edit the JSON, not this file. A separate file. The core stylesheet does not contain it. */
@layer rl.tokens {
${blocks.join('\n')}
${LOOK_RULES}
${classic()}
}
`;
}
