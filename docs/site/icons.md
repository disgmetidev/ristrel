# Using icons

{{count}} icons for Ristrel in the package `@disgmetidev/ristrel-icons`. They are plain SVG, drawn on a 24 by 24 grid with a 1.5 unit line, round ends and the color of the text. {{solids}} of them have a solid variant too. Browse and copy them on the [Icons](@icons) page.

## Install

```sh
npm install @disgmetidev/ristrel-icons
```

The package has no dependencies and does not need the Ristrel core. Load the small stylesheet once:

```html
<link rel="stylesheet" href="node_modules/@disgmetidev/ristrel-icons/css/icons.css">
```

It is {{cssGzip}} B gzip. It sets one class, `rl-icon`, and the properties below. A page that loads `ristrel-all.min.css` or `ristrel-labels.min.css` has that class already and does not need it.

## Ways to use them

All of them draw the same shapes. Choose by how your project serves files.

### Sprite

One file, {{spriteGzip}} B gzip for all {{count}} icons ({{sprite}} B raw). The browser caches it once and every page that uses an icon draws it from there. Copy `dist/sprite.svg` to a folder you serve, then point `use` at the icon name:

```html
<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart"/></svg>
```

The sprite must come from the same origin as the page, and it does not work from a page opened from disk. In those cases use the module or inline SVG.

A sprite with only the icons of your pages is smaller. The command of the package reads the names after `.svg#` in HTML, CSS and script files, and `--icons` adds names by hand:

```sh
npx @disgmetidev/ristrel-icons sprite src --icons menu,close --out public/sprite.svg
```

### ES module

Each outline icon is a string of path data, and `svg()` turns it into markup. A bundler keeps only the icons you import. A solid variant is a small object and `svg()` takes it the same way.

```js
import { cartIcon, starSolidIcon, svg } from '@disgmetidev/ristrel-icons';

button.innerHTML = svg(cartIcon, { size: 20 });
status.innerHTML = svg(starSolidIcon, { size: 24, title: 'Favorite' });
```

`size` is in pixels, `stroke` in grid units, `title` is the accessible name, and `className` is added to the element. Every export is the icon name in camel case followed by `Icon`, so `arrow-right` is `arrowRightIcon`. The type `IconName` is the union of the names.

There is also one file for each icon, for a tool that does not remove unused code: `@disgmetidev/ristrel-icons/icons/cart`. When the name is only known at run time, `@disgmetidev/ristrel-icons/all` has `svg('cart', options)`, which takes names and aliases and loads the whole set.

### Inline SVG

Copy the file from `dist/svg/` or from the Icons page into your markup. It needs no stylesheet, because the attributes are on the element:

```html
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 5V19M5 12H19"/></svg>
```

## Size

The size comes from `data-rl-size`: `sm`, `md`, `lg` and `xl` are 16, 20, 24 and 32 px, and the numbers work too. The default is 24. `text` takes the size of the text around the icon.

@@sizes@@

```html
<svg class="rl-icon" data-rl-size="sm" width="16" height="16" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="md" width="20" height="20" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="lg" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
<svg class="rl-icon" data-rl-size="xl" width="32" height="32" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
```

The `width` and `height` attributes are the size before the stylesheet loads. The class overrides them. For another size, set `--rl-icon-size` to any length.

## Stroke

The line is 1.5 units of the grid. `data-rl-stroke="thin"` is 1 and `data-rl-stroke="bold"` is 2, and `--rl-icon-stroke` takes any number.

@@strokes@@

```html
<svg class="rl-icon" data-rl-stroke="bold" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg>
```

```css
.light-icons { --rl-icon-stroke: 1.25; }
```

The drawings are made for a line of 1 to 2. Above 2 the small details close up. A solid icon has no line, so the stroke does not change it.

## Solid variants

{{solids}} icons have a second drawing filled with the color of the text, for a state that is on, a rating or a status. In the sprite its name ends in `-solid`; in the module the export ends in `SolidIcon`.

@@solids@@

```html
<svg class="rl-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="/sprite.svg#star-solid"/></svg>
```

## Names, aliases and earlier names

An icon has one name. An alias, such as `delete` for `trash`, finds it on the Icons page, in the editor, in `svg()` of `@disgmetidev/ristrel-icons/all` and in the sprite command. The sprite and the module exports have only the real names.

The names of version 0.2.0 that changed, such as `visible` and `star-filled`, still work in the sprite, in the module and as SVG files. `icons.json` lists them in `former`.

## Color

The line and the fill are `currentColor`, so an icon takes the text color of its parent and follows the color mode. Set `color` on the icon or on any ancestor. Keep at least 3:1 contrast against the background for an icon that carries meaning.

## Accessibility

- An icon beside a label is decoration. Hide it from assistive technology with `aria-hidden="true"` and `focusable="false"`. Every example on this page does.
- An icon that stands alone and carries meaning needs a name: `role="img"` with an `aria-label`, or a `title` element. The module writes the title when you pass `title`.
- A button with only an icon takes its name from the button, with `aria-label`, and the icon stays hidden. The target should be at least 24 by 24 pixels, and 44 is better. A default `rl-button` is {{controlMedium}} px tall and `data-rl-size="large"` makes it {{controlLarge}} px, so use the large one when 44 is the goal.
- Do not use an icon as the only difference between two states. Add text, or a change in shape the user can name.

### Icon in a button

@@button@@

```html
<button class="rl-button" type="button" aria-label="Add to cart">
  <svg class="rl-icon" data-rl-size="md" width="20" height="20" aria-hidden="true" focusable="false"><use href="/sprite.svg#cart-add"/></svg>
</button>
```

### Icon beside text

@@text@@

```html
<p class="rl-icon-sample"><svg class="rl-icon" data-rl-size="text" width="16" height="16" aria-hidden="true" focusable="false"><use href="/sprite.svg#truck"/></svg> Delivery in two days</p>
```

## Limitations

- Only {{solids}} icons have a solid variant.
- Under 16 px the details close up. At 16 px the pairs that differ by a small sign, such as `user-add` and `user-remove`, are the closest; do not use them as the only difference between two controls.
- There are no logos or icons of brands.
- An icon from an external sprite needs the same origin as the page.
- The icons have not been tested with a screen reader. The markup follows the rules above, which is not the same as having tried it.
