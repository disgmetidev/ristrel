# Icon design

How the icons of `@disgmetidev/ristrel-icons` are drawn. `src/check.js` measures every rule that has a number, and the build stops when one is broken.

The template is `docs/brand/icon-template.svg` in the repository: the grid, the safe area, the key shapes and the axes.

## What makes them one set

- Real circles and arcs, straight lines, and round corners. One line, one width, round ends.
- One idea for each icon, drawn with as few parts as it needs. No decoration and no perspective, except in objects that are only known by it, such as a box.
- Parts that touch or parts with air between them. Nothing almost touches.
- The same object is the same drawing in every icon: the file, the folder, the calendar, the person, the cloud and the message are pieces that others build on.

Version 0.2.0 was made only of horizontal, vertical and 45 degree lines, with octagons for circles. That is gone.

## Grid

| | Units |
|---|---|
| Square | 24 by 24 |
| Margin with no ink | 2 on each side |
| Center of a line | from 3 to 21, with 0.15 of slack for the tip of a curve |
| Center of the drawing | the middle of its box within 1 unit of 12, 12, and the center of its ink within 3 |

`volume-low` keeps the place of `volume`, so the speaker does not move when the level changes. It is the only drawing out of center.

## Key shapes

They give a round, a square and a long drawing the same weight. The numbers are for the center of the line.

| Shape | Size | Outside, with the line |
|---|---|---|
| Circle | radius 9 | 19.5 |
| Square | 16 by 16 | 17.5 |
| Wide | 18 by 14, or 18 by 16 with a header | 19.5 by 15.5 |
| Tall | 14 by 18 | 15.5 by 19.5 |

## Line

The width is 1.5 units, with round ends and joins. 1.5 and 2 were compared over the whole set:

| | 1.5 | 2 |
|---|---:|---:|
| Line at 16, 20 and 24 px | 1, 1.25, 1.5 px | 1.33, 1.67, 2 px |
| Share of the square with ink, mean | 0.162 | 0.217 |
| Icons with a gap under 1 px at 16 px | 38 | 100 |
| Icons with a gap under half a pixel at 16 px | 0 | 21 |

At 16 px a line of 1.5 is one pixel, and no gap of the set closes. `data-rl-stroke="bold"` gives 2 for a page with heavy text.

## Corners and arcs

- Corner of a frame: 3. Corner of a part inside a frame or of a small box: 1.5 or 2. Corner between two lines of an object: 1 or 1.5.
- A corner is sharp only where a line turns alone: arrows, checks, crosses.
- Arcs are parts of circles. A free curve is used where a circle does not give the form: leaf, flame, drop, heart.

## Space

Two parts that do not touch have at least 2.25 units between the centers of their lines, which leaves 0.75 of air, or half a pixel at 16 px. A dot has a radius of 1.25 or 1.5 with its line.

## Weight

The ink of an icon covers between 3 and 30 percent of the square. Under that it is lost beside the others, and over it, it is a blot. A dense object loses details before it gets smaller.

## Two icons are not one

At 16 px, in gray, two icons differ by at least 3 pixels of ink (the sum of the differences of every pixel). Under that they are drawn again, joined with an alias, or one leaves the set. The closest pairs are those with a sign in a corner: `user-add` and `user-remove` at 3.1.

## Solid variants

- Only where a filled icon says something: a state that is on, a rating, a status, a transport button.
- The silhouette is the outline icon with its line, and nothing more. Changing one for the other moves nothing.
- Marks inside, such as a check, are holes, so they show the background.
- The fill is `currentColor`.

## Source

Each category is a text file in `src/set/`, with a line for each icon: name, drawing, tags, aliases and the version that added it. The drawing is written with a few pieces, explained at the top of `src/shapes.js`:

```
search | o 11 11 7; l 16,16 20,20 | query, lookup | find, lens, magnifier | 0.1.0
zoom-in | =search; l 11,8 11,14; l 8,11 14,11 | magnify, larger | | 0.1.0
```

The build writes the path data, checks it and makes the sprite, the files, the module, the types and `icons.json`.

## To add an icon

1. Write its line in the file of its category, with two tags or more.
2. `npm run build -w packages/ristrel-icons`. Read what the checks say.
3. `npm run sheets -w packages/ristrel-icons` draws the contact sheets at 16, 20, 24, 32 and 48 px, light and dark. Look at the icon at 16 px beside its neighbors.
4. `npm test`.

## Names

- What the thing is, in kebab-case: `trash`, not `delete`. The action is an alias.
- A sign comes last: `user-add`, `file-check`, `bell-off`.
- A name that is published stays. If it changes, the old one goes in `src/former.json` and still works.

## Color and access

An icon has no color of its own: line and fill are `currentColor`. A file is decorative as it is (`aria-hidden="true"`); the page gives a name to the ones that mean something alone.

## Origin

Every drawing is made for this set from its description in the source. No drawing was copied or traced from another set. There are no logos or symbols of brands; the Bluetooth sign of 0.2.0 was removed for that reason. That no drawing resembles one of a set that exists is not verified.
