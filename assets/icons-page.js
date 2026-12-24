// The Icons page: search and category chips filter the grid; selecting an icon fills the panel, where size and stroke
// change the preview and the markup that is copied. Without this script the page is the full list of links.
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
function filter() {
  const words = one('icon-query').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const cell of cells) {
    const inGroup = !category || cell.closest('.icon-group').dataset.category === category;
    const hit = inGroup && words.every((w) => cell.dataset.q.includes(w));
    cell.hidden = !hit;
    if (hit) shown += 1;
  }
  for (const group of groups) group.hidden = !group.querySelector('.icon-cell:not([hidden])');
  one('icon-count').textContent = `${shown} of ${cells.length} icons`;
  one('icon-empty').hidden = shown > 0;
  if (active?.closest('.icon-cell').hidden) rove(links.find((a) => !a.closest('.icon-cell').hidden));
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
one('icon-reset').addEventListener('click', () => { one('icon-query').value = ''; setCategory(''); one('icon-query').focus(); });
rove(links[0]);
filter();
// The slash key moves to the search, unless the person is already typing somewhere.
addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  one('icon-query').focus();
});

// The path data is not in the page; it is fetched once, when an icon is first opened.
let data;
const load = async () => { data ??= (await (await fetch(`${base}assets/icons.json`)).json()).icons; return data; };
const size = () => Number(one('icon-size').value);
const stroke = () => Number(one('icon-stroke').value);
// The markup carries only what differs from the defaults of icons.css (24 px, stroke 2).
const markupOf = (name) => {
  const style = [size() === 24 ? '' : `--rl-icon-size: ${size()}px`, stroke() === 2 ? '' : `--rl-icon-stroke: ${stroke()}`].filter(Boolean).join('; ');
  return `<svg class="rl-icon" aria-hidden="true" focusable="false"${style ? ` style="${style}"` : ''}><use href="icons.svg#${name}"/></svg>`;
};
const svgOf = (icon) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size()}" height="${size()}" fill="none" stroke="currentColor" stroke-width="${stroke()}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" aria-hidden="true" focusable="false"><path d="${icon.path}"/></svg>`;
let current;
let opener;

function measure() {
  holder.style.setProperty('--rl-icon-stroke', stroke());
  one('icon-big').style.setProperty('--rl-icon-size', `${size()}px`);
  one('icon-big').style.setProperty('--rl-icon-stroke', stroke());
  one('icon-size-out').textContent = `${size()} px`;
  one('icon-stroke-out').textContent = stroke();
  if (current) one('icon-markup').textContent = markupOf(current.name);
}
for (const id of ['icon-size', 'icon-stroke']) one(id).addEventListener('input', measure);

async function show(name, from) {
  const icons = await load();
  const icon = icons.find((i) => i.name === name);
  if (!icon) return;
  current = icon;
  opener = from;
  for (const link of holder.querySelectorAll('.icon-cell a[aria-current]')) link.removeAttribute('aria-current');
  from?.setAttribute('aria-current', 'true');
  one('icon-name').textContent = icon.name;
  one('icon-big').querySelector('use').setAttribute('href', `${base}assets/icons.svg#${icon.name}`);
  const label = chips.find((c) => c.dataset.category === icon.category)?.firstChild.textContent.trim();
  one('icon-meta').textContent = `${label}. Added in ${icon.since}.${icon.aliases.length ? ` Also found as ${icon.aliases.join(', ')}.` : ''}`;
  panel.hidden = false;
  document.body.classList.add('icon-open');
  measure();
}
function close() {
  panel.hidden = true;
  document.body.classList.remove('icon-open');
  for (const link of holder.querySelectorAll('.icon-cell a[aria-current]')) link.removeAttribute('aria-current');
  if (location.hash.slice(1) === current?.name) history.replaceState(null, '', location.pathname + location.search);
  current = undefined;
  opener?.focus();
}
one('icon-close').addEventListener('click', close);
panel.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });

async function copyText(text, label, act) {
  let result = `${label} copied`;
  try { await navigator.clipboard.writeText(text); } catch { result = 'Copy failed'; }
  said.textContent = result;
  const button = panel.querySelector(`[data-act="${act}"]`);
  const before = button.textContent;
  button.textContent = result;
  setTimeout(() => { button.textContent = before; }, 1800);
}
panel.addEventListener('click', (event) => {
  const act = event.target.closest('[data-act]')?.dataset.act;
  if (!act || !current) return;
  if (act === 'name') copyText(current.name, 'Name', act);
  if (act === 'svg') copyText(svgOf(current), 'SVG', act);
  if (act === 'markup') copyText(markupOf(current.name), 'HTML', act);
  if (act === 'download') {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([`${svgOf(current)}\n`], { type: 'image/svg+xml' })), download: `${current.name}.svg` });
    link.click();
    URL.revokeObjectURL(link.href);
    said.textContent = 'Download started';
  }
});
holder.addEventListener('click', (event) => {
  const link = event.target.closest('.icon-cell a');
  if (!link) return;
  event.preventDefault();
  history.replaceState(null, '', link.hash);
  show(link.hash.slice(1), link);
});
// A deep link selects the icon; a hash that names no icon is left to the browser.
const fromHash = () => {
  const name = decodeURIComponent(location.hash.slice(1));
  const cell = cells.find((c) => c.id === name);
  if (cell) { cell.scrollIntoView({ block: 'center' }); show(name, cell.querySelector('a')); }
};
addEventListener('hashchange', fromHash);
fromHash();
// Wide, the panel is always there: it starts on the first icon. Narrow, it is a sheet and opens only when asked.
if (!current && matchMedia('(min-width: 64rem)').matches) show(cells[0].id, cells[0].querySelector('a'));
