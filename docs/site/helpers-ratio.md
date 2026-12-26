# Ratio

`rl-ratio` keeps the shape of a box while its width changes. It holds one `img`, `video`, `iframe` or `svg`, which fills it and is cropped to fit.

```html
<div class="rl-ratio" data-rl-ratio="4x3">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23dfe6e8'/%3E%3Cpath d='M0 300 L180 160 L300 250 L440 110 L640 280 V360 H0Z' fill='%2355737a'/%3E%3C/svg%3E" width="640" height="360" alt="Stacked oak boards under a pale sky">
</div>
```

| `data-rl-ratio` | Ratio |
|---|---|
| `1x1` | `1 / 1` |
| `4x3` | `4 / 3` |
| `16x9` | `16 / 9`, the default |
| `21x9` | `21 / 9` |
| `3x2`, `5x4`, `2x1` | The same numbers, in `ristrel-primitives.min.css` |
| `3x4`, `4x5`, `2x3`, `9x16` | Upright, in `ristrel-primitives.min.css` |

Another shape: set the property on the box.

```css
.banner { --rl-ratio: 3 / 1; }
```

The rule is `aspect-ratio` on the box and `object-fit: cover` on the content.

{{properties:ratio}}

## Limits

The content is cropped, so the edges of a picture can be lost. A video in an `iframe` keeps the ratio of the box, not its own.

## Related

[Images](images.md), [Object fit](utilities-object-fit.md).
