# Changelog

## 0.12.1

2027-01-01. A look for game panels and a scrim that joins a photo to its card. Nothing that existed looks different at rest, and no class, attribute, event or export was renamed or removed.

### Added

- New: the look `arcade`, always dark: near black, cards of 16px with thin edges, a yellow accent and green for the tone `ok`.
- New: `data-rl-scrim="fade"` on `rl-media`. The photo ends in the color of its `rl-card`, and the text at its foot keeps 4.5:1 over any photo, in every look.
- New: `data-rl-size="small"` on `rl-meter`, a bar of 6px.

### Fixed

- Fixed: the look `classic` kept its transitions of 120ms with `prefers-reduced-motion: reduce`. They are off now, as in the other looks.

### Documentation

- New: the recipe of the panel of a game server host.

## 0.12.0

2026-12-31. `llms-full.txt` shows whole patterns to copy, and three parts of the stage accept the markup that people write. No class, attribute, event or export was renamed or removed.

### Visual changes

- Change: a direct child of `rl-bento` that is an `rl-media`, or that holds only one, is a photo that fills its cell, with its `rl-overlay` at the foot on a dark ground. It was a card with a framed picture and the text under it.
- Change: an `rl-masonry` with one, two or three items has that many columns at most. The ones left over were empty.
- Change: an `rl-icon-button` in the `rl-overlay` of an `rl-media` with no `data-rl-scrim` has the ground of a raised surface. It had none, and the icon was lost over some photos.
- Fix: `rl-mega` with `data-rl-fit` in the `rl-overlay` of an `rl-hero` measures the column of the text. It measured the window and was cut in wide ones.
- Fix: `rl-ratio rl-media` keeps the shape of `data-rl-ratio`. The photo gave the height, so the cards of a row were different and the button was out of the box.
- Fix: the title of an `rl-tile` with an upright photo is inside the tile. It was below its edge, out of sight.

### Added

- New: `data-rl-cols` on `rl-masonry`, with the syntax of `rl-grid`: `data-rl-cols="1 sm:2 lg:3"`.
- New: `rl-mask` on a link or a block that holds only the picture. It gives the same size and shape as on the picture.

### Check

- New: warnings for a header whose links have no list, an `rl-mega` with more characters than its `data-rl-fit`, an `rl-grid-data` with no table, and fixed colors on `body`, `rl-band` or `rl-card` of a page with a look.
- New: notes for a picture with no `width` and `height`, and for the number of `!important`.
- Fix: the line of a problem after a `style` or a `script` element was too low.

### Documentation

- New: `llms-full.txt` has "Patterns that work", "Common mistakes" and "Icons". Each fragment passes `ristrel check` with no warnings or the file is not written.
- New: `llms.txt` says how to load `@disgmetidev/ristrel-icons`.
- Fix: the description of `rl-toast-queue` said that it needs `initApps`. `toastQueue()` needs neither `init` nor `initApps`.

## 0.11.0

2026-12-25. Studios and portfolios, motion that follows the scroll, and the parts of an application. No class, attribute, event or export was renamed or removed. Three things that were in the core or in a file already loaded look different; they are under Visual changes.

### Visual changes

- Change: with `ristrel-all.min.css`, `h4`, `h5`, `h6`, `blockquote`, `hr` and `meter` have a style. They kept the one of the browser.
- Change: with `ristrel-all.min.css` and a finger, the small controls are 44 px high. They were 36.
- Change: a surface on a band with `data-rl-tint` takes its ground from the tint.

### Added

- New: `ristrel-stage.min.css`. `rl-stage` with templates by size or cells by hand, layers, offsets and bleed; `data-rl-cut` and `data-rl-tint` on a band; `rl-mega`, `rl-outline-text`, `rl-marquee`, `rl-bento`, `rl-masonry`, `rl-stack-cards`, `rl-hscroll`, `rl-mask` and `rl-case`.
- New: `ristrel-motion-scroll.min.css`. `data-rl-motion` with nine presets, `data-rl-depth`, `data-rl-delay`, `data-rl-stagger`, `rl-scene` and `rl-sequence`. Where the browser has no scroll timelines, everything is shown and nothing moves. All off with reduced motion.
- New: `ristrel-apps.min.css` with `behavior/apps.js`. `rl-command`, `rl-combobox`, `rl-multiselect`, `rl-datepicker`, `rl-grid-data`, `rl-kanban`, `rl-tree`, `rl-split-pane`, `rl-stepper` and `toastQueue`. Without the module each one is the native element it is made from.
- New: `ristrel-content.min.css`. The titles, quotes, rules and meters above, `data-rl-filled` on `rl-range` and the larger targets for a finger.
- New: five looks, `brutalist`, `editorial-mag`, `kinetic`, `mono` and `glass-aurora`, in light and dark.
- New: `--rl-font-display`, `--rl-font-body` and `--rl-font-mono`, a pair of faces for the page. No look loads a file.
- New: `3x2`, `5x4` and `2x1` in `data-rl-ratio`.
- New: `data-rl-overflow="scroll"` on tabs.
- New: utilities that start at a width, `rl-sm-*`, `rl-md-*` and `rl-lg-*`, written by the command.

### Behavior

- New: methods on the elements after `init`: `show`, `hide` and `toggle` on a dialog, a popover, a `details` and a region of `data-rl-toggle`; `select` on tabs, a carousel and the theme button; `next` and `previous` on a carousel; `close` on what `toast()` returns.
- New: `behavior/motion.js`. `initSplit`, `initCount`, `initSequence`, `initCursor` and `initTransitions`. It is not part of `init`.
- New: types for every module, with the events of the application parts.

### Check

- New: `ristrel check` knows the names above, and warns about a marquee with no pause and a sideways section that the keyboard cannot reach.

## 0.10.0

The controls drawn by the stylesheet use the new icons, and `rl-icon` works the same with the sprite and with inline SVG. No class or attribute was renamed or removed.

### Visual changes

- Change: the menu, close, moon and sun of the header buttons, and the star of `rl-rating`, are the drawings of `@disgmetidev/ristrel-icons` 0.3.0, with circles and round ends.
- Change: `rl-icon` has a line of 1.5 with round ends. It was 2 with flat ends. For the earlier weight, set `--rl-icon-stroke: 2` or `data-rl-stroke="bold"`.

### Added

- New: `data-rl-size="sm"`, `md`, `lg` and `xl` on `rl-icon`, for 16, 20, 24 and 32 px. The numbers still work.
- New: `data-rl-stroke="thin"` and `"bold"` on `rl-icon`.
- New: `rl-inspector`, a panel for the details of what is chosen in a list; it is a sheet at the foot of a small window. `rl-icon-preview` and `rl-icon-range` go with it.

## 0.9.0

Icons for the controls of a header, light and dark with one button, effects by attribute and a steadier margin on phones and tablets. No class or attribute was renamed or removed.

### Visual changes

- Change: `rl-menu-button` is drawn as an icon, and as a cross while the menu is open. Its text is still its name.
- Change: the side margin of a page, a band, a header and a split is one value, 16 px on a phone and up to 32 px, in `--rl-gutter`.
- Change: `rl-shell` and `rl-docs-layout` have two columns from 56rem, not 48rem.
- Change: a band of four figures is two by two on a phone and a tablet.
- Change: tabs are closer together on a phone, so four fit in one row, and `rl-version-list` runs in rows there.

### Added

- New: `rl-theme-button` and `data-rl-theme-toggle`, a button that changes the page between light and dark and keeps the choice.
- New: `rl-icon` and `rl-icon-button`, for an inline icon and for a button that holds only one.
- New: `data-rl-hover` takes `lift`, `grow`, `zoom` and `glow` on any block.
- New: `data-rl-transition`, `data-rl-enter` with `fade`, `scale` and `stagger`, and `data-rl-reveal` with `fade` and `scale`. All off with reduced motion.

### Behavior

- New: `initTheme`, also as `@disgmetidev/ristrel/behavior/theme`. It sends `rl:change` with `theme`.
- Fix: `data-rl-spy` works in the navigation of a header, keeps the link that was followed marked until the reader scrolls, and marks none before the first section.

## 0.8.0

Whole pages with one link and no CSS of your own. No class or attribute was renamed or removed. Version 0.7.1 was not published; its fixes are here.

### Visual changes

- Change: the column of `rl-page` and `rl-band` is 72rem wide, not 64rem.
- Change: the `h2` of a band is larger and grows with the window.
- Change: links in headings, in the navigation of a footer and in a schedule have an underline only under the pointer or with focus.
- Change: a field fills the width of an `rl-surface`, an `rl-dialog` or an `rl-grid`.
- Change: a catalog of six or nine cards has three columns, not four.

### Added

- New optional file `columns.css`: columns, spans, starts and order by the size of the container, with `data-rl-cols="1 sm:2 lg:4"`, `data-rl-span`, `data-rl-start` and `data-rl-order`.
- New optional file `interactive.css`: the navigation of a header as a menu or a side panel written once, dialog head and foot, close button, button group, tooltip, carousel, steps, and tones for a notice.
- New: `rl-item`, a picture beside its text at any width, and `rl-checks`, a list with ticks.
- New: `data-rl-rows="2"` on a child of `rl-grid` makes it two rows tall.
- New: `role="switch"` on the checkbox of an `rl-choice` draws a switch.
- New: a notice that is a child of `body` is a bar across the page.
- New: seven examples in `examples/`: navigation bar, columns, carousel, steps, tooltip, dialog with a form, and current section.
- `package.json` has `style`, `jsdelivr` and `unpkg`, which point to `ristrel-all.min.css`.

### Behavior

- New: carousel buttons and dots, arrow keys in a menu, Escape on a tooltip, current section (`data-rl-spy`), collapse (`data-rl-toggle`) and dismiss (`data-rl-dismiss`).
- New: the events `rl:open`, `rl:close` and `rl:change`, which bubble.
- New: each part can be imported alone, such as `@disgmetidev/ristrel/behavior/carousel`.

### Fixed

- Fix: a grid of twelve columns with a wide gap was wider than a phone.
- Fix: in WebKit a field with a button beside it left its column in a grid.
- Fix: the text of a `rl-split` that is a direct child of `main` or `body` lines up with the column of the bands.
- Fix: below 48rem the links of the navigation of `rl-shell` and `rl-docs-layout` run in rows, not in one tall column.
- Fix: sections of a documentation layout or a shell keep space between them.

### Documentation

- The README is the same file in the repository and on npm. It said there was no toast, which was wrong.
- `llms-full.txt` has an Anatomy section: how the header with a menu, split, footer, release, code block, shell, segmented tabs and validated form nest.
- The twelve recipes are new pages, and each one loads only the package from the CDN.

## 0.7.0

A new visual direction. No class or attribute was renamed or removed.

### Visual changes

- Change: the default look has rounded corners (field 12px, card 20px, button pill), shadows, a new palette, system font stacks, controls of 44px and 46px, a lift on hover and a 3px focus ring.
- Change: a field has a thin outline all round, not a heavy bottom border.
- New: `data-rl-look="classic"` is the flat appearance of 0.6.0. To keep a page as it was, add that attribute to `html`. The looks of `themes.css` keep their own corners, and those without shadows stay without them.

- Change: the display type runs from 2.25rem to 4.25rem, not 2.5rem to 5rem.
- Change: `rl-shell` and `rl-docs-layout` stack by their own width, and a form field is not squeezed under 12rem.
- Change: the cards of `rl-hero-stack` are one column under 48rem.

### Added

- New optional file `screens.css`: metric, delta and band of figures, segmented control, price plan, application shell, documentation layout with contents, timeline and schedule, empty state, skeleton, avatar group, charts drawn with SVG, icon grid, releases and example frames.
- New optional file `motion.css`: entry of dialogs, popovers and toasts, and reveal on scroll, all off with reduced motion.
- New: `data-rl-weights="11-10"`, for text a little wider than what is beside it.
- New: `data-rl-scrim="side"` on `rl-media`: dark behind the text at the start side, clear over the rest.
- New: the package carries nine examples in `examples/`.

### Fixed

- Fix: a form in a narrow box of a wide page took two columns and cut its labels.
- Fix: a code block and a table in a region that scroll sideways show a shadow at the edge.
- Fix: the brand link, the small buttons of a code block and the links of the footer are large enough to touch.
- Fix: the chosen pill and the chosen tab have a mark in forced colors that is not only a fill.
- Fix: `ristrel check` knows the attributes `data-rl-scroll` (`prev`, `next`) and `data-rl-scroll-for`, which the behavior module reads. Before, a page that used the carousel buttons got two errors.
- Documentation: the examples of the table, the media and the layout options use the new pieces (a table in a labelled region with the pagination and the progress bar of the extras file, photographs with `srcset`, `sizes`, width and height, the grid options). Every example now passes `ristrel check` with no CSS of its own, except the themes example, which loads only the core and the themes file by design.
- Documentation: each component page lists the recipes that use it, and the pages of the table and the media say how to wrap a table and how to serve a photograph.
- Documentation: the behavior reference lists `initScroll` and `toast`, and "For AI agents" links `llms.txt`, `llms-full.txt` and `AGENTS.md`.
- Tests: the exports of the behavior module, its two type files and the CommonJS build are compared in `npm test`, and `test:package` reads the expected names from the type file.

## 0.6.0

Core 6,046 B gzip (5,919 B before the grid options), under the cap of 6,600 B. New optional file `extras.css` (818 B gzip). `ristrel-all.min.css` now also holds the short list of utility classes.

- New: one starter page, generated from one source (`web/src/starter.html`) into the READMEs, the Installation page, the guide "Your first page", `AGENTS.md`, `llms.txt`, `llms-full.txt`, the extension README and a snippet (`rl-starter`). A test checks that every copy is the same bytes and that `ristrel check` finds nothing in it.
- New: grid options. `data-rl-columns="5"`; `data-rl-wide="2"` to `"6"` sets the number of columns from a container of 60rem; `data-rl-weights` (`1-2`, `2-1`, `1-3`, `3-1`) makes two unequal columns from 40rem; `data-rl-span` (`2` or `full`) on an item. All answer to the container, not the window. Core +127 B gzip.
- New: a "Layout guide" page: which piece to use, a table of every width and breakpoint read from the built CSS, why containers, and how to adapt a component of your own.
- New: utility classes. `ristrel-utilities.min.css` (776 B gzip, cap 1,200) holds spacing (`rl-gap-N`, `rl-mbs-N`, `rl-mbe-N`, `rl-p-N`, `rl-px-N`, `rl-py-N`, `rl-mis-N`, `rl-mie-N`), auto margins, text alignment and size, `rl-muted`, display, flex helpers, `rl-visually-hidden`, `rl-sticky-top` and visibility by window width (`rl-hide-sm-up` to `rl-hide-lg-down`). The full list is generated into the documentation and the vocabulary.
- New optional file `dist/ristrel-extras.min.css` (export `@disgmetidev/ristrel/extras.css`): `rl-toast` (a native popover with `role="status"`), `rl-spinner`, `rl-pagination`, `rl-list-group`. A dropdown is `rl-popover` with `popovertarget`; a progress bar is the native `progress`; there is no tooltip (see the Limitations of the Extras page).
- New: the behavior module exports `toast(text)` and `initScroll` (previous and next buttons for an `rl-scroll-row`: `data-rl-scroll="prev|next"` and `data-rl-scroll-for`). `init` includes `initScroll`.
- Change: the rules for AI agents are six, not nine. A band takes its content directly, with no `rl-page` inside.
- New: twelve recipes in `docs/recipes` (store, agency, SaaS landing, blog, game server hosting, news, cooking, dashboard, restaurant, courses, conference, sign-in and settings), each a complete page with no CSS of its own. Each says at the top, in a bar that stays in view, that it is a simulation, and an action that looks real shows a toast. The photographs are public domain or CC0, WebP with `srcset`, with author, source, license, date and checksum in `ASSETS.md`. Recipes and photographs are not in the npm package.
- New: `llms.txt` and `llms-full.txt` list each recipe with what it is for and its address.
- Fix: the attribute `hidden` hides an element that a component gives a display (a card, a media box, a row): `[hidden] { display: none }` in the last layer.
- Documentation: the home page starts with the starter page (CDN first, then npm) and lets you try a look, a color mode and copy a page with that look.

## 0.5.0

- New optional file `dist/ristrel-patterns.min.css` (export `@disgmetidev/ristrel/patterns.css`, 2,031 B gzip): `rl-header` with `rl-brand` and `rl-menu-button` (a menu that opens a side `rl-dialog`, with no script of the page), `rl-hero`, `rl-card`, `rl-catalog` (two, three and four columns with no card alone in the last row), `rl-tiles`, `rl-toolbar`, `rl-split`, `rl-features`, `rl-footer` and `rl-placeholder`. Every piece reads `--rl-*` variables. It is part of `ristrel-all.min.css`.
- New: `ristrel check page.html` reports a link to a file that is not in the package, an unknown class or attribute, an invalid value, a nesting that collapses, a navigation hidden on a narrow window, a remote picture and the lines of CSS of your own. It only reads the file.
- New: `llms.txt` and `llms-full.txt` in the package and on the site, and `AGENTS.md` in the repository: the vocabulary generated from the build, the rules and what to use for what.
- Change: `rl-group` is at least 24rem wide (`--rl-group-min`), or the width of its container if that is smaller, so a search or a subscription is not a small box. Core +14 B gzip (5,911 B).
- Change: in seven looks the raised surface was 1.05 to 1.08 against the plane; the plane of those looks is adjusted so that every look, light and dark, is at least 1.10. Tested in `tests/unit.test.js`.
- Version 0.4.2 was prepared and not published; its changes are part of this release:
- Fix: a page, a band or a form that is a child of a grid, a stack or a row, or has automatic side margins, no longer shrinks to no width. All three are size containers, so their natural width is zero; they now take `inline-size: 100%`. Before, an `rl-page` inside an `rl-band` was 37 px wide and its text ran one letter per line. The core grows from 5,893 to 5,897 B gzip (+4 B); `ristrel-primitives.min.css` is the one that holds the band.
- New: `data-rl-justify="start"`, `"center"` or `"end"` on a child of `rl-stack`, `rl-page` or `rl-band` gives it its natural width on that side (a lone button no longer has to fill the line). It is in `ristrel-primitives.min.css` (1,141 to 1,198 B gzip); no existing page changes, because without the attribute the child still fills the line.
- New file `dist/ristrel-all.min.css` (export `@disgmetidev/ristrel/all.css`): the core and the optional files in one link, with one declaration of the layer order. 9,739 B gzip against 11,460 B for the six files loaded separately. The core file is unchanged by it.
- Documentation: one table of every file of the package (name, import path, exact jsDelivr address with the version, gzip size, contents), generated from `package.json` and `dist/` and written into both READMEs, the getting-started guide and the Installation page. A test checks that every jsDelivr or unpkg address in the READMEs, the docs, the snippets and the site sources is a file of the packed package.
- Documentation: the Page and sections guide says that bands are top-level sections and reach the edges of the window only outside `rl-page`, with a correct and an incorrect example.
- Tests: a matrix of fourteen nestings (page in band, band in page, page in page, stack in row, grid in sidebar, media in band, section in band, group in stack and others) in the four engines.

## 0.4.1

Only `themes.css` changes (1,200 B gzip to the size in `docs/internal/DECISIONS.md` D57). The main stylesheet and the behavior module are the same as in 0.4.0.

- Themes: each theme now sets the bottom line of a field (`--rl-edge-field`: 3px in `bold-agency` and `sober-consulting`, 1 to 2px in the others), the fill, rule and rule width of a notice, a shadow style (soft, hard or none), a spacing density, and the weight, leading and size of headings. They are values of existing custom properties; no class or selector is added.
- Themes: the notice no longer has the same fill and rule in every theme. Its text and alert text reach 4.5:1 on the fill and its rule reaches 3:1 on the ground, in light and in dark.
- Themes: a placeholder inside `data-rl-look` takes the soft ink at full opacity, so it reaches 4.5:1 on ground, plane and raised. Before, it was the color each browser picks.
- Themes: the accents of `clean-saas` (teal), `dark-dev` (violet-blue), `dark-security` (green), `warm-craft` (ochre) and, by a few degrees, the other four moved so that no two accents are under 30 degrees of hue apart, in light and in dark, whatever their radii are. Every contrast pair of 0.4.0 still holds.
- Themes: `editorial` gets a line height of 1.7 and a measure of 62 characters; `playful` a hard offset shadow and thicker button edges; `bold-agency` very heavy, tight headings; `dark-security` and `dark-dev` thin edges and tighter spacing.
- The documentation site shows one example of its own for each theme, from another line of work, with the values of the theme beside it.

## 0.4.0

- The documentation site has a Theme builder: one seed color to the eight roles in light and in dark, with the 28 contrast checks (14 pairs, two modes), CSS and JSON export and a link that holds the settings. It is a page of the site, not part of the package.
- New optional file `@disgmetidev/ristrel/primitives.css` (`dist/ristrel-primitives.min.css`). The main stylesheet does not contain it: it is the same size as it would be without these pieces, apart from the two fixes below. Contents of `primitives.css`: `rl-band`, `rl-center`, `rl-display`, `rl-lead`; `data-rl-width`, `data-rl-shape`, `data-rl-align`; portrait ratios `3x4`, `4x5`, `2x3`, `9x16`; 17 custom properties.
- New optional file `@disgmetidev/ristrel/labels.css` (`dist/ristrel-labels.min.css`): `rl-badge` with `data-rl-tone` `accent` or `alert`, `rl-pill` for a filter, a tag or a link, and `rl-rating` with `data-rl-value` from 0 to 5 in half steps; 26 custom properties. The star of the rating is the drawing of `star-filled` from the icon package 0.2.0, used as a mask, so the file needs no icon package.
- New optional file `@disgmetidev/ristrel/surfaces.css` (`dist/ristrel-surfaces.min.css`, 503 B gzip): `rl-surface`, `data-rl-elevation` 1 to 3 on any element, `data-rl-surface="glass"` with a solid fallback for reduced transparency, engines without blur and forced colors; 9 custom properties.
- New optional file `@disgmetidev/ristrel/overlay.css` (`dist/ristrel-overlay.min.css`, 973 B gzip): `rl-media` (a picture that fills its box), `rl-overlay` (a layer over it), `data-rl-scrim` `dark`, `light` or `bottom` with a text contrast of 4.5:1 over the worst picture, `rl-scroll-row` with an optional edge fade (`data-rl-hint="fade"`), and `--rl-on-media-accent` for the accent inside the layer; 10 custom properties. The layer text starts at the page column.
- New optional file `@disgmetidev/ristrel/themes.css` (`dist/ristrel-themes.min.css`, 1,200 B gzip): `data-rl-look` with themes named in English (`bold-agency`, `editorial`, `sober-consulting`, `dark-dev`, `clean-saas`, `dark-security`, `warm-craft`, `playful`), each keeping the contrast pairs of the core palette in light and dark. No two share an accent family (under 30 degrees of hue) and a radius class, and the alert color is at least 40 degrees of hue from the accent. It sets existing properties and adds none. The source is `tokens/themes.json`.
- Fix: links in a vertical list inside `nav` (`rl-stack`) are 32 px high, like the ones in an `rl-row`. They were 19 px.
- Fix: a button inside `rl-group` takes its radius from `--rl-radius-field`, like the fields next to it. With the default tokens nothing changes.
- `primitives.css` also holds `rl-avatar` (a round box for initials or a photograph, 3rem by default, `data-rl-size` `small` or `large`, `--rl-avatar-size`, `--rl-avatar-bg`), `rl-rule` (a visible `hr`), `rl-quote`, `data-rl-fill="plane"`, `data-rl-anchor="end"` and `data-rl-orphan="span"` (an odd last item of a two-column grid takes both columns). Where `animation-timeline` does not exist, `data-rl-hint="fade"` in `overlay.css` keeps its static fade and pads the end of the row so the last item scrolls clear of it.
- Documented: fourteen block recipes (header, header with a drawer menu, hero, search widget, statistics, product card, split section, card, pricing, testimonials with and without an avatar, editorial list, full-bleed gallery, footer) on the Blocks page, with a working example. They use only the shipped files and add no CSS. `scripts/blocks/` regenerates the example and the page; `ASSETS.md` lists every picture.
- Documented: `--rl-grid-column-min` with the four-column case, and the two places for a project's own CSS (outside any layer, or a layer `rl.user` declared last).
- A test fails when the gzip size of `ristrel.min.css` grows past the recorded one (`tests/core-size.json`). Core CSS 5,889 to 5,893 bytes gzip.

## 0.3.1

No change to the CSS or the behavior module. The README describes the Visual Studio Code extension, and the pinned CDN addresses point to this version.

## 0.3.0

- Range (`rl-range`), input group (`rl-group`, `rl-addon`) and floating label (`rl-float`).
- Base styles for `img`, `video`, `figure` and `figcaption`; `data-rl-columns` on `rl-grid`.
- Helpers: `rl-clearfix`, `rl-truncate`, `rl-vr`, `rl-icon-link`, `rl-stretch` with `rl-stretched`, `rl-ratio` with `data-rl-ratio`.
- The utilities generator writes 143 classes in 18 groups, up from 31: display, flex, float, sizing, borders, shadows,
  opacity, overflow, position, interactions, object fit, vertical align, visibility, z-index, colors and background,
  and more spacing, text and weight classes. The static file still has the same three.
- `overflow-wrap: break-word` on `body`; the head of a code block wraps at large text sizes.
- 21 new custom properties. Core CSS 4,953 to 5,889 bytes gzip.
- The README shows how to load the files from a CDN.

## 0.2.0

- Quiet button (`data-rl-emphasis="quiet"`), navigation list (`rl-nav`), code block (`rl-code`,
  `rl-code-head`) and key (`rl-kbd`).
- Tokens `raised`, `line` and `font-code`.

## 0.1.0

First release.

- Components on native elements: accordion, breadcrumb, button, dialog and drawer, form, navigation,
  notice, popover menu, progress, skip link, table and tabs.
- Layout classes, custom properties at three levels and light and dark from the system.
- A utilities generator (`ristrel utilities`).
- A behavior module for tabs, form messages and `command` buttons, as ESM and CommonJS, with types.
