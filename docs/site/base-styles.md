# Base styles

The base styles are the `rl.reset` layer. They are small, and they set only what every page needs.

## What they set

- `box-sizing: border-box` on every element and pseudo-element.
- `color-scheme: light dark` on the root, so the browser follows the system. `data-rl-theme="light"` or `"dark"` on any element forces one; see [Color modes](color-modes.md).
- Text color, page background and the body font on `body`, and on any element with `data-rl-theme`.
- `h1`, `h2`, `h3` and `p`; see [Typography](typography.md).
- Link color and underline, and the plain style of the current page inside `nav`.
- The focus ring, `:focus-visible`, with `Highlight` in forced colors.
- Targets of at least `--rl-nav-target-size` for page numbers and crumbs in a `nav` row.

## Source

{{base}}

## What they do not set

Images, figures, video, lists in running text, `blockquote`, `hr`, `table` (the `rl-table` class does that) and form controls (the `rl-input` class does that) have no base style. See [Limitations](limitations.md).

## Custom properties

{{properties:body,text,page,link,focus,heading}}

## Related

[Typography](typography.md), [Helpers](helpers.md), [Layers and z-index](layers.md).
