# Icon design

Rules for every icon in `@disgmetidev/ristrel-icons`. The script `scripts/validate.mjs` checks the ones that can be checked.
Status: all 231 icons are drawn and the style is approved.

## Construction

Every segment of every icon is horizontal, vertical or at 45 degrees. There are no curves and no other angles. A round form,
such as a lens, a clock face or a status badge, is an octagon: 45 degree cuts on a square. This is the identity of the set.
It follows the square mark of Ristrel and the near-straight edges of the components.

- Grid: 24 by 24, `viewBox="0 0 24 24"`, no `width` or `height`.
- Coordinates: whole numbers only. With a stroke of 2 a line on a whole number covers whole pixels at 24 px.
- Safe area: the center line of every stroke lies between 3 and 21 on both axes, so the drawing keeps a margin of 2 inside the box.
- Stroke: 2 units by default, `stroke-linecap="butt"`, `stroke-linejoin="miter"`, `stroke-miterlimit="4"`. Outline only; no fills, with one exception: `star-filled` (0.2.0), the drawing of `star` with `fill="currentColor"` on its path, so that a rating can show a full star next to an empty one.
- Octagon: a box of 16 or 18 units with cuts of 3 to 6 units. Cuts and flat sides are whole numbers; the octagon is not regular.
- Details: a gap between two strokes is at least 3 units, and a mark such as a dot is at least 2 by 2 units. Smaller details
  turn to grey at 16 px, where 1 unit is 0.67 px.
- Optical weight: the main form fills 16 to 18 units of the box, a container has an interior of 12 units or more, and one icon
  holds at most 3 separate strokes inside its main form. Icons of one family (frames, documents, containers) share the same
  outer size and the same corner cuts.
- Files: one `<path d="...">` per shape, using only `M L H V Z` in absolute form. No ids, classes, styles, colors, sizes,
  transforms, scripts or links. The source file is exactly the wrapper below around its paths.

```
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" aria-hidden="true" focusable="false">
  <path d="..."/>
</svg>
```

Why straight lines: they need no curve commands, so the files are small (231 icons: 280 bytes on average, 353 at most,
wrapper included), and every point sits on the pixel grid at 24 px and at 48 px. The cost is that some forms are less
familiar. A five-point star has angles of 72 degrees and cannot be drawn under this rule (see Exceptions).

## Exceptions

None yet. `star` (rating) is the only planned icon that needs one: it would be drawn with free angles on whole-number
coordinates and marked in the metadata. Decision pending in phase A.

## Color, stroke and size

The icon has no color of its own; the stroke is `currentColor`. Stroke width and size are custom properties on the element or
on any ancestor, so a page or a component can change them without touching the file.

| Property | Default | Notes |
|---|---|---|
| `--rl-icon-size` | `1.5rem` | Set by `data-rl-size`: `16`, `20`, `24`, `32`, or `text` for `1em` |
| `--rl-icon-stroke` | `2` | Units of the 24 box. 1 to 2.5 keeps the forms open; at 3 small details close up |

The stroke scales with the size. At 16 px a stroke of 2 is 1.33 px; at 32 px it is 2.67 px. A project that wants a constant
pixel stroke sets `--rl-icon-stroke` from the size (for example 1.5 at 32 px).

## Legibility

Each icon is checked at 16, 20, 24 and 32 px in light and dark, and at 16 px enlarged without smoothing
(`scripts/preview.mjs`). An icon that does not read at 16 px is redrawn or listed here.

Readable at 16 px with a note, phase A:

- `drag-handle`, `more-horizontal`, `more-vertical`, `toggle`, `life` and `mana`: the dots and the stepped edges are the smallest marks of the set and look soft at 16 px. They stay readable; use 20 px where the icon alone carries the meaning.
- `sun`: the diagonal rays are 2 units long and blur to dots. The sun still reads as a ring with a halo.
- `settings`: the center octagon is 6 units wide and closes up. Use it at 20 px or more where the hole matters.
- `calendar`: the two date marks blur into one bar. Use it at 20 px or more where the marks matter.

## Accessibility

- Icons are decorative by default: `aria-hidden="true"` and `focusable="false"`.
- An icon that carries meaning alone gets `role="img"` and an accessible name (`aria-label` or a `<title>`). In the module API
  the `title` option does this.
- A button that holds only an icon uses `rl-button`, has an `aria-label`, and keeps a touch area of at least 24 by 24 CSS px,
  44 by 44 where there is room. The component already sets the height; the icon never sets the target size.
- An icon that carries meaning keeps 3:1 against its background. The color comes from the text, so the pairs that the
  site and the library already check apply.
- Forced colors: the stroke is `currentColor`, which the browser maps to the system text color. The icon needs no rule.
- No screen reader has been used on the set (see NOT verified).

## Naming and metadata

Names are English, kebab-case and stable. Renaming an icon after release is a breaking change; an alias is not.
`src/catalog.json` lists every planned icon with category, aliases and tags. It is the only hand-written metadata. `icons.json`,
the site page, the search index and the extension data are generated from it and from the SVG files.

## Originality and license

Every drawing is made for Ristrel, from coordinates, under the construction rule above. How that is kept:

- No icon was copied, traced, converted or redrawn from another set, and no other set was open while drawing. The common
  metaphors (cart, magnifier, gear, envelope, trophy) are drawn from the rule, not from a model.
- The set has a rule that other sets do not follow (only horizontal, vertical and 45 degree segments), so a drawing that
  breaks the rule is not one of ours. `validate.mjs` fails on any other angle.
- `validate.mjs` fails on two icons with the same drawing.
- No brand logos: no social network, store, payment provider or platform. Game icons are generic objects (gamepad, dice,
  trophy, sword, gem, chest). No character, item or symbol of a franchise.
- The files contain no text, no fonts and no embedded images.

Checks that a tool cannot make, listed in NOT verified: that no drawing resembles a drawing in a set the author has not seen.
License: MIT, like the rest of the repository.

## NOT verified

- No screen reader, no touch device and no forced-colors screen has been used on the icons.
- Resemblance to other sets is not checked by any tool. The only guarantee is how the icons were made.
- Legibility at 16 px was judged by eye on one screen and one browser (Edge).
