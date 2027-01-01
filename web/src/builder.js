// The Theme builder page. The markup of the tool and the themes of the build, as plain CSS that needs no script.
import { escape } from '../lib/markdown.js';
import { codeBlock, icon } from './blocks.js';
import { front } from './front.js';
import { loadThemes, themeBlock } from '../../scripts/themes.js';
import { RADII, FONTS, ROLES } from '../../scripts/theme-core.js';
import { BASE } from '../config.js';

const option = (value, label, selected) => `<option value="${value}"${selected ? ' selected' : ''}>${label}</option>`;
const preview = (mode) => `<section class="builder-preview rl-surface rl-stack" data-rl-look="preview" data-rl-theme="${mode}" aria-label="${mode} preview" inert>
<div class="rl-media" data-rl-scrim="dark"><img src="${BASE}assets/builder-hero.svg" alt="" width="800" height="280"><div class="rl-overlay rl-stack"><h3>Cut to length</h3><p>Oak and pine, planed the same day.</p><p><span class="rl-button" data-rl-emphasis="solid">Order a quote</span></p></div></div>
<div class="rl-stack builder-sample">
<h3>Delivery details</h3>
<p>Orders placed before noon leave the same day. <a href="${BASE}">Read the terms</a>.</p>
<div class="rl-field"><label class="rl-label" for="s-${mode}">Postcode</label><input class="rl-input" id="s-${mode}" value="4000" tabindex="-1"><p class="rl-help">Five digits.</p></div>
<p class="rl-notice" data-rl-tone="alert">That postcode is not on our routes.</p>
<div class="rl-row"><span class="rl-button" data-rl-emphasis="solid">Save</span><span class="rl-button">Back</span><span class="rl-button" data-rl-emphasis="quiet">Skip</span></div>
</div>
</section>`;

const role = (r) => `<tr><th scope="row">${r}</th>${[0, 1].map((i) => `<td><label><span class="rl-visually-hidden">${r}, ${i ? 'dark' : 'light'}</span><input class="rl-input" data-role="${r}" data-mode="${i}" spellcheck="false" autocomplete="off" maxlength="7"></label></td>`).join('')}</tr>`;

export function builderPage({ version }) {
  const themes = loadThemes();
  // One declaration in each line: the block of the build is written in a single one.
  const css = (slug, t) => themeBlock(slug, t).trim().replace(' { ', ' {\n  ').replace(/; (?=--|color-scheme)/g, ';\n  ').replace(/; \}$/, ';\n}');
  const stat = Object.entries(themes).map(([slug, t]) => `<section class="builder-theme rl-stack rl-gap-3"><div class="rl-surface rl-stack rl-gap-3" data-rl-level="2" data-rl-look="${slug}"><h3>${escape(t.title)}</h3><p>Orders placed before noon leave the same day.</p><div class="rl-row rl-gap-2" inert><span class="rl-button" data-rl-emphasis="solid" data-rl-size="small">Save</span><span class="rl-button" data-rl-size="small">Back</span><span class="rl-badge">New</span></div></div>
<details class="rl-accordion"><summary>CSS of ${escape(t.title)}</summary>${codeBlock(css(slug, t), `theme ${t.title}`, 'css wrap')}</details></section>`).join('');
  return `${front('tools', {
    title: 'Theme builder',
    lead: `Pick one color. The builder derives the eight color roles in light and in dark, checks every pair at 4.5:1, and writes the CSS and the JSON of the theme, in the format of the optional themes file. Library version ${escape(version)}.`,
    aside: `<div class="rl-grid rl-gap-2" data-rl-cols="4" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<div class="rl-mask" data-rl-mask="${['circle', 'arch', 'pill', 'blob'][n - 1]}" data-rl-tint="${n}"></div>`).join('')}</div>`,
  })}
<div class="rl-band">
<p class="builder-nojs rl-notice">The builder needs JavaScript. Without it, the themes of this build are below as plain CSS.</p>
<div class="builder-live rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="start">
<div class="rl-stack" data-rl-span="12 md:5 lg:4">
<form class="builder-controls rl-surface rl-stack" data-rl-level="2" id="builder-form" aria-label="Theme settings" onsubmit="return false">
<div class="rl-field"><label class="rl-label" for="seed-hex">Seed color</label><div class="rl-row seed"><input type="color" id="seed" aria-label="Seed color picker"><input class="rl-input" id="seed-hex" inputmode="text" spellcheck="false" autocomplete="off" maxlength="7"></div></div>
<div class="rl-field"><label class="rl-label" for="b-name">Name</label><input class="rl-input" id="b-name" maxlength="24" value="Mine"></div>
<div class="rl-field"><label class="rl-label" for="b-radius">Corners</label><select class="rl-input" id="b-radius">${Object.keys(RADII).map((k) => option(k, k, k === 'medium')).join('')}</select></div>
<div class="rl-field"><label class="rl-label" for="b-font">Type</label><select class="rl-input" id="b-font">${Object.keys(FONTS).map((k) => option(k, k, k === 'system')).join('')}</select></div>
<div class="rl-field"><label class="rl-label" for="b-scheme">Modes</label><select class="rl-input" id="b-scheme">${['both', 'light', 'dark'].map((k) => option(k, k, k === 'both')).join('')}</select></div>
<label class="rl-choice"><input type="checkbox" id="b-tint" checked> Tint the neutrals with the seed hue</label>
<details class="builder-roles"><summary>Adjust a role</summary><p class="rl-help">Type a color to replace what the builder derived. Empty keeps the derived one.</p>
<table class="rl-table"><caption class="rl-visually-hidden">Color roles, light and dark</caption><thead><tr><th scope="col">Role</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>${ROLES.map(role).join('')}</tbody></table></details>
<p class="rl-row"><button type="button" class="rl-button" id="b-link">Copy link to this theme</button></p>
</form>
<p id="builder-error" class="rl-notice" data-rl-tone="alert" aria-live="assertive" hidden></p>
<ul id="builder-notes" class="builder-notes" aria-live="polite"></ul>
</div>
<div class="builder-out rl-stack" data-rl-span="12 md:7 lg:8">
<div class="builder-previews rl-grid" data-rl-columns="2">${preview('light')}${preview('dark')}</div>
<style id="builder-style"></style>
<h2 id="contrast">Contrast of every pair</h2>
<div role="region" tabindex="0" aria-label="Contrast of every pair"><table class="rl-table builder-contrast"><caption class="rl-visually-hidden">Contrast of the color pairs</caption><thead><tr><th scope="col">Pair</th><th scope="col">Mode</th><th scope="col">Ratio</th><th scope="col">Result</th></tr></thead><tbody id="builder-rows"></tbody></table></div>
<p class="rl-muted rl-text-sm">Text pairs are held to 4.5:1. The borders of controls and the focus ring are drawn with the soft text color and the accent, so they reach 3:1 when these pairs do. The divider line is not held to a ratio.</p>
<h2 id="export">Export</h2>
<p id="export-msg" aria-live="polite" class="rl-muted rl-text-sm"></p>
<div class="rl-code" data-language="css" data-wrap><div class="rl-code-head"><span>CSS</span><button type="button" ${'class="rl-button" data-rl-emphasis="quiet" data-rl-size="small"'} data-copy aria-label="Copy CSS of the theme" id="copy-css">${icon('copy', 16)}<span>Copy</span></button></div><pre tabindex="0" role="region" aria-label="CSS of the theme"><code id="out-css"></code></pre></div>
<p>Put the rules in your own stylesheet, after the library, and set <code>data-rl-look</code> on <code>html</code> or on any element. Light and dark are both inside <code>light-dark()</code>.</p>
<div class="rl-code" data-language="json"><div class="rl-code-head"><span>JSON</span><button type="button" class="rl-button" data-rl-emphasis="quiet" data-rl-size="small" data-copy aria-label="Copy JSON of the theme" id="copy-json">${icon('copy', 16)}<span>Copy</span></button></div><pre tabindex="0" role="region" aria-label="JSON of the theme"><code id="out-json"></code></pre></div>
</div>
</div>
</div>
<section class="rl-band" data-rl-fill="plane" aria-labelledby="eight">
<h2 id="eight">The themes of this build</h2>
<p>${Object.keys(themes).length} themes ship in <code>themes.css</code>. Each one is set with <code>data-rl-look</code>, and its CSS is what the builder would write for it.</p>
<div class="builder-themes rl-grid" data-rl-cols="1 sm:2 lg:3" data-rl-align="start">${stat}</div>
</section>`;
}
