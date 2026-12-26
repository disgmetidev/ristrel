# Stage

Free composition with attributes: blocks in any cell and over each other, bands with a cut edge, type as wide as the page, shapes, and grids of uneven blocks. In `ristrel-stage.min.css`.

Example: [stage.html](../examples/stage.html).

## Anatomy

`rl-stage` has twelve columns. There are two ways to place its children.

A template: `data-rl-areas` on the stage and `data-rl-area` on up to four children, `title`, `media`, `text` and `aside`. With a size in front, `md:poster`, the template starts at that width and under it the parts are one under the other in the order of the markup.

```html
<div class="rl-stage" data-rl-areas="md:poster">
  <h2 class="rl-mega" data-rl-area="title" data-rl-layer="2">Tall order</h2>
  <div class="rl-ratio" data-rl-area="media" data-rl-ratio="3x2">
    <div class="rl-placeholder" role="img" aria-label="Placeholder for the cover"></div>
  </div>
  <p data-rl-area="text">The title is over the picture.</p>
</div>
```

By hand: `data-rl-cols="12"` on the stage, and on each child its width, its first column and its row. Two children with the same row are over each other, so each one needs its own `data-rl-start` and `data-rl-row`.

```html
<div class="rl-stage" data-rl-cols="12">
  <div class="rl-placeholder rl-mask" data-rl-mask="arch" data-rl-span="12 md:5" data-rl-start="md:1" data-rl-row="md:1" role="img" aria-label="Placeholder for a door"></div>
  <div class="rl-surface" data-rl-span="12 md:6" data-rl-start="md:5" data-rl-row="md:1" data-rl-layer="2" data-rl-offset="down-8"><p>Over the picture, one step lower.</p></div>
</div>
```

The other blocks of the file need no stage: `rl-mega`, `rl-mask`, `rl-bento`, `rl-masonry`, `rl-stack-cards` and `rl-hscroll`. `rl-marquee` and `rl-case` have pages of their own.

## Variants

- `data-rl-areas`: `poster` is a title over a picture, `split` is five columns beside seven, `corner` puts the text at the foot of a wide picture and `stairs` goes down in steps. Each with `md:` or `lg:`.
- `data-rl-row` and `data-rl-rows` on a child: its row, 1 to 6, and how many rows it takes, 2 to 4.
- `data-rl-layer="1"` to `"5"`: which block is on top.
- `data-rl-offset`: moves a block by a step of the spacing scale without moving the others: `up`, `down`, `start` or `end` with the step `4`, `8` or `24`, as in `up-8` or `up-8 end-4`.
- `data-rl-bleed`: the block reaches both edges of the window; `start` or `end` for one.
- `data-rl-cut` on an `rl-band`: `diagonal`, `diagonal-down`, `curve` or `teeth`, the shape of its lower edge. The next band shows under it.
- `data-rl-tint="1"` to `"4"` on a band or a block: one of four grounds of the look, with an ink that reads on all of them.
- `rl-mega`: type that grows with its container. `data-rl-fit` takes the number of characters of the longest line and makes the line as wide as the container.
- `rl-outline-text` on a `span`: only the outline of the letters.
- `rl-mask` with `data-rl-mask`: `circle`, `arch`, `blob`, `pill` or `ring`.
- `rl-bento` with `data-rl-cell` on each child: `large`, `wide`, `small` or `full`.
- `rl-masonry`: columns of items of different height. `rl-stack-cards`: cards that stay while the next one covers them. `rl-hscroll`: a section read sideways.

## States

None.

## Properties

Set on any ancestor: `--rl-cut-size`, `--rl-mega-*`, `--rl-tint-1` to `--rl-tint-4` and `--rl-hscroll-item`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-*`, `gutter`, `measure-page`, `font-heading`, `radius-large`, `radius-pill`.

## Accessibility

- What is over what is only for the eye. A screen reader and the keyboard follow the markup, so write the blocks in the order they should be read.
- Text over a picture has no contrast of its own. Give the block a ground, as the surface in the example, or use an [overlay](overlay.md) with a scrim.
- A shape with no picture is decoration: `aria-hidden="true"`. A placeholder keeps `role="img"` and an `aria-label`.
- A cut band keeps its text and the ring of the focus inside the cut.
- `rl-hscroll` needs `role="region"`, a name and `tabindex="0"`, or the keyboard cannot scroll it. `ristrel check` warns when one is missing.
- In forced colors the outlined text is filled.

## Keyboard

The arrow keys scroll an `rl-hscroll` that has the focus. With the focus inside one of the `rl-stack-cards` they become a plain list, so no card covers the control in use.

## Limitations

- The templates are four and their names are fixed. A place of your own is written with the span, the start and the row of each child.
- `data-rl-fit` counts with a ratio of 0.6 em for each character. A narrow face leaves up to a fifth of the line free: set `--rl-mega-ratio`.
- A tooltip or a popover without `popover` inside a cut band is cut too.
- `rl-masonry` reads down each column, not across.

## Related

The recipes use this file with no CSS of their own: [Studio](../recipes/studio.html), [Scrollstory](../recipes/scrollstory.html).

[Marquee](marquee.md), [case study](case-study.md), [scroll motion](scroll-motion.md), [layout](layout.md), [a container for another renderer](../site/external-canvas.md).
