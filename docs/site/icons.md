# Using icons

{{count}} icons for Ristrel in the package `@disgmetidev/ristrel-icons`. They are plain SVG, drawn on a 24 by 24 grid with a 2 unit stroke and the color of the text. Browse and copy them on the [Icons](@icons) page.

## Install

```sh
npm install @disgmetidev/ristrel-icons
```

The package has no dependencies and does not need the Ristrel core. Load the small stylesheet once:

```html
<link rel="stylesheet" href="node_modules/@disgmetidev/ristrel-icons/css/icons.css">
```

It is {{cssGzip}} B gzip. It sets one class, `rl-icon`, and the properties below. A page that loads `ristrel-all.min.css` or `ristrel-labels.min.css` has that class already and does not need it.

## Three ways to use them

All three draw the same shapes. Choose by how your project serves files.

### Sprite

One file, {{spriteGzip}} B gzip for all {{count}} icons ({{sprite}} B raw). The browser caches it once and every page that uses an icon draws it from there. Copy `dist/sprite.svg` to a folder you serve, then point `use` at the icon name:

```html
<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>
```

The sprite must come from the same origin as the page, and it does not work from a page opened from disk. In those cases use the module or inline SVG.

### ES module

Each icon is a string of path data, and `svg()` turns it into markup. A bundler keeps only the icons you import.

```js
import { cartIcon, svg } from '@disgmetidev/ristrel-icons';

button.innerHTML = svg(cartIcon, { size: 20 });
status.innerHTML = svg(cartIcon, { size: 24, stroke: 1.5, title: 'Cart' });
```

`size` is in pixels, `stroke` in grid units, `title` is the accessible name, and `className` is added to the element. Every export is the icon name in camel case followed by `Icon`, so `arrow-right` is `arrowRightIcon`.

### Inline SVG

Copy the file from `dist/svg/` or from the Icons page into your markup. It needs no stylesheet, because the attributes are on the element:

```html
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" aria-hidden="true" focusable="false"><path d="M12 4V20 M4 12H20"/></svg>
```

## Size

The size comes from `data-rl-size`, in pixels: 16, 20, 24 and 32. The default is 24. `text` takes the size of the text around the icon.

@@sizes@@

```html
<svg class="rl-icon" data-rl-size="16" width="16" height="16" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="20" width="20" height="20" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="24" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="32" width="32" height="32" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
```

The `width` and `height` attributes are the size before the stylesheet loads. The class overrides them. For another size, set `--rl-icon-size` to any length.

## Stroke

The stroke width is `--rl-icon-stroke`, in grid units. The default is 2. At 1 and 1.5 the icons are lighter, which suits large sizes. At 2.5 they are heavier. At 3 the small details close up, so do not go past 2.5.

@@strokes@@

```css
.light-icons { --rl-icon-stroke: 1.5; }
```

## Color

The stroke is `currentColor`, so an icon takes the text color of its parent and follows the color mode. Set `color` on the icon or on any ancestor. Keep at least 3:1 contrast against the background for an icon that carries meaning.

## Accessibility

- An icon beside a label is decoration. Hide it from assistive technology with `aria-hidden="true"` and `focusable="false"`. Every example on this page does.
- An icon that stands alone and carries meaning needs a name: `role="img"` and a `title`. The module writes both when you pass `title`.
- A button with only an icon takes its name from the button, with `aria-label`, and the icon stays hidden. The target should be at least 24 by 24 pixels, and 44 is better. A default `rl-button` is {{controlMedium}} px tall and `data-rl-size="large"` makes it {{controlLarge}} px, so use the large one when 44 is the goal.
- Do not use an icon as the only difference between two states. Add text, or a change in shape the user can name.

### Icon in a button

@@button@@

```html
<button class="rl-button" type="button" aria-label="Add to cart">
  <svg class="rl-icon" data-rl-size="20" width="20" height="20" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart-add"/></svg>
</button>
```

### Icon beside text

@@text@@

```html
<p class="rl-icon-sample"><svg class="rl-icon" data-rl-size="text" width="16" height="16" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg> Delivery in two days</p>
```

## Limitations

- Outline only. There are no filled versions.
- Round shapes are octagons. The set is built from horizontal, vertical and 45 degree lines, and `star` is the only icon that breaks that rule.
- Under 16 px the details close up. `sun`, `settings` and `calendar` are the tightest at 16 px.
- An icon from an external sprite needs the same origin as the page.
- The icons have not been tested with a screen reader. The markup follows the rules above, which is not the same as having tried it.
