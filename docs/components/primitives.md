# Primitives

Display type, a full-width band, a centered column, rounder controls and portrait pictures, in a file of their own.

Example: [primitives.html](../examples/primitives.html).

## Anatomy

`ristrel-primitives.min.css` is imported after the main stylesheet. The main stylesheet does not contain it and does not change when it is left out.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/primitives.css';

.hero { --rl-band-padding: var(--rl-space-8); }
```

`rl-band` is a section that spans the window. Its content lines up with an `rl-page` of the same width, so a band can carry its own background and the text stays in the column.

```html fragment
<section class="rl-band">
  <h1 class="rl-display">Timber, cut to order</h1>
  <p class="rl-lead">Oak, pine and ash from three yards.</p>
</section>
```

`rl-avatar` is a round box for a person: initials in a `span`, or a photograph in an `img`, which is cropped to the circle. It is 3rem wide by default, the large control size. `rl-rule` is a thin line for an `hr`: the reset removes the border of `hr`, so a bare `hr` draws nothing. `rl-quote` is a block quote at the lead size, without the indent the browser gives it. `rl-display` is a large heading and `rl-lead` is the paragraph under it. `rl-center` narrows a block to the measure of prose and centers it.

## Variants

- `data-rl-size="small"` on `rl-band`: less vertical padding.
- `data-rl-width="wide"` or `"narrow"` on `rl-page` or `rl-band`: a wider or narrower column.
- `data-rl-shape="large"` or `"pill"` on any element: its buttons and fields take a larger radius. A text area keeps the large radius under `pill`.
- `data-rl-align="start"` or `"end"` on `rl-row` or `rl-grid`: items align to the start or the end of the cross axis, so a button lines up with the bottom of a field.
- `data-rl-fill="plane"` on `rl-band`: the band takes the plane color, a quiet tone against the ground. For a dark band, put `data-rl-theme="dark"` on the band.
- `data-rl-anchor="end"` on a child of `rl-stack`: the child goes to the bottom of the stack when the stack is taller than its content. In an `rl-grid` the items are as tall as the tallest one, so a button with this attribute lines up with the buttons of its neighbours.
- `data-rl-size="small"` or `"large"` on `rl-avatar`: the small control size (2rem), or one and a half times the large one (4.5rem).
- `data-rl-orphan="span"` on `rl-grid`: while the window is under 31rem wide, an odd last item takes both columns, so no item stands alone in a row. It assumes a grid that fills the page column with `--rl-grid-column-min: 9rem`, which has two columns at that width; it reads the window, not the grid, so a grid inside a narrower box needs a rule of its own.
- `data-rl-ratio` on `rl-ratio`: `3x2`, `5x4`, `2x1`, `3x4`, `4x5`, `2x3` and `9x16`, besides the shapes of the main stylesheet.

## States

None. These pieces do not respond to the pointer or the keyboard.

## Properties

Set on any ancestor: `--rl-band-*` (`--rl-band-bg` for the plane fill), `--rl-center-width`, `--rl-display-*`, `--rl-lead-size`, `--rl-quote-size`, `--rl-rule-width`, `--rl-rule-color`, `--rl-avatar-size` and `--rl-avatar-bg`. The scales are `--rl-text-display`, `--rl-text-lead`, `--rl-space-12`, `--rl-space-24`, `--rl-space-band`, `--rl-measure-wide`, `--rl-measure-narrow`, `--rl-radius-large` and `--rl-radius-pill`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-8`, `measure-page`, `measure-prose`, `leading-tight`, `radius-field`, `radius-button`, `ink-soft`.

## Accessibility

A band is a plain `section`: name it with `aria-labelledby` when it has a heading. `rl-display` changes only the look of a heading, so choose the heading level by the structure of the page. Text over a picture is not covered here: nothing in this file puts text on an image.

## Keyboard

None.

## Limitations

The display size is fluid between 2.25rem and 4.25rem and follows the width of the window, not of the band. A band is a container, so `rl-section` inside it reads the band's width. `data-rl-shape="pill"` rounds every button and field inside the element, including a select. `rl-band` does not set a background: use a utility or `data-rl-theme`.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Blog](../recipes/blog.html), [Conference](../recipes/conference.html), [News](../recipes/news.html). Copy the page that is closest to yours and change its content.

[Layout](layout.md), [media](media.md), [utilities](utilities.md).
