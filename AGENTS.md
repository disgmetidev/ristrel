# Building with Ristrel

For an AI agent that writes HTML with @disgmetidev/ristrel 0.7.0. The full vocabulary is in `packages/ristrel/llms-full.txt` (or https://disgmetidev.github.io/ristrel/llms-full.txt). Read it before you write markup.

## Rules

1. Link only the files in the table of files, and for a page load `ristrel-all.min.css`: it holds the core and every optional file, in layer order, in one request. A name that is not in the table is answered with 404, the browser ignores the link and the styles of that file are missing without any error on the page.
2. Do not write CSS for what a class here already does. Look for the class in the list before you write a rule. If you need custom CSS, put it in `@layer user` after the Ristrel files, keep it to a few lines and say what it is for. Do not reset margins or box sizing: the stylesheet does it in its own layer.
3. Set the look of the page with `data-rl-look` on `html`. Do not write colors, and do not set `color` or `background` on a Ristrel element.
4. Give each full-width section an `rl-band`: it keeps its own centered column. Use `rl-page` only for the content of a page that has no bands. Do not nest one in the other, it adds a second column.
5. Do not invent the address of a picture. Use an address the user gave you, a file that is in the project, or `rl-placeholder`. Every picture has an `alt`, or `role="img"` with an `aria-label` on a placeholder.
6. A child of `rl-stack` fills the line. Add `data-rl-justify="start"`, `center` or `end` to give it its own width on that side.

## A complete page

Start every page from this one: it is valid, it needs nothing else, and it has no CSS of its own.

```html
<!DOCTYPE html>
<html lang="en" data-rl-look="clean-saas">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-all.min.css">
</head>
<body>
  <main>
    <section class="rl-band">
      <h1>My page</h1>
      <p>Replace this with your content.</p>
      <div class="rl-row">
        <a class="rl-button" data-rl-emphasis="solid" href="https://disgmetidev.github.io/ristrel/">Documentation</a>
      </div>
    </section>
  </main>
  <!-- Optional: tabs, form messages and the command attribute in older browsers.
  <script type="module">
    import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/behavior/index.js';
    init(document);
  </script>
  -->
</body>
</html>
```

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

- `dist/ristrel.css` (9,470 B gzip): The core, not minified. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel.css
- `dist/ristrel.min.css` (7,079 B gzip): The core: tokens, base styles, layout and the components. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel.min.css
- `dist/ristrel-utilities.min.css` (775 B gzip): The static utility classes; the generator writes the rest. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-utilities.min.css
- `dist/ristrel-primitives.min.css` (1,191 B gzip): Display type, band, rule, quote, avatar, ratio, grid options. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-primitives.min.css
- `dist/ristrel-labels.min.css` (1,157 B gzip): Badge, pill, rating. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-labels.min.css
- `dist/ristrel-surfaces.min.css` (520 B gzip): Surface, elevation, glass. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-surfaces.min.css
- `dist/ristrel-overlay.min.css` (1,055 B gzip): Media, overlay, scroll row. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-overlay.min.css
- `dist/ristrel-patterns.min.css` (2,170 B gzip): Header, menu button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-patterns.min.css
- `dist/ristrel-extras.min.css` (763 B gzip): Toast, spinner, pagination, list group. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-extras.min.css
- `dist/ristrel-screens.min.css` (2,604 B gzip): Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-screens.min.css
- `dist/ristrel-motion.min.css` (327 B gzip): Entry of dialogs, popovers and toasts, and reveal on scroll. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-motion.min.css
- `dist/ristrel-themes.min.css` (2,759 B gzip): 8 looks and classic, set by data-rl-look. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-themes.min.css
- `dist/ristrel-all.min.css` (16,273 B gzip): The core and the optional files above, in layer order, in one file. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-all.min.css
- `behavior/index.js` (267 B gzip): The optional behavior module (ES module). https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/behavior/index.js
- `tokens/tokens.json` (1,148 B gzip): The design tokens as JSON. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/tokens/tokens.json

## Examples to copy

- Accordion: `accordion.html` in examples/ of the npm package
- Confirm dialog: `confirm-dialog.html` in examples/ of the npm package
- Avatars and empty state: `empty-state.html` in examples/ of the npm package
- Dropdown menu: `menu.html` in examples/ of the npm package
- Pagination and progress: `pagination.html` in examples/ of the npm package
- Sign-in form: `sign-in.html` in examples/ of the npm package
- Status table: `status-table.html` in examples/ of the npm package
- Tabs and segmented control: `tabs.html` in examples/ of the npm package
- Toasts: `toasts.html` in examples/ of the npm package
- Application shell: `app-shell.html` in docs/screens of the repository
- Component page: `component-page.html` in docs/screens of the repository
- Dashboard: `dashboard.html` in docs/screens of the repository
- Docs page: `docs-page.html` in docs/screens of the repository
- Hero: `hero.html` in docs/screens of the repository
- Icon grid: `icons.html` in docs/screens of the repository
- Price plans: `pricing.html` in docs/screens of the repository
- Recipe tiles: `recipe-tile.html` in docs/screens of the repository
- Changelog release: `release.html` in docs/screens of the repository
- Schedule: `schedule.html` in docs/screens of the repository
- Band of figures: `stat-band.html` in docs/screens of the repository
- Status page: `status.html` in docs/screens of the repository

## Before you finish

Run `npx @disgmetidev/ristrel check page.html`. Fix every error and every warning, or say why one stays. The command only reads the file.
