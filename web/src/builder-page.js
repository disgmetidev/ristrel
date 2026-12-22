// Theme builder: the form, the preview, the contrast table and the export. The color work is in theme-core.js, which the build also runs.
import { derive, rows, failures, themeSheet, ROLES, normal } from './theme-core.js';

const $ = (id) => document.getElementById(id);
const FIELDS = ['name', 'radius', 'font', 'scheme'];
const state = { seed: '#0e6b78', name: 'Mine', radius: 'medium', font: 'system', scheme: 'both', tint: true, ov: {} };
const slug = () => state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mine';
const said = (text) => { $('said').textContent = text; };

function make() {
  const result = derive(state.seed, state);
  if (result.error) return result;
  const derived = structuredClone(result.theme.color);
  for (const [key, value] of Object.entries(state.ov)) { const [role, mode] = key.split('.'); result.theme.color[role][mode] = value; }
  return { ...result, derived };
}

function show() {
  const result = make();
  $('builder-error').hidden = !result.error;
  $('builder-error').textContent = result.error ?? '';
  if (result.error) { for (const id of ['copy-css', 'copy-json']) $(id).setAttribute('aria-disabled', 'true'); $('export-msg').textContent = 'Export is off until the seed color is valid.'; return; }
  const { theme, notes, derived } = result;
  $('builder-style').textContent = themeSheet({ preview: theme });
  $('builder-notes').innerHTML = notes.map((n) => `<li>${n}</li>`).join('');
  const all = rows(theme);
  $('builder-rows').innerHTML = all.map((r) => `<tr><td>${r.label}</td><td>${r.mode}</td><td>${r.value.toFixed(2)}:1</td><td>${r.ok ? 'Pass' : `Fails, needs ${r.min}:1`}</td></tr>`).join('');
  for (const input of document.querySelectorAll('[data-role]')) input.placeholder = derived[input.dataset.role][input.dataset.mode];
  const bad = failures(theme)[0];
  for (const id of ['copy-css', 'copy-json']) $(id).setAttribute('aria-disabled', String(!!bad));
  $('export-msg').textContent = bad ? `Export is off: ${bad.label} is ${bad.value.toFixed(2)}:1 in ${bad.mode}, and it needs ${bad.min}:1.` : '';
  $('out-css').textContent = themeSheet({ [slug()]: theme }, { header: `/* ${state.name}: made with the Ristrel Theme builder. */` });
  $('out-json').textContent = JSON.stringify({ [slug()]: theme }, null, 2);
  const ov = Object.entries(state.ov).map(([k, v]) => `${k}:${v.slice(1)}`).join(',');
  const { seed, name, radius, font, scheme, tint } = state;
  history.replaceState(null, '', `#${new URLSearchParams({ seed: seed.slice(1), name, radius, font, scheme, tint: +tint, ...(ov && { ov }) })}`);
}

function load() {
  const q = new URLSearchParams(location.hash.slice(1));
  const seed = normal(`#${q.get('seed') ?? ''}`);
  if (seed) state.seed = seed;
  for (const f of FIELDS) if (q.get(f)) state[f] = q.get(f);
  if (q.has('tint')) state.tint = q.get('tint') === '1';
  for (const pair of (q.get('ov') ?? '').split(',')) { const [key, hex] = pair.split(':'); const c = normal(hex ?? ''); if (c && ROLES.includes(key?.split('.')[0])) state.ov[key] = c; }
  $('seed').value = state.seed; $('seed-hex').value = state.seed; $('b-tint').checked = state.tint;
  for (const f of FIELDS) $(f === 'name' ? 'b-name' : `b-${f}`).value = state[f];
  for (const input of document.querySelectorAll('[data-role]')) input.value = state.ov[`${input.dataset.role}.${input.dataset.mode}`] ?? '';
}

$('seed').addEventListener('input', (e) => { state.seed = e.target.value; $('seed-hex').value = state.seed; show(); });
$('seed-hex').addEventListener('input', (e) => {
  const color = normal(e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`);
  if (color) { state.seed = color; $('seed').value = color; } else state.seed = e.target.value;
  show();
});
for (const f of FIELDS) $(f === 'name' ? 'b-name' : `b-${f}`).addEventListener('input', (e) => { state[f] = e.target.value; show(); });
$('b-tint').addEventListener('input', (e) => { state.tint = e.target.checked; show(); });
for (const input of document.querySelectorAll('[data-role]')) {
  input.addEventListener('input', () => {
    const key = `${input.dataset.role}.${input.dataset.mode}`;
    const color = normal(input.value.startsWith('#') ? input.value : `#${input.value}`);
    if (color) state.ov[key] = color; else delete state.ov[key];
    show();
  });
}
for (const id of ['copy-css', 'copy-json']) {
  $(id).addEventListener('click', () => { if ($(id).getAttribute('aria-disabled') === 'true') said($('export-msg').textContent); });
}
$('b-link').addEventListener('click', async () => {
  let text = 'Link copied';
  try { await navigator.clipboard.writeText(location.href); } catch { text = 'Copy failed'; }
  $('b-link').textContent = text; said(text);
  setTimeout(() => { $('b-link').textContent = 'Copy link to this theme'; }, 2000);
});
addEventListener('hashchange', () => { load(); show(); });
load();
show();
