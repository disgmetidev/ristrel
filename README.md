<p align="center"><img src="https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/ristrel-logo.svg" alt="ristrel" width="320"></p>

# Ristrel

Complete web pages from native HTML, with no CSS of your own.

<!-- badges:start -->
<p align="center">
<a href="https://www.npmjs.com/package/@disgmetidev/ristrel"><img src="https://img.shields.io/npm/v/@disgmetidev/ristrel?color=00616B" alt="Version on npm"></a>
<a href="https://github.com/disgmetidev/ristrel#size"><img src="https://img.shields.io/badge/all%20the%20CSS-28.7%20kB%20gzip-00616B" alt="All the CSS: 28.7 kB gzip"></a>
<a href="https://github.com/disgmetidev/ristrel/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-00616B" alt="MIT license"></a>
</p>
<!-- badges:end -->

![An online store: a header, a photograph with the title over it and the departments below](https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/page.jpg)

This page is [store.html](https://github.com/disgmetidev/ristrel/blob/main/docs/recipes/store.html): HTML, one stylesheet from the CDN and no CSS of its own. There are
[more pages like it](https://disgmetidev.github.io/ristrel/recipes/): a studio, a story told by scrolling, a board of tasks, an inbox.

## Install

From a CDN, with nothing to install:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-all.min.css">
```

Pin the version: a version that is published does not change. From npm:

```
npm install @disgmetidev/ristrel
```

```js
import '@disgmetidev/ristrel/all.css';
import { init } from '@disgmetidev/ristrel/behavior';

init(document);
```

The behavior module is optional. [Behavior](#behavior) says what needs it.

## A complete page

Header with a menu on a phone, hero, prices, form and footer. Save it as `index.html` and open it.

<!-- page:start -->
```html
<!DOCTYPE html>
<html lang="en" data-rl-look="clean-saas">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tallyhouse</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-all.min.css">
</head>
<body>
<header class="rl-header">
  <a class="rl-brand" href="#top">Tallyhouse</a>
  <nav class="rl-nav" id="menu" popover aria-label="Main">
    <ul class="rl-row">
      <li><a href="#top" aria-current="page">Product</a></li>
      <li><a href="#pricing">Pricing</a></li>
      <li><a href="#contact">Contact</a></li>
    </ul>
  </nav>
  <div class="rl-row">
    <a class="rl-button" data-rl-emphasis="solid" href="#contact">Start free</a>
    <button class="rl-button rl-menu-button" type="button" popovertarget="menu">Menu</button>
  </div>
</header>
<main id="top">
  <section class="rl-band">
    <div class="rl-stack" data-rl-align="center">
      <h1 class="rl-display">Close the books in a day</h1>
      <p class="rl-lead">Tallyhouse matches invoices, bank lines and receipts while you sleep.</p>
      <div class="rl-row">
        <a class="rl-button" data-rl-emphasis="solid" data-rl-size="large" href="#contact">Start free</a>
        <a class="rl-button" data-rl-size="large" href="#pricing">See pricing</a>
      </div>
    </div>
  </section>
  <section class="rl-band" id="pricing" data-rl-fill="plane">
    <h2 data-rl-justify="center">Pricing</h2>
    <div class="rl-grid" data-rl-columns="3">
      <div class="rl-plan"><h3>Starter</h3><p class="rl-plan-price">$0</p><ul><li>One company</li><li>100 lines a month</li></ul><a class="rl-button" href="#contact">Start free</a></div>
      <div class="rl-plan" data-rl-featured><h3>Team</h3><p class="rl-plan-price">$49</p><ul><li>Five companies</li><li>Unlimited lines</li></ul><a class="rl-button" data-rl-emphasis="solid" href="#contact">Start the trial</a></div>
      <div class="rl-plan"><h3>Firm</h3><p class="rl-plan-price">$199</p><ul><li>Unlimited companies</li><li>Roles and audit trail</li></ul><a class="rl-button" href="#contact">Talk to us</a></div>
    </div>
  </section>
  <section class="rl-band" id="contact">
    <div class="rl-grid" data-rl-columns="2" data-rl-align="center">
      <div class="rl-stack"><h2>Start this week</h2><p class="rl-lead">We import the last three months for you.</p></div>
      <form class="rl-surface rl-stack">
        <div class="rl-field"><label class="rl-label" for="name">Name</label><input class="rl-input" id="name" autocomplete="name" required></div>
        <div class="rl-field"><label class="rl-label" for="email">Email</label><input class="rl-input" id="email" type="email" autocomplete="email" required></div>
        <button class="rl-button" data-rl-emphasis="solid">Send</button>
      </form>
    </div>
  </section>
</main>
<footer class="rl-band" data-rl-size="tight">
  <div class="rl-row" data-rl-justify="between"><span>Tallyhouse</span><a href="#top">Back to the top</a></div>
</footer>
</body>
</html>
```
<!-- page:end -->

`data-rl-look` on `html` chooses one of the looks: `clean-saas`, `bold-agency`, `editorial`, `sober-consulting`, `dark-dev`,
`dark-security`, `warm-craft`, `playful`, `brutalist`, `editorial-mag`, `kinetic`, `mono`, `glass-aurora`,
`arcade` or `classic`. Without it the page has the default look.

## Components

| Need | Class | Without JavaScript |
| --- | --- | --- |
| Accordion | `rl-accordion` | works |
| Alert, notice | `rl-notice` | works; closing it needs the module |
| Avatar, badge, pill, chip | `rl-avatar`, `rl-badge`, `rl-pill`, `rl-chip` | works |
| Breadcrumb | `rl-trail` | works |
| Button, button group, close button | `rl-button`, `rl-button-group`, `rl-close` | works |
| Card, catalog, tiles | `rl-card`, `rl-catalog`, `rl-tiles` | works |
| Carousel | `rl-carousel` | scrolls; the buttons and dots need the module |
| Collapse | `data-rl-toggle` | needs the module, or use `details` |
| Columns, offsets and order by size | `rl-grid` with `data-rl-cols`, `data-rl-span`, `data-rl-start`, `data-rl-order` | works |
| Dialog, side panel | `rl-dialog`, `data-rl-side` | works where the browser has `command` |
| Dropdown menu, popover | `rl-popover` | works; the arrow keys need the module |
| Empty state, skeleton, spinner | `rl-empty`, `rl-skeleton`, `rl-spinner` | works |
| Form, fields, switch, range | `rl-form`, `rl-field`, `rl-input`, `rl-choice`, `rl-range` | works; messages beside the field need the module |
| Header with a menu or a side panel | `rl-header`, `rl-nav`, `rl-menu-button` | works |
| Hero, split, features, footer | `rl-hero`, `rl-split`, `rl-features`, `rl-footer` | works |
| List group, table, timeline | `rl-list-group`, `rl-table`, `rl-timeline` | works |
| Pagination, progress, steps | `rl-pagination`, `progress`, `rl-steps` | works |
| Price plan, metric, chart | `rl-plan`, `rl-metric`, `rl-chart-line` | works |
| Scrollspy | `data-rl-spy` | needs the module |
| Tabs, segmented control | `data-rl-tabs`, `rl-segmented` | the links scroll to the sections |
| Toast | `rl-toast` | works from a button; `toast()` needs the module |
| Tooltip | `rl-tip`, `rl-tooltip` | works; Escape needs the module |

For a studio, a portfolio or a launch:

| Need | Class | Without JavaScript |
| --- | --- | --- |
| Blocks in any place, over each other | `rl-stage`, `data-rl-areas`, `data-rl-layer` | works |
| Bands with a cut edge, grounds of color | `data-rl-cut`, `data-rl-tint` | works |
| Very large type, outlined letters | `rl-mega`, `rl-outline-text` | works |
| Moving line with its pause | `rl-marquee` | works |
| Bento, masonry, stacked cards, sideways section | `rl-bento`, `rl-masonry`, `rl-stack-cards`, `rl-hscroll` | works |
| Pictures with a shape, case study | `rl-mask`, `rl-case` | works |
| Motion that follows the scroll, pinned scene, reading line | `data-rl-motion`, `rl-scene`, `rl-sequence` | works; where the browser has no scroll timelines nothing moves and everything is shown |
| Letters one by one, figures that count | `data-rl-split`, `data-rl-count` | needs `behavior/motion.js`; the text is there without it |

For an application, with `behavior/apps.js`:

| Need | Class | Without JavaScript |
| --- | --- | --- |
| Command palette | `rl-command` | a dialog with buttons |
| List that can be searched, one value or several | `rl-combobox`, `rl-multiselect` | the native `select` |
| Date picker, one date or two | `rl-datepicker` | the native date field |
| Data table | `rl-grid-data` | a table with every row |
| Board | `rl-kanban` | lists |
| Tree | `rl-tree` | nested `details` |
| Panels that can be resized | `rl-split-pane` | two columns |
| Form in steps | `rl-stepper` | one form with every part |
| Queue of messages | `toastQueue()` | needs the module |

Each one has a page with its markup, variants and states: [components](https://disgmetidev.github.io/ristrel/components/).

## Behavior

`init(document)` starts everything, and each part can be imported alone:

```js
import { initCarousel } from '@disgmetidev/ristrel/behavior/carousel';
```

The module sends `rl:open`, `rl:close` and `rl:change`, which bubble. After `init` an element with a state has its methods:
`dialog.toggle()`, `tabs.select('prices')`, `carousel.next()`. `initApps` and `initMotion` are in modules of their own, so a page that does
not use them does not load them. For CommonJS, `require('@disgmetidev/ristrel/behavior')`. The parts and the events are in the
[behavior guide](https://disgmetidev.github.io/ristrel/docs/javascript.html).

## Names and theming

Classes are components (`rl-button`), data attributes are variants (`data-rl-tone="alert"`), and state comes from native attributes
(`disabled`, `open`, `aria-current`). To change one part of a look, set a custom property on any element;
[VARIABLES.md](https://github.com/disgmetidev/ristrel/blob/main/docs/VARIABLES.md) lists them.

```css
.billing { --rl-accent: #6b2a8c; --rl-button-radius: 0; }
```

`--rl-accent` colors links, focus, primary actions and the current item together. Check the contrast after changing it. The page follows
the color scheme of the system; `data-rl-theme="light"` or `"dark"` overrides it.

A short list of utility classes is in the stylesheet. The command writes the others that your files use:

```
npx @disgmetidev/ristrel utilities src --out src/utilities.css
```

## Size

<!-- sizes:start -->
| What | gzip |
| --- | ---: |
| `ristrel-all.min.css`, every stylesheet in one file | 28,663 B |
| `ristrel.min.css`, the core alone | 7,119 B |
| The whole behavior, bundled and minified | 5,049 B |
| `behavior/index.js` alone, which imports the other modules | 397 B |
<!-- sizes:end -->

Read from the build. `npm run benchmark` in the repository measures them again.

## Files

Link only the files of this table: for any other name the CDN answers 404 and the page shows no error.
`ristrel-all.min.css` is the core and every optional file. To load less, link `ristrel.min.css` and then the optional files you use.

<!-- files:start -->

| File | Import | CDN address | gzip | Holds |
| --- | --- | --- | ---: | --- |
| `dist/ristrel.css` | `@disgmetidev/ristrel/css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel.css` | 9,589 B | The core, not minified |
| `dist/ristrel.min.css` | `@disgmetidev/ristrel/css/min` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel.min.css` | 7,119 B | The core: tokens, base styles, layout and the components |
| `dist/ristrel-utilities.min.css` | `@disgmetidev/ristrel/utilities.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-utilities.min.css` | 775 B | The static utility classes; the generator writes the rest |
| `dist/ristrel-primitives.min.css` | `@disgmetidev/ristrel/primitives.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-primitives.min.css` | 1,672 B | Display type, band, rule, quote, avatar, ratio, grid options |
| `dist/ristrel-columns.min.css` | `@disgmetidev/ristrel/columns.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-columns.min.css` | 946 B | Columns, spans, starts and order by size |
| `dist/ristrel-labels.min.css` | `@disgmetidev/ristrel/labels.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-labels.min.css` | 1,429 B | Badge, pill, rating, icon |
| `dist/ristrel-surfaces.min.css` | `@disgmetidev/ristrel/surfaces.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-surfaces.min.css` | 520 B | Surface, elevation, glass |
| `dist/ristrel-overlay.min.css` | `@disgmetidev/ristrel/overlay.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-overlay.min.css` | 1,098 B | Media, overlay, scroll row |
| `dist/ristrel-patterns.min.css` | `@disgmetidev/ristrel/patterns.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-patterns.min.css` | 3,212 B | Header, menu button, theme button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder |
| `dist/ristrel-extras.min.css` | `@disgmetidev/ristrel/extras.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-extras.min.css` | 795 B | Toast, spinner, pagination, list group |
| `dist/ristrel-screens.min.css` | `@disgmetidev/ristrel/screens.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-screens.min.css` | 3,101 B | Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes |
| `dist/ristrel-interactive.min.css` | `@disgmetidev/ristrel/interactive.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-interactive.min.css` | 2,326 B | Navigation as a menu, dialog parts, close button, button group, tooltip, carousel, steps, notice tones |
| `dist/ristrel-motion.min.css` | `@disgmetidev/ristrel/motion.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-motion.min.css` | 782 B | Hover effects, transitions, entry of blocks, dialogs, popovers and toasts, and reveal on scroll |
| `dist/ristrel-content.min.css` | `@disgmetidev/ristrel/content.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-content.min.css` | 966 B | Titles of level four to six, quote, rule, meter, slider with a filled track, larger targets for a finger |
| `dist/ristrel-stage.min.css` | `@disgmetidev/ristrel/stage.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-stage.min.css` | 3,675 B | Free composition: stage, templates of areas, cut bands, giant type, marquee, masks, bento, masonry, stacked cards, case study |
| `dist/ristrel-motion-scroll.min.css` | `@disgmetidev/ristrel/motion-scroll.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-motion-scroll.min.css` | 1,179 B | Motion that follows the scroll: presets, parallax, pinned scene, reading progress, timed sequence |
| `dist/ristrel-apps.min.css` | `@disgmetidev/ristrel/apps.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-apps.min.css` | 2,952 B | Command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue |
| `dist/ristrel-themes.min.css` | `@disgmetidev/ristrel/themes.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-themes.min.css` | 4,223 B | 14 looks and classic, set by data-rl-look |
| `dist/ristrel-all.min.css` | `@disgmetidev/ristrel/all.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-all.min.css` | 28,663 B | The core and the optional files above, in layer order, in one file |
| `behavior/index.js` | `@disgmetidev/ristrel/behavior` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/behavior/index.js` | 397 B | The entry of the optional behavior: it imports the modules beside it |
| `tokens/tokens.json` | `@disgmetidev/ristrel/tokens.json` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/tokens/tokens.json` | 1,147 B | The design tokens as JSON |

<!-- files:end -->

An AI agent gets the rules and the vocabulary from `llms.txt`, `llms-full.txt` and
[AGENTS.md](https://github.com/disgmetidev/ristrel/blob/main/AGENTS.md), and `npx @disgmetidev/ristrel check page.html` checks the page it wrote.

## Editor extension

Ristrel has a Visual Studio Code extension: completion for classes, data attributes and custom properties, hover documentation, snippets, diagnostics with a quick fix, and an icon picker with a gallery. It reads your installed package as text and runs no project code.

![The extension at work: class completion, the values of an attribute, hover documentation, a misspelled class and its quick fix, a snippet and the icon gallery](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/demo.gif?v=3)

| | |
|---|---|
| ![Class completion](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/completion.png) | ![Diagnostic for a misspelled class](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/diagnostic.png) |

Install it from the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel) or with `code --install-extension disgmetidev.ristrel`. More on the [site](https://disgmetidev.github.io/ristrel/docs/editor.html).

## Icons

<!-- icons:start -->
[![A sample of the icons](https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/icons.png)](https://disgmetidev.github.io/ristrel/icons/)

`@disgmetidev/ristrel-icons` has 420 outline icons in 17 categories, 17 of them with a solid variant, drawn for Ristrel on a 24 by 24 grid. They come as SVG files, a sprite and an ES module, and do not need the core package.
<!-- icons:end -->

```
npm install @disgmetidev/ristrel-icons
```

Browse and copy them on the [Icons page](https://disgmetidev.github.io/ristrel/icons/). Usage is in [Using icons](https://disgmetidev.github.io/ristrel/docs/icons.html) and in the [README of the icons](https://github.com/disgmetidev/ristrel/blob/main/packages/ristrel-icons/README.md).

## Where to use it

Whole pages: a landing page, a store, a blog, a news front, documentation, a dashboard, settings and forms, written in plain HTML or in a
framework that renders native elements as they are. It is not an application framework: it has no data grid, date picker or combobox.

## Browser support

<!-- engines:start -->
Tested in Edge (Chromium 159.0.4402.72), Firefox 162.0.1 and 132.0 and WebKit 27.2 and 18.2, the builds of the last run of
`npm run test:engines`. Older versions are not tested.
<!-- engines:end -->

The commands of the package need Node 18.3 or later.

## Limitations

- No screen reader has been used, and no physical phone, tablet or Apple hardware. Automated checks do not make a product accessible.
- The sizes of `data-rl-cols` are widths of the container and cannot be changed with a custom property.
- `data-rl-order` changes what is seen and not the order of the keyboard.
- A carousel does not play by itself or start again after the last slide.
- No command palette, date picker, combobox or data grid.
- Without CSS anchor positioning a popover opens centered.
- No framework adapters. New, with no known production use outside the project.

The rest is in [LIMITATIONS.md](https://github.com/disgmetidev/ristrel/blob/main/docs/LIMITATIONS.md).

## Repository

| Folder | Content |
|---|---|
| `packages/ristrel` | The core package, `@disgmetidev/ristrel` |
| `packages/ristrel-icons` | The icon set, `@disgmetidev/ristrel-icons` |
| `docs` | Documentation, recipes and the examples the tests run |
| `web` | The site |
| `benchmarks` | Size and speed measurements |
| `vscode` | Visual Studio Code extension: completion, hover, snippets, diagnostics |

`npm ci`, then `npm test`. [CONTRIBUTING.md](https://github.com/disgmetidev/ristrel/blob/main/CONTRIBUTING.md) says how to change something, and the
[changelog](https://github.com/disgmetidev/ristrel/blob/main/packages/ristrel/CHANGELOG.md) what changed.

MIT license, disgmetidev.
