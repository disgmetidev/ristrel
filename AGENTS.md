# Building with Ristrel

For an AI agent that writes HTML with @disgmetidev/ristrel 0.5.0. The full vocabulary is in `packages/ristrel/llms-full.txt` (or https://disgmetidev.github.io/ristrel/llms-full.txt). Read it before you write markup.

## Rules

1. Link only the files in the table of files. A name that is not in the table is answered with 404, the browser ignores the link and the styles of that file are missing without any error on the page.
2. Load `ristrel-all.min.css` for a page. It holds the core and every optional file, in layer order, in one request.
3. Do not write CSS for what a class here already does. Look for the class in the list before you write a rule.
4. Set the look of the page with `data-rl-look` on `html`. Do not write colors, and do not set `color` or `background` on a Ristrel element.
5. Use `rl-page` for the content of a page, and `rl-band` for each full-width section. Never put `rl-page` inside `rl-band`, and never put `rl-band` inside `rl-page`.
6. Do not reset margins or box sizing globally. The stylesheet does it in its own layer.
7. Do not hide the navigation on a narrow window unless a menu button opens a side panel with the same links. `rl-header` does it with no CSS of yours.
8. Do not invent the address of a picture. Use an address the user gave you, a file that is in the project, or `rl-placeholder`. Every picture has an `alt`, or `role="img"` with an `aria-label` on a placeholder.
9. A child of `rl-stack` fills the line. Add `data-rl-justify="start"`, `center` or `end` to give it its own width on that side.
10. If you need custom CSS, put it in `@layer user` after the Ristrel files and keep it to a few lines. Say what it is for.

## What to use for what

| Need | Use |
| --- | --- |
| A side panel for a cart or a filter | `dialog.rl-dialog` with `data-rl-side="end"`, opened by `command="show-modal"` and `commandfor` |
| A mobile menu | `rl-header` with `rl-menu-button` and a `dialog.rl-dialog` with `data-rl-side="start"` |
| Filters | `rl-pill` buttons with `aria-pressed` inside `rl-toolbar` |
| A label such as New or Sold out | `rl-badge`, with `data-rl-tone="accent"` or `"alert"` |
| A star rating | `rl-rating` with `data-rl-value` and an `aria-label` |
| The main navigation | `nav.rl-nav` with `aria-current="page"` on the current link |
| A field with a button beside it | `rl-group` with an `rl-input` and a button, and `data-rl-justify="center"` to center it. Put it straight in the band or the stack, not in an `rl-form`: a form puts a field with no label in its narrow label column |
| A grid of products | `ul.rl-catalog` of `li.rl-card`, with the price and the button in one `rl-stack` with `data-rl-anchor="end"` |
| Categories with a picture | `ul.rl-tiles` of `a.rl-media.rl-tile` with a title in an `rl-overlay` |
| A picture that does not exist yet | `rl-placeholder`, inside `rl-ratio`, `rl-media`, `rl-card` or `rl-split` |
| A hero with a picture and text over it | `rl-media rl-hero` with `data-rl-scrim="dark"` and an `rl-overlay` |
| A hero in two columns | `rl-split` with the text in an `rl-stack` and the picture in `rl-placeholder` or `img` |
| A picture beside a text block | `rl-split`, with `data-rl-order="reverse"` to put the picture last |
| Three benefits in a row | `ul.rl-features` |
| Columns in the footer | `footer.rl-band` with a `div.rl-footer` of one brand block and up to four link blocks |
| A form | `form.rl-form` of `rl-field`, each with `rl-label`, `rl-input`, `rl-help` and `rl-error` |
| Questions and answers | `details.rl-accordion` items with the same `name` |
| A tag or a category in a list | `rl-pill` or `rl-badge` |

## Files

- `dist/ristrel.css` (7,943 B gzip): The core, not minified. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel.css
- `dist/ristrel.min.css` (5,911 B gzip): The core: tokens, base styles, layout and the components. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel.min.css
- `dist/ristrel-utilities.min.css` (141 B gzip): The static utility classes; the generator writes the rest. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-utilities.min.css
- `dist/ristrel-primitives.min.css` (1,200 B gzip): Display type, band, rule, quote, avatar, ratio, grid options. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-primitives.min.css
- `dist/ristrel-labels.min.css` (1,094 B gzip): Badge, pill, rating. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-labels.min.css
- `dist/ristrel-surfaces.min.css` (528 B gzip): Surface, elevation, glass. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-surfaces.min.css
- `dist/ristrel-overlay.min.css` (989 B gzip): Media, overlay, scroll row. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-overlay.min.css
- `dist/ristrel-patterns.min.css` (2,082 B gzip): Header, menu button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-patterns.min.css
- `dist/ristrel-themes.min.css` (1,755 B gzip): 8 looks set by data-rl-look. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-themes.min.css
- `dist/ristrel-all.min.css` (11,138 B gzip): The core and the optional files above, in layer order, in one file. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/dist/ristrel-all.min.css
- `behavior/index.js` (239 B gzip): The optional behavior module (ES module). https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/behavior/index.js
- `tokens/tokens.json` (791 B gzip): The design tokens as JSON. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.5.0/tokens/tokens.json

## Before you finish

Run `npx @disgmetidev/ristrel check page.html`. Fix every error and every warning, or say why one stays. The command only reads the file.
