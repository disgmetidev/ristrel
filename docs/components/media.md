# Media

Images and video shrink with their box and keep their proportions; `figure` and `figcaption` have base styles; `rl-ratio` fixes the shape of a box.

Example: [media.html](../examples/media.html).

## Anatomy

`img` and `video` are styled by the base styles, with no class. `figure` holds the picture and its `figcaption`. `rl-ratio` wraps one `img`, `video`, `iframe` or `svg` and crops it to the ratio.

```html fragment
<div class="rl-ratio" data-rl-ratio="4x3">
  <img src="yard.jpg" width="640" height="480" alt="North yard">
</div>
```

## Variants

`data-rl-ratio` on `rl-ratio`: `1x1`, `4x3`, `16x9` (the default), `21x9`, and in the [primitives](primitives.md) file `3x2`, `5x4`, `2x1` and four upright ones. Another shape: set `--rl-ratio` to a ratio such as `7 / 5`.

## States

None.

## Properties

Set on any ancestor: `--rl-figure-*`, `--rl-caption-*`, `--rl-ratio`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-2`, `text-sm`, `ink-soft`.

## Accessibility

Every `img` needs `alt`; an empty `alt` says the picture is decoration. Write the width and height attributes so the page does not move when the image loads.

For a photograph, serve WebP, give two widths in `srcset`, say in `sizes` how wide the picture is drawn (a picture in a third of the page is not `100vw`), and add `loading="lazy"` to every picture below the first screen but never to the first one. The recipes do this on every picture: the store page went from 831 KB to 490 KB transferred when `sizes` matched the layout.

## Keyboard

None.

## Limitations

`rl-ratio` crops the content with `object-fit: cover`; the edges of the picture can be lost. There is no styling for `picture` sources, galleries or captions placed beside the picture.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Blog](../recipes/blog.html), [Conference](../recipes/conference.html), [Cooking](../recipes/cooking.html), [Courses](../recipes/courses.html). Copy the page that is closest to yours and change its content.

[Helper classes](helper-classes.md), [layout](layout.md), [utilities](utilities.md).
