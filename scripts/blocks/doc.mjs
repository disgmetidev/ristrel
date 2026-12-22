import { readFileSync, writeFileSync } from 'node:fs';
// Writes docs/site/blocks.md from the recipes of docs/examples/blocks.html. Run after page.mjs.
const root = new URL('../../', import.meta.url);
const example = readFileSync(new URL('docs/examples/blocks.html', root), 'utf8');
const regions = Object.fromEntries([...example.matchAll(/<!-- recipe: ([\w-]+) -->\n([\s\S]*?)\n<!-- \/recipe -->/g)].map(([, n, h]) => [n, h]));
const R = [
  ['header', 'Header', 'Needs the main stylesheet only. A `header` with a `nav` in an `rl-row`: the brand, up to four links and one solid button. The row wraps on a narrow screen, so keep the labels short. Use the drawer version below when there are more links than fit.'],
  ['hero', 'Hero', 'Needs `overlay.css`. `rl-media` with `data-rl-scrim="bottom"` holds the picture and an `rl-overlay` layer with the heading, a lead and two buttons. The gradient keeps the top of the picture clear and makes the text at the bottom readable whatever the picture is; `dark` covers the whole picture. The text starts where the text of the page starts. The heading is an `h1` with the `rl-display` look. A picture that carries no meaning takes `alt=""`.'],
  ['search', 'Search widget', 'Needs `primitives.css` and `surfaces.css`. A `form` with `role="search"` in an `rl-surface`, here on a band with `data-rl-fill="plane"`. `data-rl-align="end"` on the `rl-row` lines the button up with the bottom of the fields, so no empty label is needed to push it down.'],
  ['stats', 'Statistics', 'Needs `primitives.css`. A `dl` in an `rl-grid` with `data-rl-columns="3"`: each term is the label and each value is an `rl-display` description. In the example the band has `data-rl-theme="dark"`, which is how a band gets a dark ground. Three columns fit in the page column. Four need the page to be wider than 68.5rem, as [Columns](columns.html) explains.'],
  ['product', 'Product card', 'Needs `labels.css`, `surfaces.css` and `primitives.css`. Each card is the `li` of an `rl-grid`, so the grid makes them one height. An `rl-badge` for the stock state, an `rl-rating` with `role="img"` and a label that says the value in words, a price in an `rl-lead` paragraph inside a `data` element, and a button. `data-rl-anchor="end"` on the paragraph of the button puts it at the bottom of the card, so the buttons line up whatever the length of the title. The title is a plain link, not an `rl-stretched` one: a stretched link covers the whole card, button included.'],
  ['split', 'Split section', 'Needs `primitives.css`. An `rl-grid` with `data-rl-columns="2"`: a picture in an `rl-ratio` and a stack of text. The columns stack when the page is narrow. The section sits on a band with `data-rl-fill="plane"`. Put the picture second in the source to have it on the other side.'],
  ['card', 'Card', 'Needs `surfaces.css`. Each card is an `li` that is an `rl-surface` with `rl-stretch`, holding an `rl-ratio` picture, a heading with an `rl-stretched` link and a sentence. The link covers the whole card, so the card is one target. Use it only when the card holds no other link or button.'],
  ['pricing', 'Pricing', 'Needs `surfaces.css`, `labels.css` and `primitives.css`. Three `rl-surface` plans in an `rl-grid`. A price that has to fit a narrow column is the number in an `rl-display` span with the unit in a `small` next to it, so the large type never carries a word that could wrap; a test checks that no price breaks over two lines from 320 to 1280 px. Each plan has `data-rl-anchor="end"` on the action so that the three buttons share a line. The recommended plan has `data-rl-elevation="2"` and an `rl-badge`, so it is marked by more than a shadow. For a comparison of many features use [Table](../components/table.md) instead.'],
  ['testimonials', 'Testimonials', 'Needs `primitives.css` and `surfaces.css`. A `figure` in each `rl-surface`: a `blockquote` with the `rl-quote` class and a `figcaption` that names who said it. A quote without a name is not a testimonial.'],
  ['testimonials-avatar', 'Testimonials with quote marks and a picture', 'Needs `primitives.css`. The same `figure` without the surface, in two columns. The quote marks are typed characters in the text, and the `figcaption` is an `rl-row` with an `rl-avatar` and the name. The avatar is a round box of 3rem; `data-rl-size="small"` and `"large"` change it, and `--rl-avatar-size` sets any other. Here it holds initials and is hidden from assistive technology, because the name is written next to it. The same class on an `img` gives a round photograph.'],
  ['editorial-list', 'Editorial list', 'Needs `layout.css` only, which the main stylesheet has. No card: a stack of `article` elements, each an `rl-grid` of two columns (heading, text), with an `hr` between them as the rule. The rows stack on a narrow screen.'],
  ['gallery', 'Full-bleed gallery', 'Needs `primitives.css`. An `rl-grid` placed in `main`, outside any band, so it spans the window. `--rl-grid-column-gap` and `--rl-grid-row-gap` at 0px make the pictures meet (a length, not a bare 0, because the column formula multiplies it), and `--rl-grid-column-min` of 9rem keeps two columns on a phone. Each picture is an `rl-ratio`.'],
  ['header-drawer', 'Header with a drawer menu', 'Needs the behavior module on engines without `command` and `commandfor`. A button opens an `rl-dialog` with `data-rl-side="end"` that holds the navigation. The dialog closes with Escape or its button, and the focus returns to the Menu button. [Dialog](../components/dialog.md) describes the element.'],
  ['footer', 'Footer', 'Needs `primitives.css`. A `footer` that is an `rl-band` with `data-rl-theme="dark"`, with three equal columns in an `rl-grid`. Each column is an `rl-stack` that starts with a heading, so the columns begin on one line: the text column and the two `nav` lists, each named by its own heading with `aria-labelledby`.'],
];
const body = R.map(([key, title, text]) => `## ${title}\n\n${text}\n\n\`\`\`html\n${regions[key]}\n\`\`\`\n`).join('\n');
const page = `# Blocks

Recipes for the parts that most pages repeat. They are markup, not components: they use only what the stylesheets already ship, and they add no CSS. Each one appears here exactly as it appears in [blocks.html](../examples/blocks.html), which puts them together on one page of a fictional timber yard. A test fails when this page and that example differ, or when a recipe uses a class the stylesheets do not have.

Load the main stylesheet and, as each recipe says, the optional files [primitives](../components/primitives.md), [labels](../components/labels.md), [surfaces](../components/surfaces.md) and [overlay](../components/overlay.md). A look from [Themes](../components/themes.md) on any ancestor recolors all of them.

${body}
## Gaps

These are the things the recipes could not do with what exists. Each one is a candidate for the library only if three templates need it.

- Header: there is no way to push the action to the end of the row, so the brand, the links and the button sit together at the start.
- \`rl-grid\` has no vertical centering, so the text of a split section starts at the top of the picture.
- There is no menu that switches between the row of links and the drawer by width. The recipe chooses one.
- A band can take the plane color or the dark theme. There is no band in the accent color.
- The pictures are made by code. They do not replace photographs: a real page needs real pictures with real descriptions.
`;
writeFileSync(new URL('docs/site/blocks.md', root), page);
