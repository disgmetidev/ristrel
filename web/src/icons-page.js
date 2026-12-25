// The Icons page: search, category and variant filter the grid; size and stroke change every icon and the markup that is
// copied; choosing an icon fills the panel. Without this script the page is the full list of links.
const base = document.documentElement.dataset.base;
const one = (id) => document.getElementById(id);
const tools = one('icon-tools');
const holder = one('icon-sections');
const cells = [...holder.querySelectorAll('.icon-cell')];
const groups = [...holder.querySelectorAll('.icon-group')];
const chips = [...tools.querySelectorAll('[data-category]')];
const panel = one('icon-panel');
const said = one('said');
tools.addEventListener('submit', (event) => event.preventDefault());

const select = one('icon-category');
const links = cells.map((c) => c.querySelector('a'));
let category = '';
let variant = 'outline';
function filter() {
  const words = one('icon-query').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const cell of cells) {
    const inGroup = !category || cell.closest('.icon-group').dataset.category === category;
    const hit = inGroup && (variant === 'outline' || 'solid' in cell.dataset) && words.every((w) => cell.dataset.q.includes(w));
    cell.hidden = !hit;
    if (hit) label(cell, words);
    if (hit) shown += 1;
  }
  for (const group of groups) {
    const own = group.querySelectorAll('.icon-cell:not([hidden])').length;
    group.hidden = !own;
    group.querySelector('.rl-chip').textContent = own;
  }
  one('icon-count').textContent = `${shown} of ${cells.length} icons`;
  one('icon-empty').hidden = shown > 0;
  if (active?.closest('.icon-cell').hidden) rove(links.find((a) => !a.closest('.icon-cell').hidden));
}
// The part of the name that matches is marked. When the match is in an alias or a tag, that word is shown under the name.
function marked(text, words) {
  const from = Math.min(...words.map((w) => text.indexOf(w)).filter((n) => n >= 0));
  if (from === Infinity) return [text];
  const word = words.filter((w) => text.startsWith(w, from)).sort((a, b) => b.length - a.length)[0];
  return [text.slice(0, from), Object.assign(document.createElement('mark'), { textContent: word }), ...marked(text.slice(from + word.length), words)];
}
function label(cell, words) {
  const span = cell.querySelector('span');
  span.replaceChildren(...marked(cell.id, words));
  const missing = words.find((w) => !cell.id.includes(w));
  if (!missing) return;
  const small = document.createElement('small');
  small.append(...marked(cell.dataset.q.split(' ').find((q) => q.includes(missing)), [missing]));
  span.append(small);
}
// One tab stop for the whole grid: the arrows move inside it. Without this script every link is a tab stop.
let active;
function rove(link) {
  if (!link) return;
  for (const a of links) a.tabIndex = -1;
  link.tabIndex = 0;
  active = link;
}
const visible = () => links.filter((a) => !a.closest('.icon-cell').hidden);
const centre = (a) => { const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
function neighbour(list, from, key) {
  const i = list.indexOf(from);
  if (key === 'ArrowRight') return list[i + 1];
  if (key === 'ArrowLeft') return list[i - 1];
  if (key === 'Home') return list[0];
  if (key === 'End') return list.at(-1);
  const here = centre(from);
  const down = key === 'ArrowDown';
  const rows = list.filter((a) => (down ? centre(a).y > here.y + 1 : centre(a).y < here.y - 1));
  if (!rows.length) return undefined;
  const nearest = (down ? Math.min : Math.max)(...rows.map((a) => centre(a).y));
  return rows.filter((a) => Math.abs(centre(a).y - nearest) < 2).sort((a, b) => Math.abs(centre(a).x - here.x) - Math.abs(centre(b).x - here.x))[0];
}
holder.addEventListener('keydown', (event) => {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
  const from = event.target.closest('.icon-cell a');
  if (!from) return;
  const target = neighbour(visible(), from, event.key);
  event.preventDefault();
  if (target) { rove(target); target.focus(); }
});
holder.addEventListener('focusin', (event) => { const a = event.target.closest('.icon-cell a'); if (a && a !== active) rove(a); });
one('icon-query').addEventListener('input', filter);
function setCategory(id) {
  category = id;
  select.value = id;
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.category === id));
  filter();
}
for (const chip of chips) chip.addEventListener('click', () => setCategory(chip.dataset.category));
select.addEventListener('change', () => setCategory(select.value));
const spriteOf = (name, form) => `${base}assets/icons.svg#${name}${form === 'solid' ? '-solid' : ''}`;
function setVariant(form) {
  variant = form;
  for (const button of tools.querySelectorAll('[data-variant]')) button.setAttribute('aria-pressed', String(button.dataset.variant === form));
  for (const cell of cells) if ('solid' in cell.dataset) cell.querySelector('use').setAttribute('href', spriteOf(cell.id, form));
  filter();
}
for (const button of tools.querySelectorAll('[data-variant]')) button.addEventListener('click', () => { setVariant(button.dataset.variant); if (current?.solid) draw(button.dataset.variant); });
one('icon-reset').addEventListener('click', () => { one('icon-query').value = ''; setVariant('outline'); setCategory(''); one('icon-query').focus(); });
// The slash key moves to the search, unless the person is already typing somewhere.
addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  one('icon-query').focus();
});

// The path data is not in the page; it is fetched once, when an icon is first opened.
let data;
const load = async () => { data ??= await (await fetch(`${base}assets/icons.json`)).json(); return data; };
const size = () => Number(one('icon-size').value);
const stroke = () => Number(one('icon-stroke').value);
let current;
let opener;
let form = 'outline';
const ATTRIBUTES = 'aria-hidden="true" focusable="false"';
const nameOf = () => `${current.name}${form === 'solid' ? '-solid' : ''}`;
const drawing = () => (form === 'solid' ? `<path fill="currentColor" stroke="none" d="${current.solid}"/>` : `<path d="${current.path}"/>`);
// The markup carries only what differs from the defaults of the class (24 px, a line of 1.5).
const NAMED = { 16: 'sm', 20: 'md', 32: 'xl' };
function settings() {
  const style = [size() === 24 || NAMED[size()] ? '' : `--rl-icon-size: ${size()}px`, stroke() === 1.5 || form === 'solid' ? '' : `--rl-icon-stroke: ${stroke()}`].filter(Boolean).join('; ');
  return `${NAMED[size()] ? ` data-rl-size="${NAMED[size()]}"` : ''}${style ? ` style="${style}"` : ''}`;
}
const COPIES = {
  name: ['Name', nameOf],
  svg: ['SVG', () => `<svg xmlns="http://www.w3.org/2000/svg" width="${size()}" height="${size()}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke()}" stroke-linecap="round" stroke-linejoin="round" ${ATTRIBUTES}>${drawing()}</svg>`],
  sprite: ['Sprite', () => `<svg class="rl-icon"${settings()} ${ATTRIBUTES}><use href="/sprite.svg#${nameOf()}"/></svg>`],
  class: ['Markup', () => `<svg class="rl-icon"${settings()} viewBox="0 0 24 24" ${ATTRIBUTES}>${drawing()}</svg>`],
  module: ['Import', () => {
    const name = form === 'solid' ? current.export.replace(/Icon$/, 'SolidIcon') : current.export;
    return `import { ${name}, svg } from '@disgmetidev/ristrel-icons';\n\nsvg(${name}, { size: ${size()}${stroke() === 1.5 || form === 'solid' ? '' : `, stroke: ${stroke()}`} });`;
  }],
};

function measure() {
  for (const el of [holder, one('icon-preview')]) el.style.setProperty('--rl-icon-stroke', stroke());
  holder.style.setProperty('--rl-icon-size', `${size()}px`);
  one('icon-size-out').textContent = `${size()} px`;
  one('icon-stroke-out').textContent = stroke();
}
for (const id of ['icon-size', 'icon-stroke']) one(id).addEventListener('input', measure);
function draw(next) {
  form = current.solid ? next : 'outline';
  one('icon-variants').hidden = !current.solid;
  for (const button of panel.querySelectorAll('[data-form]')) button.setAttribute('aria-pressed', String(button.dataset.form === form));
  for (const el of one('icon-preview').querySelectorAll('use')) el.setAttribute('href', spriteOf(current.name, form));
  one('icon-name').textContent = nameOf();
}

async function show(name, from, next = variant) {
  const { icons, categories } = await load();
  const icon = icons.find((i) => i.name === name);
  if (!icon) return;
  current = icon;
  opener = from;
  for (const link of holder.querySelectorAll('.icon-cell a[aria-current]')) link.removeAttribute('aria-current');
  from?.setAttribute('aria-current', 'true');
  draw(next);
  const line = (text) => Object.assign(document.createElement('p'), { textContent: text });
  one('icon-meta').replaceChildren(
    line(`${categories.find((c) => c.id === icon.category).label}. Added in ${icon.since}.`),
    ...(icon.aliases.length ? [line(`Aliases: ${icon.aliases.join(', ')}`)] : []),
    line(`Tags: ${icon.tags.join(', ')}`),
  );
  panel.hidden = false;
  document.body.classList.add('icon-open');
  from?.scrollIntoView({ block: 'nearest' });
}
function close() {
  panel.hidden = true;
  document.body.classList.remove('icon-open');
  for (const link of holder.querySelectorAll('.icon-cell a[aria-current]')) link.removeAttribute('aria-current');
  if (current && location.hash.startsWith(`#${current.name}`)) history.replaceState(null, '', location.pathname + location.search);
  current = undefined;
  opener?.focus();
}
one('icon-close').addEventListener('click', close);
panel.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });

async function copyText(text, label, button) {
  let result = `${label} copied`;
  try { await navigator.clipboard.writeText(text); } catch { result = 'Copy failed'; }
  said.textContent = result;
  const words = button.querySelector('[data-text]');
  button.dataset.label ??= words.textContent;
  words.textContent = result === 'Copy failed' ? result : 'Copied';
  setTimeout(() => { words.textContent = button.dataset.label; }, 1800);
}
panel.addEventListener('click', (event) => {
  const next = event.target.closest('[data-form]')?.dataset.form;
  if (next) return draw(next);
  const button = event.target.closest('[data-act]');
  if (!button || !current) return;
  const act = button.dataset.act;
  if (act !== 'download') { copyText(COPIES[act][1](), COPIES[act][0], button); return; }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([`${COPIES.svg[1]()}\n`], { type: 'image/svg+xml' })), download: `${nameOf()}.svg` });
  link.click();
  URL.revokeObjectURL(link.href);
  said.textContent = 'Download started';
});
holder.addEventListener('click', (event) => {
  const link = event.target.closest('.icon-cell a');
  if (!link) return;
  event.preventDefault();
  history.replaceState(null, '', link.hash);
  show(link.hash.slice(1), link);
});
// A deep link selects the icon: its name, the name of its solid variant, an alias or a name of before 0.3.0. A hash that
// names something else on the page is left to the browser.
const fromHash = async () => {
  const asked = decodeURIComponent(location.hash.slice(1));
  if (!asked || (document.getElementById(asked) && !cells.some((c) => c.id === asked))) return;
  const { icons, former } = await load();
  const solid = asked.endsWith('-solid');
  const word = solid ? asked.slice(0, -6) : asked;
  const [name, next] = former[word] ?? [icons.find((i) => i.name === word || i.aliases.includes(word))?.name, solid ? 'solid' : 'outline'];
  const cell = cells.find((c) => c.id === name);
  if (cell) { cell.scrollIntoView({ block: 'center' }); await show(name, cell.querySelector('a'), next); }
};
addEventListener('hashchange', fromHash);
rove(links[0]);
filter();
measure();
await fromHash();
// Wide, the panel is always there: it starts on the first icon. Narrow, it is a sheet and opens only when asked.
if (!current && matchMedia('(min-width: 64rem)').matches) show(cells[0].id, cells[0].querySelector('a'));
