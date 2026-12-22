# Changelog

## 0.2.0

- New icon `star-filled` (231 icons): the drawing of `star` with its shape filled by the text color. It is the first icon with a fill. `icons.json` marks it `"filled": true`, the sprite fills its path, and `svg(path, { filled: true })` writes the same markup. For a rating, a review score or a favorite that is switched on.
- The validator allows a fill only for the names listed in `scripts/validate.mjs`, and only `currentColor` on the path.

## 0.1.0

First release.

- 230 icons in 11 categories, drawn for Ristrel: 24 by 24 grid, outline only, horizontal, vertical and 45 degree lines.
- Individual SVG files, one sprite, an ES module with one export per icon, and `icons.json` with name, category, tags and aliases.
- `css/icons.css`: the `rl-icon` class, four sizes (16, 20, 24, 32) and `--rl-icon-stroke`.
- `star` is the only icon that uses other angles; see ICON-DESIGN.md.
