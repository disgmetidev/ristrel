// The page of the icon gallery, as text. It does not need VS Code.
const { previewSvg, FORMS } = require('./icons');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The page. `nonce` is the one value the content security policy allows scripts and styles to carry.
function galleryHtml(index, nonce) {
  const groups = [...index.categories].map(([id, label]) => {
    const own = index.icons.filter((icon) => icon.category === id);
    return `<section data-category="${id}"><h2>${escape(label)}</h2><ul>${own.map((icon) => `<li><button type="button" data-name="${icon.name}" data-q="${escape([icon.name, ...icon.aliases, ...icon.tags].join(' '))}" title="${escape([icon.name, ...icon.aliases].join(', '))}" data-aliases="${escape(icon.aliases.join(', '))}">${previewSvg(icon, 24).replaceAll('#7f8790', 'currentColor').replace(' xmlns="http://www.w3.org/2000/svg"', '')}<span>${icon.name}</span></button></li>`).join('')}</ul></section>`;
  });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ristrel icons</title>
<style nonce="${nonce}">
body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 0 1rem 2rem; }
.bar { position: sticky; top: 0; padding: .75rem 0; background: var(--vscode-editor-background); display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }
select { padding: .35rem .5rem; color: var(--vscode-dropdown-foreground); background: var(--vscode-dropdown-background); border: 1px solid var(--vscode-dropdown-border, var(--vscode-contrastBorder, transparent)); }
input { flex: 1 1 14rem; padding: .35rem .5rem; color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, transparent); }
button.act { padding: .35rem .75rem; color: var(--vscode-button-foreground); background: var(--vscode-button-background); border: 1px solid var(--vscode-button-border, var(--vscode-contrastBorder, transparent)); cursor: pointer; }
button.act:disabled { opacity: .5; cursor: default; }
h2 { font-size: 1rem; margin: 1.5rem 0 .5rem; }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: 2px; list-style: none; margin: 0; padding: 0; }
li button { width: 100%; display: flex; flex-direction: column; align-items: center; gap: .35rem; padding: .6rem .25rem; color: inherit; background: transparent; border: 1px solid var(--vscode-panel-border, var(--vscode-contrastBorder, #7f8790)); cursor: pointer; font-family: var(--vscode-editor-font-family); font-size: .75rem; overflow-wrap: anywhere; }
li button:hover { background: var(--vscode-list-hoverBackground); }
li button[aria-pressed="true"] { outline: 2px solid var(--vscode-focusBorder); }
button:focus-visible, input:focus-visible, select:focus-visible { outline: 1px solid var(--vscode-focusBorder); outline-offset: 1px; }
[hidden] { display: none; }
</style></head>
<body>
<div class="bar">
<input id="q" type="search" placeholder="Search icons" aria-label="Search icons" autocomplete="off">
<span id="chosen" role="status">Choose an icon</span>
<button class="act" data-do="name" disabled>Copy name</button>
<label>Form <select id="form">${FORMS.map((f) => `<option value="${f.mode}">${f.label}</option>`).join('')}</select></label>
<button class="act" data-do="copy" disabled>Copy</button>
<button class="act" data-do="insert" disabled>Insert</button>
</div>
<p id="none" hidden>No icon matches.</p>
${groups.join('\n')}
<script nonce="${nonce}">
const api = acquireVsCodeApi();
const cells = [...document.querySelectorAll('li button')];
const actions = [...document.querySelectorAll('.act')];
let chosen = '';
document.getElementById('q').addEventListener('input', (e) => {
  const words = e.target.value.toLowerCase().split(/\\s+/).filter(Boolean);
  for (const c of cells) c.parentElement.hidden = !words.every((w) => c.dataset.q.includes(w));
  for (const s of document.querySelectorAll('section')) s.hidden = !s.querySelector('li:not([hidden])');
  document.getElementById('none').hidden = cells.some((c) => !c.parentElement.hidden);
});
for (const c of cells) c.addEventListener('click', () => {
  chosen = c.dataset.name;
  for (const o of cells) o.setAttribute('aria-pressed', String(o === c));
  document.getElementById('chosen').textContent = chosen + (c.dataset.aliases ? ' (' + c.dataset.aliases + ')' : '');
  for (const a of actions) a.disabled = false;
});
for (const a of actions) a.addEventListener('click', () => api.postMessage({ what: a.dataset.do, name: chosen, form: document.getElementById('form').value }));
</script>
</body></html>`;
}

module.exports = { galleryHtml };
