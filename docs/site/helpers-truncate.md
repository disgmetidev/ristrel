# Text truncation

`rl-truncate` cuts one line of text with an ellipsis when it does not fit.

```html
<p class="rl-truncate">14 Canal Road, behind the old rail depot and the cooperative store, North yard</p>
```

```css
.rl-truncate { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

The box must have a width of its own: a block in a page, a grid cell or a flex item. The class sets `min-inline-size: 0` so a flex or grid item can shrink below its text.

## Accessibility

The cut is visual only: the full text stays in the page and is read in full. Do not truncate a value a person has to read in full, such as an address to confirm or an error message. Put the full text in a `title` only as a convenience for the pointer; it is not reliable for touch or keyboard.

## Limits

One line only. There is no class for several lines.

## Related

[Helpers](helpers.md), [Text utilities](utilities-text.md).
