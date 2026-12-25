// Fills the figures of the README from the files of the build, so none is typed.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8').replaceAll('\r\n', '\n');
const gz = (path) => gzipSync(readFileSync(at(path)), { level: 9 }).length;
const number = (n) => n.toLocaleString('en-US');

export function fill(text) {
  const { version, icons, categories } = JSON.parse(read('dist/icons.json'));
  const solids = icons.filter((i) => i.solid).map((i) => i.name);
  const kb = (gz('dist/sprite.svg') / 1000).toFixed(1);
  const cdn = `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel-icons@${version}`;
  const badge = (alt, src, href) => `<a href="${href}"><img src="${src}" alt="${alt}"></a>`;
  const blocks = {
    lead: `<p align="center">${icons.length} outline icons in ${categories.length} categories, ${solids.length} of them with a solid variant, as a sprite, SVG files and an ES module.</p>

<p align="center">
${badge('Version on npm', 'https://img.shields.io/npm/v/@disgmetidev/ristrel-icons?color=00616B', 'https://www.npmjs.com/package/@disgmetidev/ristrel-icons')}
${badge(`Sprite with every icon: ${kb} kB gzip`, `https://img.shields.io/badge/whole%20sprite-${kb}%20kB%20gzip-00616B`, 'https://github.com/disgmetidev/ristrel/tree/main/packages/ristrel-icons#size-of-the-files')}
${badge('MIT license', 'https://img.shields.io/badge/license-MIT-00616B', 'https://github.com/disgmetidev/ristrel/blob/main/LICENSE')}
</p>`,
    cdn: `\`\`\`html
<link rel="stylesheet" href="${cdn}/css/icons.css">
<button id="cart" type="button" aria-label="Cart"></button>
<script type="module">
  import cartIcon from '${cdn}/dist/icons/cart.js';
  import { svg } from '${cdn}/dist/render.js';
  document.getElementById('cart').innerHTML = svg(cartIcon, { size: 24 });
</script>
\`\`\``,
    categories: `| Category | Icons | Some of them |\n|---|---:|---|\n${categories.map((c) => { const own = icons.filter((i) => i.category === c.id); return `| ${c.label} | ${own.length} | ${own.slice(0, 5).map((i) => `\`${i.name}\``).join(', ')} |`; }).join('\n')}`,
    solids: `${solids.length} icons: ${solids.map((s) => `\`${s}\``).join(', ')}. In the sprite the name ends in \`-solid\`; in the module the export ends in \`SolidIcon\`.`,
    sizes: `| File | gzip |\n|---|---:|\n${[['The sprite with every icon', 'dist/sprite.svg'], ['`css/icons.css`', 'css/icons.css'], ['One icon, `dist/icons/cart.js`', 'dist/icons/cart.js'], ['`svg()`, `dist/render.js`, not minified', 'dist/render.js'], ['`dist/index.js` whole, before a bundler removes what is not used', 'dist/index.js']].map(([name, file]) => `| ${name} | ${number(gz(file))} B |`).join('\n')}`,
  };
  for (const [name, body] of Object.entries(blocks)) {
    const [start, end] = [`<!-- ${name}:start -->`, `<!-- ${name}:end -->`];
    text = `${text.slice(0, text.indexOf(start) + start.length)}\n${body}\n${text.slice(text.indexOf(end))}`;
  }
  return text;
}

export function writeReadme() {
  const old = read('README.md'), next = fill(old);
  if (next !== old) writeFileSync(at('README.md'), next);
}
