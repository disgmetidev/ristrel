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

## Without a bundler

Load the files from a CDN. Pin the version; a version that is published does not change.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.4.1/dist/ristrel.min.css">

<script type="module">
  import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.4.1/behavior/index.js';
  init(document);
</script>
```

## Names

Classes are components (`rl-button`), data attributes are variants (`data-rl-tone="alert"`), and state comes
from native attributes (`disabled`, `open`, `aria-current`).

## Theming

Set a custom property on any element; all of them are listed in the documentation site.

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

CSS 5,893 bytes and JavaScript 1,637 bytes, minified and gzipped. `npm run benchmark` in the repository measures them again.

## Editor extension

Ristrel has a Visual Studio Code extension: completion for classes, data attributes and custom properties, hover documentation, snippets and diagnostics with a quick fix. It reads your installed package as text and runs no project code.

![Film of the extension: class and attribute completion, hover, a misspelled class and its quick fix, a snippet and custom properties](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/demo.gif?v=2)

| | |
|---|---|
| ![Class completion](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/completion.png) | ![Diagnostic for a misspelled class](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/diagnostic.png) |

Install it from the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel) or with `code --install-extension disgmetidev.ristrel`. More on the [site](https://disgmetidev.github.io/ristrel/docs/editor.html).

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

## Links

- Documentation site: https://disgmetidev.github.io/ristrel/ (forms, layout, typography, helpers, utilities, components)
- Changes: [CHANGELOG.md](CHANGELOG.md)

MIT license, disgmetidev.
