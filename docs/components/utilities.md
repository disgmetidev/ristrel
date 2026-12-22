# Utilities

One class, one declaration, generated from the tokens. Three ship as a file; the CLI writes any of the other 140 that a project uses.

Example: [grid.html](../examples/grid.html). Example: [table.html](../examples/table.html).

## Anatomy

One class, one declaration, in the last cascade layer. Generate the ones your files use:

```
npx @disgmetidev/ristrel utilities src --out src/utilities.css
```

## Variants

143 classes in 18 groups. Each group has a page in the documentation. The first column lists every class that sets the property in the second.

| Classes | Property | In `ristrel-utilities.min.css` |
|---|---|---|
| `rl-gap-0`, `rl-gap-1`, `rl-gap-2`, `rl-gap-3`, `rl-gap-4`, `rl-gap-6`, `rl-gap-8` | Spacing: `gap` | some |
| `rl-mbs-0`, `rl-mbs-1`, `rl-mbs-2`, `rl-mbs-3`, `rl-mbs-4`, `rl-mbs-6`, `rl-mbs-8` | Spacing: `margin-block-start` | on demand |
| `rl-p-0`, `rl-p-1`, `rl-p-2`, `rl-p-3`, `rl-p-4`, `rl-p-6`, `rl-p-8` | Spacing: `padding` | on demand |
| `rl-gap-x-1`, `rl-gap-x-2`, `rl-gap-x-3`, `rl-gap-x-4`, `rl-gap-x-6`, `rl-gap-x-8` | Spacing: `column-gap` | on demand |
| `rl-gap-y-1`, `rl-gap-y-2`, `rl-gap-y-3`, `rl-gap-y-4`, `rl-gap-y-6`, `rl-gap-y-8` | Spacing: `row-gap` | on demand |
| `rl-mbe-1`, `rl-mbe-2`, `rl-mbe-3`, `rl-mbe-4`, `rl-mbe-6`, `rl-mbe-8` | Spacing: `margin-block-end` | on demand |
| `rl-px-1`, `rl-px-2`, `rl-px-3`, `rl-px-4`, `rl-px-6`, `rl-px-8` | Spacing: `padding-inline` | on demand |
| `rl-py-1`, `rl-py-2`, `rl-py-3`, `rl-py-4`, `rl-py-6`, `rl-py-8` | Spacing: `padding-block` | on demand |
| `rl-text-sm`, `rl-text-md`, `rl-text-lg`, `rl-text-xl`, `rl-text-2xl` | Text: `font-size` | some |
| `rl-align-start`, `rl-align-center`, `rl-align-end` | Text: `text-align` | some |
| `rl-weight-regular`, `rl-weight-strong`, `rl-weight-heavy` | Text: `font-weight` | on demand |
| `rl-leading-tight`, `rl-leading-body` | Text: `line-height` | on demand |
| `rl-text-nowrap` | Text: `white-space` | on demand |
| `rl-text-break` | Text: `overflow-wrap` | on demand |
| `rl-d-block`, `rl-d-inline`, `rl-d-inline-block`, `rl-d-flex`, `rl-d-inline-flex`, `rl-d-grid`, `rl-d-none` | Display: `display` | on demand |
| `rl-flex-row`, `rl-flex-column` | Flex: `flex-direction` | on demand |
| `rl-flex-wrap`, `rl-flex-nowrap` | Flex: `flex-wrap` | on demand |
| `rl-flex-grow` | Flex: `flex-grow` | on demand |
| `rl-flex-none` | Flex: `flex` | on demand |
| `rl-justify-start`, `rl-justify-center`, `rl-justify-end`, `rl-justify-between` | Flex: `justify-content` | on demand |
| `rl-items-start`, `rl-items-center`, `rl-items-end`, `rl-items-stretch` | Flex: `align-items` | on demand |
| `rl-float-start`, `rl-float-end`, `rl-float-none` | Float: `float` | on demand |
| `rl-w-full`, `rl-w-auto` | Sizing: `inline-size` | on demand |
| `rl-h-full`, `rl-h-auto` | Sizing: `block-size` | on demand |
| `rl-min-w-0` | Sizing: `min-inline-size` | on demand |
| `rl-max-w-prose`, `rl-max-w-field` | Sizing: `max-inline-size` | on demand |
| `rl-border`, `rl-border-0` | Borders: `border` | on demand |
| `rl-border-block-start` | Borders: `border-block-start` | on demand |
| `rl-border-block-end` | Borders: `border-block-end` | on demand |
| `rl-border-inline-start` | Borders: `border-inline-start` | on demand |
| `rl-border-inline-end` | Borders: `border-inline-end` | on demand |
| `rl-rounded-none`, `rl-rounded-soft` | Borders: `border-radius` | on demand |
| `rl-shadow`, `rl-shadow-none` | Shadows: `box-shadow` | on demand |
| `rl-opacity-0`, `rl-opacity-50`, `rl-opacity-100` | Opacity: `opacity` | on demand |
| `rl-overflow-auto`, `rl-overflow-hidden`, `rl-overflow-visible` | Overflow: `overflow` | on demand |
| `rl-overflow-x-auto` | Overflow: `overflow-x` | on demand |
| `rl-position-static`, `rl-position-relative`, `rl-position-absolute`, `rl-position-sticky` | Position: `position` | on demand |
| `rl-inset-0` | Position: `inset` | on demand |
| `rl-pointer-none`, `rl-pointer-auto` | Interactions: `pointer-events` | on demand |
| `rl-select-none`, `rl-select-all` | Interactions: `user-select` | on demand |
| `rl-cursor-pointer` | Interactions: `cursor` | on demand |
| `rl-fit-cover`, `rl-fit-contain`, `rl-fit-fill`, `rl-fit-none` | Object fit: `object-fit` | on demand |
| `rl-valign-baseline`, `rl-valign-top`, `rl-valign-middle`, `rl-valign-bottom` | Vertical align: `vertical-align` | on demand |
| `rl-visually-hidden` | Visibility: `position` | on demand |
| `rl-visible`, `rl-invisible` | Visibility: `visibility` | on demand |
| `rl-z-auto`, `rl-z-skip` | Z-index: `z-index` | on demand |
| `rl-muted`, `rl-text-ink`, `rl-text-alert` | Colors: `color` | on demand |
| `rl-bg-ground`, `rl-bg-plane`, `rl-bg-raised` | Background: `background-color` | on demand |

## States

None.

## Properties

None.

## Tokens

`space-*`, `text-*`, `weight-*`, `leading-*`, `radius-*`, `edge-thin`, `line`, `ink`, `ink-soft`, `alert`, `ground`, `plane`, `raised`, `measure-prose`, `measure-field`, `layer-skip`.

## Accessibility

`rl-text-*` changes size only; use a heading element for a heading. `rl-d-none`, `rl-opacity-0` and `rl-invisible` hide content from sight; `rl-d-none` and `rl-invisible` hide it from assistive technology too. A utility is in the last layer, so it also wins over the `hidden` attribute: do not set both.

## Keyboard

None.

## Related

[Layout](layout.md), [table](table.md).
