# @disgmetidev/ristrel-icons

231 outline icons for [Ristrel](https://disgmetidev.github.io/ristrel/), and usable without it. Browse them at https://disgmetidev.github.io/ristrel/icons/.

Every icon is drawn on a 24 by 24 grid with a 2 unit stroke, using only horizontal, vertical and 45 degree lines. The color is `currentColor`. There are no runtime dependencies.

## Install

```sh
npm install @disgmetidev/ristrel-icons
```

## Use

Three ways. They draw the same shapes.

### Sprite

Copy `node_modules/@disgmetidev/ristrel-icons/dist/sprite.svg` to a path you serve, and load the CSS once.

```html
<link rel="stylesheet" href="node_modules/@disgmetidev/ristrel-icons/css/icons.css">

<svg class="rl-icon" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>
```

A `<use>` that points to another file works on the same origin only. For a file served from another origin, or opened from disk, put the sprite in the page instead.

### ES module

Each icon is a string of path data. `svg()` returns the markup. Only the icons you import reach the bundle.

```js
import { cartIcon, svg } from '@disgmetidev/ristrel-icons';

button.innerHTML = svg(cartIcon, { size: 20 });
// With a name, for an icon that stands alone:
status.innerHTML = svg(cartIcon, { size: 24, title: 'Cart' });
```

Options: `size` (pixels; leave out to size with CSS), `stroke` (default 2), `title` (accessible name; leave out for a decorative icon), `className`.

### Files

`dist/svg/<name>.svg` are standalone files, also reachable as `@disgmetidev/ristrel-icons/svg/<name>.svg`. They have no width or height; set them in CSS or on the element that holds them.

## CSS

`@disgmetidev/ristrel-icons/css` is one small file.

| Name | Effect |
|---|---|
| `.rl-icon` | Sets size, stroke and the line ends. |
| `data-rl-size="16 \| 20 \| 24 \| 32"` | Icon size in pixels. Default 24. |
| `data-rl-size="text"` | The size of the surrounding text. |
| `--rl-icon-stroke` | Stroke width in grid units. Default 2. The useful range is 1 to 2.5; at 3 the small details close up. |
| `--rl-icon-size` | Any length. |

## Accessibility

- An icon beside text is decorative: `aria-hidden="true" focusable="false"`. The sprite markup above and `svg()` without `title` do this.
- An icon that carries the meaning alone needs a name: `role="img"` and a `<title>`, which `svg()` writes when you pass `title`.
- A button with only an icon needs its name on the button, and a target of at least 24 by 24 px, preferably 44:

```html
<button class="rl-button" type="button" aria-label="Add to cart">
  <svg class="rl-icon" data-rl-size="20" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart-add"/></svg>
</button>
```

- The stroke is `currentColor`, so it follows the text color and the forced colors mode of the system. Keep 3:1 contrast against the background.

## Metadata

`@disgmetidev/ristrel-icons/icons.json` lists every icon with `name`, `category`, `tags`, `aliases`, `since` (the version that added it), `export` (the module name) and `path`.

## Limitations

- Outline only. There are no filled variants.
- The straight-line construction makes round shapes octagons. This is the identity of the set, not a rendering fault.
- `star` is the one icon that uses other angles.
- Below 16 px the details close up. `sun`, `settings` and `calendar` are the tightest at 16 px.
- `<use>` with an external sprite needs the same origin.
- Not tested with screen readers.

The design rules and how originality is kept are in `ICON-DESIGN.md`.

## License

MIT.
