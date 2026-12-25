# Changelog

## 0.3.0

Every icon is drawn again, with circles and curves, and the set grows from 231 to 420.

### Visual changes

- Change: real circles, arcs and round corners. The rule of only horizontal, vertical and 45 degree lines is gone.
- Change: the line is 1.5 units with round ends. It was 2 with flat ends. For the earlier weight, set `--rl-icon-stroke: 2` or `data-rl-stroke="bold"`.

### Added

- New: 192 icons, in 17 categories: directions, text editing, weather, development, charts, devices and more.
- New: 17 solid variants, such as `star-solid` and `success-solid`. The module has them as `starSolidIcon`.
- New: `@disgmetidev/ristrel-icons/icons/<name>`, one file for each icon, and `/all`, with `svg()` by name or alias.
- New: the types `IconName`, `SolidIconName`, `IconAlias` and `IconCategory`.
- New: `data-rl-size="sm"`, `md`, `lg` and `xl`, and `data-rl-stroke="thin"` and `bold`.
- New: the command `ristrel-icons sprite`, which writes a sprite with only the icons a project uses.
- New: `variants` and `former` in `icons.json`, and every icon has two tags or more.

### Changed names

These names still work, and are marked as deprecated in the types: `star-filled` is `star-solid`, `favorite` is `heart`, `visible` is `eye`, `hidden` is `eye-off`, `profile` is `user-circle`, `address` is `contacts`, `life` is `heart-pulse`, `mana` is `potion`, `sale` is `discount`, `card` is `credit-card`, `offline` is `cloud-off`, `tools` is `wrench`, `screen` is `monitor`.

### Removed

- `bluetooth`, because its sign is a registered trademark.
- The option `filled` of `svg()`. A solid icon carries its own fill.
- `starFilledIcon` is an object and not a string. `svg(starFilledIcon)` works as before.

## 0.2.0

- New icon `star-filled` (231 icons): the drawing of `star` with its shape filled by the text color. It is the first icon with a fill. `icons.json` marks it `"filled": true`, the sprite fills its path, and `svg(path, { filled: true })` writes the same markup. For a rating, a review score or a favorite that is switched on.
- The validator allows a fill only for the names listed in `scripts/validate.mjs`, and only `currentColor` on the path.

## 0.1.0

First release.

- 230 icons in 11 categories, drawn for Ristrel: 24 by 24 grid, outline only, horizontal, vertical and 45 degree lines.
- Individual SVG files, one sprite, an ES module with one export per icon, and `icons.json` with name, category, tags and aliases.
- `css/icons.css`: the `rl-icon` class, four sizes (16, 20, 24, 32) and `--rl-icon-stroke`.
- `star` is the only icon that uses other angles; see ICON-DESIGN.md.
