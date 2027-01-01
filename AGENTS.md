# Building with Ristrel

For an AI agent that writes HTML with @disgmetidev/ristrel 0.12.0. The full vocabulary is in `packages/ristrel/llms-full.txt` (or https://disgmetidev.github.io/ristrel/llms-full.txt). Read it before you write markup.

## Rules

1. Link only the files in the table of files, and for a page load `ristrel-all.min.css`: it holds the core and every optional file, in layer order, in one request. A name that is not in the table is answered with 404, the browser ignores the link and the styles of that file are missing without any error on the page.
2. Do not write CSS for what a class here already does. Look for the class in the list before you write a rule. If you need custom CSS, put it in `@layer user` after the Ristrel files, keep it to a few lines and say what it is for. Do not reset margins or box sizing: the stylesheet does it in its own layer.
3. Set the look of the page with `data-rl-look` on `html`. Do not write colors, and do not set `color` or `background` on a Ristrel element: a look changes its own colors between light and dark with `light-dark()`, and a fixed `#fff` or `rgb()` stays the same in both, so the text is lost in one of them. A color of your own is written for both modes, `light-dark(#fff4e0, #2a1c00)`.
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
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-all.min.css">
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
    import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/behavior/index.js';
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
| A button for light and dark | `button.rl-button.rl-theme-button` with `role="switch"`, `aria-checked="false"`, `aria-label="Dark theme"` and `data-rl-theme-toggle`; needs `init` |
| A navigation that marks the section being read | `data-rl-spy` on the `nav`, with no `aria-current` written on its links; needs `init` |
| A button with only an icon | `rl-button rl-icon-button` with an `aria-label` and an `svg.rl-icon` |
| An effect under the pointer | `data-rl-hover="lift"`, `grow`, `zoom` or `glow` on the block |
| Blocks that enter one after the other | `data-rl-enter="stagger"` on their parent; `data-rl-reveal` on a block shows it as it is scrolled to |
| A mobile menu | `rl-header` with a `nav.rl-nav` that has `popover` and an `id`, and an `rl-menu-button` with `popovertarget`: the links are written once. `data-rl-side="end"` on the `nav` makes it a side panel |
| A set number of columns at each size | `rl-grid` with `data-rl-cols="1 sm:2 lg:4"`; for twelve columns `data-rl-cols="12"` and `data-rl-span="12 md:8"` on each child |
| A centered block of text | `rl-stack` with `data-rl-align="center"` |
| A title at one end and a link at the other | `rl-row` with `data-rl-justify="between"` |
| A picture beside a short text, at any width | `rl-item`, with the picture first |
| Slides | `rl-carousel` with an `rl-carousel-track` and an `rl-carousel-bar`; needs `init` |
| A tooltip | `rl-tip` around the control and a `span.rl-tooltip` with `role="tooltip"` |
| A dropdown menu | `div.rl-popover` with `popover` and a list, opened by `popovertarget` |
| The steps of a process | `ol.rl-steps` with `aria-current="step"` |
| A list of what is included | `ul.rl-checks`; the list of an `rl-plan` has the ticks already |
| A message after an action | `toast(text)` from the behavior module, or an `rl-notice` with `data-rl-tone="ok"` |
| Filters | `rl-pill` buttons with `aria-pressed` inside `rl-toolbar` |
| A label such as New or Sold out | `rl-badge`, with `data-rl-tone="accent"` or `"alert"` |
| A star rating | `rl-rating` with `data-rl-value` and an `aria-label` |
| The main navigation | `nav.rl-nav` with a `ul.rl-row` of links in it, and `aria-current="page"` on the current one |
| A field with a button beside it | `rl-group` with an `rl-input` and a button, and `data-rl-justify="center"` to center it. Put it straight in the band or the stack, not in an `rl-form`: a form puts a field with no label in its narrow label column |
| A grid of products | `ul.rl-catalog` of `li.rl-card`, each with its picture in an `rl-ratio` (`rl-ratio rl-media` when a button is over the photo), and with the price and the button in one `rl-stack` with `data-rl-anchor="end"` |
| Categories with a picture | `ul.rl-tiles` of `li > a.rl-media.rl-tile` with a title in an `rl-overlay`; not `rl-bento`, which is for blocks of text |
| A picture that does not exist yet | `rl-placeholder`, inside `rl-ratio`, `rl-media`, `rl-card` or `rl-split` |
| A hero with a picture and text over it | `rl-media rl-hero` with `data-rl-scrim="dark"` and an `rl-overlay` |
| A hero in two columns | `rl-split` with the text in an `rl-stack` and the picture in `rl-placeholder` or `img` |
| A picture beside a text block | `rl-split`, with `data-rl-order="reverse"` to put the picture last |
| Three benefits in a row | `ul.rl-features` |
| Columns in the footer | `footer.rl-band` with a `div.rl-footer` of one brand block and up to four link blocks |
| A form | `form.rl-form` of `rl-field`, each with `rl-label`, `rl-input`, `rl-help` and `rl-error` |
| Questions and answers | `details.rl-accordion` items with the same `name` |
| A tag or a category in a list | `rl-pill` or `rl-badge` |
| Blocks in any place, one over the other | `rl-stage` with `data-rl-areas="md:poster"`, `split`, `corner` or `stairs` and `data-rl-area` on its children; or `data-rl-cols="12"` with `data-rl-span`, `data-rl-start` and `data-rl-row` on each child, and `data-rl-layer` for what is on top |
| Very large type | `rl-mega`, with its lines broken by `<br>` and the number of characters of the longest one in `data-rl-fit`, from 4 to 16, to fill the width; `rl-outline-text` on a `span` inside it |
| A band with a diagonal, a curve or teeth | `data-rl-cut` on the `rl-band`, and a `data-rl-tint` or a `data-rl-fill` so that the edge is seen |
| A moving line of words | `rl-marquee` with an `rl-marquee-track` and its `rl-marquee-pause`: the pause is not optional |
| Blocks of text of different sizes | `rl-bento` with `data-rl-cell` on each child. A child that is an `rl-media` is a photo that fills its cell |
| Photos of different heights in columns | `rl-masonry` with `data-rl-cols="1 sm:2 lg:3"` |
| A section read sideways | `rl-hscroll` with `role="region"`, an `aria-label` and `tabindex="0"` |
| A picture with a shape | `rl-mask` with `data-rl-mask="arch"`, `circle`, `blob`, `pill` or `ring`, on the `img` or on a link or a block that holds only the `img` |
| A case study | `rl-case` with a cover, an `rl-facts`, an `rl-case-gallery` and an `rl-case-next` |
| Motion that follows the scroll | `data-rl-motion` with `fade`, `rise`, `scale`, `clip`, `slide-left`, `slide-right` or `parallax`; `data-rl-stagger` on a parent. Nothing is hidden where the browser lacks it |
| A picture that stays while the text passes | `rl-scene` with a child that has `data-rl-motion="pin"` and an `rl-scene-steps` |
| A bar with how much has been read | `<div data-rl-motion="progress" aria-hidden="true"></div>` as the first element of the body |
| Letters or words that enter one by one, a figure that counts | `data-rl-split` and `data-rl-count`; need `initMotion` from `behavior/motion.js` |
| A command palette | `dialog.rl-dialog.rl-command`; needs `initApps` from `behavior/apps.js`, as the next ones |
| A list that can be searched, one value or several | `rl-combobox` or `rl-multiselect` around a native `select` |
| A date or two with a calendar | `rl-datepicker` around one or two `input type="date"` |
| A table that sorts, filters, selects and has pages | `rl-grid-data` around a native table in its region |
| A board of cards | `rl-kanban`: cards move by dragging, with the keyboard and from a menu |
| A tree of folders or pages | `rl-tree`, nested lists with `details` for the branches |
| Two panels with a line that moves | `rl-split-pane` with two children |
| A form in steps | `form.rl-stepper` with a `fieldset.rl-step` for each one |
| Several messages with an action | `const toasts = toastQueue()` from `behavior/toastqueue.js`, then `toasts.add(text, { tone, ms, action })`; needs neither `init` nor `initApps` |
| An icon | `@disgmetidev/ristrel-icons`: `svg(bagIcon, { size: 20 })`, or the `path` of the icon in an `svg.rl-icon` |

## Files

- `dist/ristrel.css` (9,589 B gzip): The core, not minified. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel.css
- `dist/ristrel.min.css` (7,119 B gzip): The core: tokens, base styles, layout and the components. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel.min.css
- `dist/ristrel-utilities.min.css` (775 B gzip): The static utility classes; the generator writes the rest. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-utilities.min.css
- `dist/ristrel-primitives.min.css` (1,672 B gzip): Display type, band, rule, quote, avatar, ratio, grid options. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-primitives.min.css
- `dist/ristrel-columns.min.css` (946 B gzip): Columns, spans, starts and order by size. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-columns.min.css
- `dist/ristrel-labels.min.css` (1,429 B gzip): Badge, pill, rating, icon. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-labels.min.css
- `dist/ristrel-surfaces.min.css` (520 B gzip): Surface, elevation, glass. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-surfaces.min.css
- `dist/ristrel-overlay.min.css` (1,065 B gzip): Media, overlay, scroll row. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-overlay.min.css
- `dist/ristrel-patterns.min.css` (3,194 B gzip): Header, menu button, theme button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-patterns.min.css
- `dist/ristrel-extras.min.css` (795 B gzip): Toast, spinner, pagination, list group. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-extras.min.css
- `dist/ristrel-screens.min.css` (3,101 B gzip): Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-screens.min.css
- `dist/ristrel-interactive.min.css` (2,326 B gzip): Navigation as a menu, dialog parts, close button, button group, tooltip, carousel, steps, notice tones. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-interactive.min.css
- `dist/ristrel-motion.min.css` (782 B gzip): Hover effects, transitions, entry of blocks, dialogs, popovers and toasts, and reveal on scroll. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-motion.min.css
- `dist/ristrel-content.min.css` (950 B gzip): Titles of level four to six, quote, rule, meter, slider with a filled track, larger targets for a finger. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-content.min.css
- `dist/ristrel-stage.min.css` (3,675 B gzip): Free composition: stage, templates of areas, cut bands, giant type, marquee, masks, bento, masonry, stacked cards, case study. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-stage.min.css
- `dist/ristrel-motion-scroll.min.css` (1,179 B gzip): Motion that follows the scroll: presets, parallax, pinned scene, reading progress, timed sequence. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-motion-scroll.min.css
- `dist/ristrel-apps.min.css` (2,952 B gzip): Command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-apps.min.css
- `dist/ristrel-themes.min.css` (4,029 B gzip): 13 looks and classic, set by data-rl-look. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-themes.min.css
- `dist/ristrel-all.min.css` (28,381 B gzip): The core and the optional files above, in layer order, in one file. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-all.min.css
- `behavior/index.js` (397 B gzip): The entry of the optional behavior: it imports the modules beside it. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/behavior/index.js
- `tokens/tokens.json` (1,147 B gzip): The design tokens as JSON. https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/tokens/tokens.json

## Examples to copy

- Accordion: `accordion.html` in examples/ of the npm package
- Carousel: `carousel.html` in examples/ of the npm package
- Columns by size: `columns.html` in examples/ of the npm package
- Confirm dialog: `confirm-dialog.html` in examples/ of the npm package
- Avatars and empty state: `empty-state.html` in examples/ of the npm package
- Dropdown menu: `menu.html` in examples/ of the npm package
- Dialog with a form: `modal.html` in examples/ of the npm package
- Navigation bar: `navbar.html` in examples/ of the npm package
- Pagination and progress: `pagination.html` in examples/ of the npm package
- Page with a current section: `scrollspy.html` in examples/ of the npm package
- Sign-in form: `sign-in.html` in examples/ of the npm package
- Status table: `status-table.html` in examples/ of the npm package
- Steps: `steps.html` in examples/ of the npm package
- Tabs and segmented control: `tabs.html` in examples/ of the npm package
- Toasts: `toasts.html` in examples/ of the npm package
- Tooltip and button group: `tooltip.html` in examples/ of the npm package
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
