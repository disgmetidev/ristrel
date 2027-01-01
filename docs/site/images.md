# Images

`img` and `video` have base styles and need no class. They never grow wider than the box that holds them and keep their proportions when they shrink.

## Responsive by default

```html
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23dfe6e8'/%3E%3Cpath d='M0 300 L180 160 L300 250 L440 110 L640 280 V360 H0Z' fill='%2355737a'/%3E%3C/svg%3E" width="640" height="360" alt="Stacked oak boards under a pale sky">
```

The rule is `max-inline-size: 100%; block-size: auto`, inside `:where()`, so it has no specificity and a rule of yours wins over it.

```css
:where(img, video) { max-inline-size: 100%; block-size: auto; }
```

## Width and height

Write the `width` and `height` attributes with the real size of the file. The browser reserves the space before the image loads, so the page does not move when it arrives.

## A fixed shape

To crop an image to a shape, put it in `rl-ratio`. See [Ratio](helpers-ratio.md). To change how a picture fills a box of its own, use the [Object fit](utilities-object-fit.md) utilities.

## A picture that does not exist yet

`rl-placeholder` draws a quiet block with the colors of the look. It has no height of its own: put it in a box that has one, such as `rl-ratio`, `rl-media`, `rl-mask` or the picture side of an `rl-split`. Give it `role="img"` and an `aria-label` with what the picture will show, and change it for the `img` when you have the file.

```html
<div class="rl-ratio" data-rl-ratio="3x2">
  <div class="rl-placeholder" role="img" aria-label="Placeholder for the workshop, seen from the door"></div>
</div>
```

`--rl-placeholder-tint` is how much of the accent it takes. It is in `ristrel-patterns.min.css`.

## Alternative text

Every `img` has an `alt`. Describe what the picture adds to the page. An empty `alt=""` tells assistive technology that the picture is decoration.

## Limits

There is no styling for `picture` or for its sources. For photos of different heights see `rl-masonry` in [Stage](stage.md), and for categories `rl-tiles` in [Patterns](patterns.md). `svg` is not resized by the base styles; give it a size of its own.

## Related

[Figures](figures.md), [Base styles](base-styles.md), [Ratio](helpers-ratio.md).
