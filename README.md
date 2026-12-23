<p align="center"><img src="https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/ristrel-logo.svg" alt="ristrel" width="320"></p>

# Ristrel

CSS components and a small behavior module built on native HTML. The shape of an element says whether it is
pressed, typed in or only read.

## Install

```
npm install @disgmetidev/ristrel
```

## Minimal page

```js
import '@disgmetidev/ristrel/css';
import { init } from '@disgmetidev/ristrel/behavior';

init(document);
```

```html
<main class="rl-page">
  <h1>Order 2041</h1>
  <div><button class="rl-button" type="button" data-rl-emphasis="solid">Send order</button></div>
</main>
```

Without a bundler, link `dist/ristrel.min.css`. Tabs, form messages and `command` buttons in older browsers
need the behavior module; the rest is CSS. CommonJS: `require('@disgmetidev/ristrel/behavior')`.

## Start a page

A complete page that loads the library from a CDN, with nothing to install. Pin the version: a version that is published does not change. Replace the content of the band, and choose the look with `data-rl-look`.

<!-- starter:start -->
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
<!-- starter:end -->

## Files

Every file of the package, with the path to import and the address to link. Link only these: a name that is not in the table does not exist
and the browser answers 404 without saying so. The core is `ristrel.min.css`; the other stylesheets are optional and are loaded after it.
`ristrel-all.min.css` is the core and the six optional files in one link. An AI agent gets the rules and the vocabulary from `llms.txt`, `llms-full.txt` and `AGENTS.md`, and `npx @disgmetidev/ristrel check page.html` checks the page it wrote.

<!-- files:start -->

| File | Import | CDN address | gzip | Holds |
| --- | --- | --- | ---: | --- |
| `dist/ristrel.css` | `@disgmetidev/ristrel/css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel.css` | 9,470 B | The core, not minified |
| `dist/ristrel.min.css` | `@disgmetidev/ristrel/css/min` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel.min.css` | 7,079 B | The core: tokens, base styles, layout and the components |
| `dist/ristrel-utilities.min.css` | `@disgmetidev/ristrel/utilities.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-utilities.min.css` | 775 B | The static utility classes; the generator writes the rest |
| `dist/ristrel-primitives.min.css` | `@disgmetidev/ristrel/primitives.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-primitives.min.css` | 1,191 B | Display type, band, rule, quote, avatar, ratio, grid options |
| `dist/ristrel-labels.min.css` | `@disgmetidev/ristrel/labels.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-labels.min.css` | 1,157 B | Badge, pill, rating |
| `dist/ristrel-surfaces.min.css` | `@disgmetidev/ristrel/surfaces.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-surfaces.min.css` | 520 B | Surface, elevation, glass |
| `dist/ristrel-overlay.min.css` | `@disgmetidev/ristrel/overlay.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-overlay.min.css` | 1,055 B | Media, overlay, scroll row |
| `dist/ristrel-patterns.min.css` | `@disgmetidev/ristrel/patterns.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-patterns.min.css` | 2,170 B | Header, menu button, hero, card, catalog, tiles, toolbar, split, features, footer, placeholder |
| `dist/ristrel-extras.min.css` | `@disgmetidev/ristrel/extras.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-extras.min.css` | 763 B | Toast, spinner, pagination, list group |
| `dist/ristrel-screens.min.css` | `@disgmetidev/ristrel/screens.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-screens.min.css` | 2,604 B | Metric, segmented control, plan, shell, docs layout, timeline, empty state, skeleton, charts and release notes |
| `dist/ristrel-motion.min.css` | `@disgmetidev/ristrel/motion.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-motion.min.css` | 327 B | Entry of dialogs, popovers and toasts, and reveal on scroll |
| `dist/ristrel-themes.min.css` | `@disgmetidev/ristrel/themes.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-themes.min.css` | 2,759 B | 8 looks and classic, set by data-rl-look |
| `dist/ristrel-all.min.css` | `@disgmetidev/ristrel/all.css` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-all.min.css` | 16,273 B | The core and the optional files above, in layer order, in one file |
| `behavior/index.js` | `@disgmetidev/ristrel/behavior` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/behavior/index.js` | 267 B | The optional behavior module (ES module) |
| `tokens/tokens.json` | `@disgmetidev/ristrel/tokens.json` | `https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/tokens/tokens.json` | 1,148 B | The design tokens as JSON |

<!-- files:end -->

## Names

Classes are components (`rl-button`), data attributes are variants (`data-rl-tone="alert"`), and state comes
from native attributes (`disabled`, `open`, `aria-current`).

## Theming

Set a custom property on any element; all of them are listed in [docs/VARIABLES.md](docs/VARIABLES.md).

```css
.billing { --rl-accent: #6b2a8c; --rl-button-radius: 0; }
```

`--rl-accent` colors links, focus, primary actions and the current item together. Check contrast after
changing it. The page follows the system color scheme; `data-rl-theme="light"` or `"dark"` overrides it.

## Utilities

```
npx @disgmetidev/ristrel utilities src --out src/utilities.css
```

## Browser support

Tested in Edge (Chromium), Firefox 162.0.1 and 132.0, and WebKit 27.2 and 18.2. Older versions are not
tested. Node 18.3 or later for the utilities command and server rendering.

## Size

CSS 7,079 bytes and JavaScript 1,940 bytes, minified and gzipped. `npm run benchmark` in the repository measures them again.

## Editor extension

Ristrel has a Visual Studio Code extension: completion for classes, data attributes and custom properties, hover documentation, snippets, diagnostics with a quick fix, and an icon picker with a gallery. It reads your installed package as text and runs no project code.

![Film of the extension: class and attribute completion, hover, a misspelled class and its quick fix, a snippet and custom properties](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/demo.gif?v=2)

| | |
|---|---|
| ![Class completion](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/completion.png) | ![Diagnostic for a misspelled class](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/diagnostic.png) |

Install it from the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel) or with `code --install-extension disgmetidev.ristrel`. More on the [site](https://disgmetidev.github.io/ristrel/docs/editor.html).

## Icons

`@disgmetidev/ristrel-icons` has 231 outline icons drawn for Ristrel on a 24 by 24 grid, as SVG files, a sprite and an ES module. It does not need the core package.

```sh
npm install @disgmetidev/ristrel-icons
```

Browse and copy them on the [Icons page](https://disgmetidev.github.io/ristrel/icons/). Usage is in [Using icons](https://disgmetidev.github.io/ristrel/docs/icons.html) and [packages/ristrel-icons/README.md](packages/ristrel-icons/README.md).

## Where to use it

Forms, records, settings and documentation screens written in plain HTML, or in a framework where native
elements are rendered as they are.

## Limitations

- No screen reader has been used, and no physical phone, tablet or Apple hardware.
- Automated checks do not make a product accessible.
- No grid with column counts per breakpoint, no offsets, no reordering. `data-rl-columns` caps the number of columns.
- Components have no events or methods; use the native ones.
- Without CSS anchor positioning a popover opens centered.
- No carousel, tooltip, toast, scrollspy or offcanvas navbar.
- No framework adapters. New, with no production use outside the project.

## Repository

| Folder | Content |
|---|---|
| `packages/ristrel` | The core package, `@disgmetidev/ristrel` |
| `packages/ristrel-icons` | The icon set, `@disgmetidev/ristrel-icons` ([README](packages/ristrel-icons/README.md)) |
| `docs` | Documentation and examples the tests run |
| `web` | The site ([web/README.md](web/README.md)) |
| `benchmarks` | Size and speed measurements |
| `vscode` | Visual Studio Code extension: completion, hover, snippets, diagnostics ([vscode/README.md](vscode/README.md)) |

`npm ci`, then `npm test`.

## Links

- Documentation site: https://disgmetidev.github.io/ristrel/ (forms, layout, typography, helpers, utilities, components)
- Changes: [CHANGELOG.md](packages/ristrel/CHANGELOG.md)

MIT license, disgmetidev.
