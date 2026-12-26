# Getting started

## Install

Install from npm, then import the stylesheet with a bundler or link the minified file.

```sh
npm install @disgmetidev/ristrel
```

Or build it from the repository with `npm ci` and `npm run build`, and use the files in
`packages/ristrel/`.

## A complete page

From a CDN, with nothing to install. Pin the version.

<!-- starter:start -->
```html
<!DOCTYPE html>
<html lang="en" data-rl-look="clean-saas">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-all.min.css">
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
    import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/behavior/index.js';
    init(document);
  </script>
  -->
</body>
</html>
```
<!-- starter:end -->

## Stylesheet

With a bundler:

```js
import '@disgmetidev/ristrel/css';
```

Without one, copy `dist/ristrel.min.css` and link it:

```html fragment
<link rel="stylesheet" href="ristrel.min.css">
```

## Behavior

> Behavior is optional. Without JavaScript the links and every panel stay usable.

Tabs, form error messages and `command` buttons in older browsers need the module. Nothing runs on import.

```js
import { init } from '@disgmetidev/ristrel/behavior';
const stop = init(document);
```

`stop()` restores the markup.

## From a CDN

Another way to use it, with no install and no build: jsDelivr serves every package of npm at an address made of the package, the version and the file.

```text
https://cdn.jsdelivr.net/npm/package@version/file
```

For Ristrel the package is `@disgmetidev/ristrel`, with its scope. Link the stylesheet and, if the page needs tabs, form messages or `command` buttons in older browsers, load the module:

```html fragment
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel.min.css">

<script type="module">
  import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/behavior/index.js';
  init(document);
</script>
```

<!-- files:start -->

| File | Import | CDN address | gzip | Holds |
| --- | --- | --- | ---: | --- |
| `dist/ristrel.css` | `@disgmetidev/ristrel/css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel.css` | 9,589 B | The core, not minified |
| `dist/ristrel.min.css` | `@disgmetidev/ristrel/css/min` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel.min.css` | 7,119 B | The core: tokens, base styles, layout and the components |
| `dist/ristrel-utilities.min.css` | `@disgmetidev/ristrel/utilities.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-utilities.min.css` | 775 B | The static utility classes; the generator writes the rest |
| `dist/ristrel-primitives.min.css` | `@disgmetidev/ristrel/primitives.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-primitives.min.css` | 1,672 B | Display type, band, rule, quote, avatar, ratio, grid options |
| `dist/ristrel-columns.min.css` | `@disgmetidev/ristrel/columns.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-columns.min.css` | 928 B | Columns, spans, starts and order by size |
| `dist/ristrel-labels.min.css` | `@disgmetidev/ristrel/labels.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-labels.min.css` | 1,429 B | Badge, pill, rating, icon |
| `dist/ristrel-surfaces.min.css` | `@disgmetidev/ristrel/surfaces.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-surfaces.min.css` | 520 B | Surface, elevation, glass |
| `dist/ristrel-overlay.min.css` | `@disgmetidev/ristrel/overlay.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-overlay.min.css` | 1,065 B | Media, overlay, scroll row |
| `dist/ristrel-patterns.min.css` | `@disgmetidev/ristrel/patterns.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-patterns.min.css` | 3,114 B | Header, menu button, theme button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder |
| `dist/ristrel-extras.min.css` | `@disgmetidev/ristrel/extras.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-extras.min.css` | 795 B | Toast, spinner, pagination, list group |
| `dist/ristrel-screens.min.css` | `@disgmetidev/ristrel/screens.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-screens.min.css` | 3,101 B | Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes |
| `dist/ristrel-interactive.min.css` | `@disgmetidev/ristrel/interactive.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-interactive.min.css` | 2,326 B | Navigation as a menu, dialog parts, close button, button group, tooltip, carousel, steps, notice tones |
| `dist/ristrel-motion.min.css` | `@disgmetidev/ristrel/motion.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-motion.min.css` | 782 B | Hover effects, transitions, entry of blocks, dialogs, popovers and toasts, and reveal on scroll |
| `dist/ristrel-content.min.css` | `@disgmetidev/ristrel/content.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-content.min.css` | 950 B | Titles of level four to six, quote, rule, meter, slider with a filled track, larger targets for a finger |
| `dist/ristrel-stage.min.css` | `@disgmetidev/ristrel/stage.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-stage.min.css` | 3,384 B | Free composition: stage, templates of areas, cut bands, giant type, marquee, masks, bento, masonry, stacked cards, case study |
| `dist/ristrel-motion-scroll.min.css` | `@disgmetidev/ristrel/motion-scroll.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-motion-scroll.min.css` | 1,179 B | Motion that follows the scroll: presets, parallax, pinned scene, reading progress, timed sequence |
| `dist/ristrel-apps.min.css` | `@disgmetidev/ristrel/apps.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-apps.min.css` | 2,952 B | Command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue |
| `dist/ristrel-themes.min.css` | `@disgmetidev/ristrel/themes.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-themes.min.css` | 4,029 B | 13 looks and classic, set by data-rl-look |
| `dist/ristrel-all.min.css` | `@disgmetidev/ristrel/all.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-all.min.css` | 28,046 B | The core and the optional files above, in layer order, in one file |
| `behavior/index.js` | `@disgmetidev/ristrel/behavior` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/behavior/index.js` | 397 B | The entry of the optional behavior: it imports the modules beside it |
| `tokens/tokens.json` | `@disgmetidev/ristrel/tokens.json` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/tokens/tokens.json` | 1,147 B | The design tokens as JSON |

<!-- files:end -->

A name that is not in the table does not exist: the browser answers 404 and ignores the link without a message. `ristrel-all.min.css` is the core and the six optional files in one link. An AI agent gets the rules and the vocabulary from `llms.txt`, `llms-full.txt` and `AGENTS.md`, and `npx @disgmetidev/ristrel check page.html` checks the page it wrote.

Pin the version, as above: a version that is published does not change. `@0` takes the latest 0.x and no version takes the latest, which can change what the page looks like. The root of the package, `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/`, lists its files.

The address works once the version is on npm. A version published a few minutes ago may answer 404 for a short time.

The CDN gives the same files as the package. The utility classes beyond the three of the static file are written by the generator, which needs Node; see [Utilities generator](utilities.md).

## Minimal page

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Order</title>
  <link rel="stylesheet" href="ristrel.min.css">
</head>
<body>
<main class="rl-page">
  <h1>Order 2041</h1>
  <button class="rl-button" type="button"
    data-rl-emphasis="solid">Send order</button>
</main>
</body>
</html>
```

## Names

Classes are components (`rl-button`), data attributes are variants (`data-rl-tone="alert"`), and state comes
from native attributes (`disabled`, `open`, `aria-current`).

## Theming

Set a custom property on any element; see [custom properties](VARIABLES.md).

```css
.billing { --rl-button-radius: 0; --rl-link-color: var(--rl-ink); }
```

The page follows the system color scheme. `data-rl-theme="light"` or `"dark"` on any element overrides it.

## Utilities

```sh
npx @disgmetidev/ristrel utilities src --out src/utilities.css
```

## Browser support

<!-- engines:start -->
Tested in Edge (Chromium 159.0.4402.72), Firefox 162.0.1 and 132.0 and WebKit 27.2 and 18.2, the builds of the last run of
`npm run test:engines`. Older versions are not tested.
<!-- engines:end -->

See [limitations](LIMITATIONS.md).
