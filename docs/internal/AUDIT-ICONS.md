# Audit of ristrel-icons 0.2.0

Made on 2026-12-24 with the files of 0.2.0, before any change. Measured with `packages/ristrel-icons/src/measure.js` (raster of each icon) and by eye on the sheets in `icons/before/`, one for each category, at 16, 20, 24, 32 and 48 px, light and dark. `icons/before-after.png` has the whole set beside the new one.

## a) The drawings

Measured over 231 icons:

- Ink over the square: 0.038 lowest, 0.223 median, 0.384 highest. Ten times between the lightest and the heaviest.
- 15 icons are the same octagon with a mark inside.
- The box is more than 1 unit from the center in `minimize`, `comments`, `crown`, `ranking`, `cloud`, `cloud-upload`, `cloud-download` and `moon`.
- The ink is more than 1.5 units from the center in about 46 icons. The worst: `minimize` 7.0, `bar-chart` 4.0, `line-chart` 3.8, `user-remove` 3.5, `flag` 3.4, `download` 3.1.
- A gap under 3 units, the rule of its own ICON-DESIGN.md, in `gamepad` 0.7, `language` 0.7, `bug` 0.7, `camera` 1.0, `toggle` 1.4, `check-double` 1.4, `sword` 1.4, `card-check` 2.0 and `calendar-check` 2.0.

By eye:

- Crude: `moon`, `bolt`, `puzzle`, `language`, `life`, `mana`, `refund`, `address`, `tracking`, `map`, `attach`, `visible`, `hidden`, `contrast`, `settings`, `plane`.
- Confused with another: `success`, `verified`, `stop` and `pending` (one octagon); `checkbox`, `media-stop` and `puzzle` (one square); `megaphone` and `volume`; `send` is a plain diagonal arrow; `warning` is a diamond.
- Heavy: `phone`, `tools`. `minimize` is a line at the bottom.
- Lose their detail at 16 px: `sun`, `settings`, `calendar`, `drag-handle`, `toggle`, `life`, `mana`.

## b) Duplicates, names and words

- The same drawing: `success` and `verified`.
- Cosine of 0.95 or more at 16 px: `lock` and `unlock` 0.99, `coin` and `target` 0.98, `discount` and `error` 0.97, `cart-add` and `cart-remove`, `at-sign` and `target`, `stop` and `pending`, `zoom-in` and `zoom-out` 0.96, `calendar` and `calendar-check`, `user-add` and `user-remove`, `truck` and `delivery-clock`, `checkbox` and `puzzle` 0.95.
- In a category where nobody looks: `message` in account; `bookmark`, `save` and `clock` in forms; `share` and `printer` in files; `timer`, `flag` and `hourglass` in games; `sun`, `moon` and `cloud` in tools; `globe`, `plane` and `location` in shipping.
- One tag only: `compare`, `at-sign`, `paste`, `unlink`. No alias: 27.
- `bluetooth` is a registered trademark.

## c) How it was built

`src/catalog.json` had the words and `src/icons/*.svg` the drawings. `icons.json` had name, category, tags, aliases, since, export, path and, on one icon, filled. The module had one constant for each icon and `svg()`. The types had one constant each and no union of names.

## d) Sizes

| | 0.2.0 | 0.3.0 |
|---|---:|---:|
| Icons | 231 | 420 and 17 solid |
| Sprite, raw and gzip | 48,643 and 5,528 B | 120,269 and 17,678 B |
| Module, raw and gzip | 18,659 and 5,725 B | 70,382 and 16,681 B |
| Path data, mean | 45 characters | 120 characters |
| One icon and `svg()` in a bundle, minified and gzip | 684 and 456 B | 962 and 527 B |
| One icon from its own file, the same | not possible | 310 and 157 B |

One import did not bring the whole set in 0.2.0 either.

## e) The page

At 375, 768 and 1440 px, light and dark:

- The side margin was right, 16, 32 and 160 px, and nothing scrolled sideways: 0.9.0 had fixed it.
- It had search with `/`, categories, a panel, copy of name, HTML and SVG, download, arrows in the grid, links by hash and an empty state.
- It did not have: size and stroke for the grid (only inside the panel), the icon at several sizes, the import of the module, the inline form with `rl-icon`, how to use the icons, the matched word marked.
- At 375 px the sheet took 65% of the window with its buttons under the fold. At 1440 by 900 the last buttons of the panel were cut and it scrolled inside.

## f) README and package.json

Five keywords, no `style`, `jsdelivr` or `unpkg`, no badges, no picture, no CDN and no framework examples.

## g) Tests

`scripts/validate.mjs` checked angles, whole numbers and equal drawings. No test measured the gap, the center, the weight or how alike two icons are, and none compiled the types.

## h) With the core

`rl-icon` was the same in both packages by hand, with no test that said so. The masks of the menu and of the theme button were checked against the icon files. Solid icons did not exist, except one with an attribute the class did not know.

## Gaps, by impact

1. The drawings: octagons, crude forms and icons that are confused.
2. Coverage: directions, text, weather, development, charts and devices.
3. Solid variants.
4. The page: controls for the grid, all the forms to copy, how to use.
5. One file for each icon, names as types, find by name.
6. Tests that measure the drawing.
7. README, keywords and CDN fields.
8. A sprite with only what is used.

## The passes of the new set

Every category was drawn, rendered in a sheet like those in `icons/after/`, looked at and corrected, at least twice.

| Pass | What was wrong and was drawn again |
|---|---|
| First, all categories | `filter`, `eye-off`, `layers`, `brush`, the legs of `bug`, `flask`, the flaps of `mail`, `basket`, `coupon`, `euro`, `shuffle`, `keyboard`, `calculator`, `wifi`, `wifi-off`, `plane`, `utensils`, the clouds, `rainbow`, `tree`, `mountain`, `bolt`, `sword`, `laptop`, `gamepad` |
| Second, all categories | `fast-forward`, `tornado`, the sign of `refund` and `currency-exchange`, `delivery-clock`, `calendar-clock`, `signal`, the dots of `more-horizontal`, `more-vertical` and `drag-handle`, the teeth of `settings` |
| Third, by measure | `lock` and `unlock` differed by 2.3 pixels: the shackle of `unlock` is at the side. `file-text` and `invoice` by 2.8: `invoice` has a box for the total |
| Third, solid | `flag` was not filled; the silhouettes of `bell` and `thumbs-up` had a line inside |

The closest pairs that stay, in pixels at 16 px: `user-add` and `user-remove` 3.1, `folder-add` and `folder-remove` 3.3, `circle-minus` and `pending` 3.5, `file-add` and `file-download` 3.5, `zoom-in` and `zoom-out` 3.7. Limit: 3.

## Not verified

- That no drawing resembles one of another set.
- Legibility on screens other than the one used, in Edge.
- Screen readers.
