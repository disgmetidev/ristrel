<p align="center"><img src="https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/ristrel-logo.svg" alt="Ristrel" width="220"></p>

<!-- lead:start -->
<p align="center">420 outline icons in 17 categories, 17 of them with a solid variant, as a sprite, SVG files and an ES module.</p>

<p align="center">
<a href="https://www.npmjs.com/package/@disgmetidev/ristrel-icons"><img src="https://img.shields.io/npm/v/@disgmetidev/ristrel-icons?color=00616B" alt="Version on npm"></a>
<a href="https://github.com/disgmetidev/ristrel/tree/main/packages/ristrel-icons#size-of-the-files"><img src="https://img.shields.io/badge/whole%20sprite-17.7%20kB%20gzip-00616B" alt="Sprite with every icon: 17.7 kB gzip"></a>
<a href="https://github.com/disgmetidev/ristrel/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-00616B" alt="MIT license"></a>
</p>
<!-- lead:end -->

<p align="center"><img src="https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/brand/icons.png" alt="A sample of the outline icons, and a last row of solid ones" width="960"></p>

They are drawn on a 24 by 24 grid with a line of 1.5 units and round ends. The color is `currentColor`. They are made for [Ristrel](https://disgmetidev.github.io/ristrel/) and work without it. No runtime dependencies.

Search, preview and copy them on the [Icons page](https://disgmetidev.github.io/ristrel/icons/).

## Install

```sh
npm install @disgmetidev/ristrel-icons
```

## HTML

Copy `dist/sprite.svg` and `css/icons.css` to a folder you serve.

```html
<link rel="stylesheet" href="/icons.css">

<svg class="rl-icon" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>
<svg class="rl-icon" data-rl-size="sm" aria-hidden="true" focusable="false"><use href="/sprite.svg#star-solid"/></svg>
```

A page that loads `ristrel-all.min.css` or `ristrel-labels.min.css` of Ristrel has the class `rl-icon` already and does not need `icons.css`.

Inline, with the drawing in the page:

```html
<svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5V19M5 12H19"/></svg>
```

Each icon is also a file, `dist/svg/<name>.svg` and `dist/svg/solid/<name>.svg`.

### A sprite with only your icons

```sh
npx @disgmetidev/ristrel-icons sprite src --icons menu,close --out public/sprite.svg
```

It reads the names after `.svg#` in HTML, scripts and templates. `--icons` adds names that are written in another way. Aliases work.

## Module

```js
import { cartIcon, starSolidIcon, svg } from '@disgmetidev/ristrel-icons';

button.innerHTML = svg(cartIcon, { size: 20 });
rating.innerHTML = svg(starSolidIcon, { size: 16, title: 'Favorite' });
```

| Option | Effect |
|---|---|
| `size` | Width and height, in pixels or any CSS length. Without it the size comes from CSS. |
| `stroke` | Width of the line in units of the grid. Default 1.5. |
| `title` | Accessible name. Without it the icon is decorative. |
| `className` | Class of the `svg` element. |

| Import | What it has |
|---|---|
| `@disgmetidev/ristrel-icons` | One export for each icon, and `svg()`. A bundler keeps the ones you use. |
| `@disgmetidev/ristrel-icons/icons/cart` | One icon, as the default export. Solid ones end in `-solid`. |
| `@disgmetidev/ristrel-icons/all` | `svg('cart', options)`, for a name that is only known at run time. It loads the whole set. |
| `@disgmetidev/ristrel-icons/icons.json` | Name, category, tags, aliases, variants and paths of every icon. |

TypeScript: `IconName`, `SolidIconName`, `IconAlias` and `IconCategory` are unions generated with the set.

## CDN

<!-- cdn:start -->
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel-icons@0.3.0/css/icons.css">
<button id="cart" type="button" aria-label="Cart"></button>
<script type="module">
  import cartIcon from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel-icons@0.3.0/dist/icons/cart.js';
  import { svg } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel-icons@0.3.0/dist/render.js';
  document.getElementById('cart').innerHTML = svg(cartIcon, { size: 24 });
</script>
```
<!-- cdn:end -->

The sprite does not work from a CDN: browsers do not draw `<use>` from another origin.

## Frameworks

An outline icon is a string of path data. A small component is enough, so there are no adapter packages.

React:

```jsx
import { cartIcon } from '@disgmetidev/ristrel-icons';
import '@disgmetidev/ristrel-icons/css';

const Icon = ({ path, size = 'lg' }) => (
  <svg className="rl-icon" data-rl-size={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={path} />
  </svg>
);

<button type="button" aria-label="Cart"><Icon path={cartIcon} size="md" /></button>
```

Vue: `<path :d="cartIcon" />`. Svelte: `<path d={cartIcon} />`. The rest of the `svg` element is the same. A solid icon is an object: use `starSolidIcon.solid` with `fill="currentColor" stroke="none"` on the path.

## Size and stroke

| Name | Effect |
|---|---|
| `data-rl-size="sm"`, `md`, `lg`, `xl` | 16, 20, 24 and 32 px. The numbers work too. Default 24. |
| `data-rl-size="text"` | The size of the text around the icon. |
| `data-rl-stroke="thin"`, `bold` | A line of 1 or 2. Default 1.5. |
| `--rl-icon-size`, `--rl-icon-stroke` | Any length, any number. Set them on the icon or on an ancestor. |

## Categories

<!-- categories:start -->
| Category | Icons | Some of them |
|---|---:|---|
| Interface | 51 | `menu`, `close`, `plus`, `minus`, `circle-plus` |
| Arrows and directions | 36 | `arrow-up`, `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up-right` |
| Status and feedback | 25 | `check`, `check-double`, `success`, `error`, `warning` |
| Account and security | 21 | `user`, `user-circle`, `user-add`, `user-remove`, `user-check` |
| Files | 35 | `file`, `file-text`, `file-add`, `file-remove`, `file-check` |
| Text editing | 25 | `text`, `heading`, `bold`, `italic`, `underline` |
| Charts and data | 19 | `bar-chart`, `line-chart`, `pie-chart`, `donut-chart`, `scatter-chart` |
| Development | 24 | `code`, `braces`, `brackets`, `terminal`, `branch` |
| Communication | 20 | `mail`, `mail-open`, `inbox`, `send`, `message` |
| Commerce and payments | 30 | `cart`, `cart-add`, `cart-remove`, `bag`, `basket` |
| Shipping | 9 | `box`, `boxes`, `package-check`, `package-open`, `return` |
| Time and calendar | 12 | `clock`, `history`, `timer`, `alarm`, `hourglass` |
| Media | 29 | `play`, `pause`, `media-stop`, `skip-next`, `skip-previous` |
| Devices | 19 | `monitor`, `laptop`, `tablet`, `mobile`, `tv` |
| Maps and places | 27 | `location`, `map`, `route`, `compass`, `navigation` |
| Weather and nature | 23 | `sun`, `moon`, `sunrise`, `sunset`, `cloud` |
| Games | 15 | `gamepad`, `joystick`, `dice`, `trophy`, `medal` |
<!-- categories:end -->

## Solid variants

<!-- solids:start -->
17 icons: `bookmark`, `success`, `error`, `warning`, `info`, `help`, `verified`, `star`, `heart`, `thumbs-up`, `thumbs-down`, `bell`, `play`, `pause`, `media-stop`, `location`, `flag`. In the sprite the name ends in `-solid`; in the module the export ends in `SolidIcon`.
<!-- solids:end -->

They have the outline of the line icon, so one replaces the other without a jump. Use them for a state that is on, a rating or a status.

## Aliases and earlier names

`trash` is also found as `delete`. Aliases work on the Icons page, in the editor extension, in `svg()` of `/all` and in the sprite command. The names of 0.2.0 that changed still work everywhere, and are marked as deprecated in the types; `icons.json` lists them in `former`.

## Accessibility

- Beside a text the icon is decorative: `aria-hidden="true" focusable="false"`. `svg()` writes this when there is no `title`.
- An icon alone that means something needs a name: `role="img"` with `aria-label`, or `title` in `svg()`.
- A button with only an icon has its name on the button. Keep a target of 24 by 24 px at least, better 44:

```html
<button class="rl-button rl-icon-button" type="button" aria-label="Add to cart">
  <svg class="rl-icon" data-rl-size="md" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart-add"/></svg>
</button>
```

- The color is the color of the text, in forced colors too. Keep 3:1 against the background.

## Size of the files

<!-- sizes:start -->
| File | gzip |
|---|---:|
| The sprite with every icon | 17,678 B |
| `css/icons.css` | 372 B |
| One icon, `dist/icons/cart.js` | 137 B |
| `svg()`, `dist/render.js`, not minified | 613 B |
| `dist/index.js` whole, before a bundler removes what is not used | 16,681 B |
<!-- sizes:end -->

## Limitations

- Few icons have a solid variant; the list is above.
- Under 16 px the details close up. At 16 px the pairs that differ by a small sign, such as `user-add` and `user-remove`, are the closest.
- `<use>` needs the sprite on the same origin as the page.
- There are no logos or icons of brands.
- Not tested with screen readers.

The grid, the shapes and the checks are in [ICON-DESIGN.md](https://github.com/disgmetidev/ristrel/blob/main/packages/ristrel-icons/ICON-DESIGN.md).

## License

MIT.
