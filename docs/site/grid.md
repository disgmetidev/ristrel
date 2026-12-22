# Grid

Equal columns that flow by the width of their container.

Example: [grid.html](../examples/grid.html).

## Anatomy

`rl-grid` makes as many columns of at least `--rl-grid-column-min` as fit, and shares the rest equally.
There is no column count unless you set one, and no breakpoint. On a `ul` or `ol` it resets the list style.

```html
<ul class="rl-grid">
  <li>North yard</li>
  <li>Harbour yard</li>
  <li>Hill mill</li>
</ul>
```

## Variants

- `data-rl-columns` (2 to 6) caps the number of columns; see [Columns](columns.md).
- `data-rl-wide` (2 to 6) sets the cap when the container is at least 60rem wide.
- `data-rl-weights` (`1-2`, `2-1`, `1-3`, `3-1`) makes two unequal columns from 40rem, and one column below.
- `data-rl-span` on a child (`2` or `full`) makes an item wider from 40rem.

Set `--rl-grid-column-min` to change when a column wraps.

## States

A column that would be narrower than `--rl-grid-column-min` moves to the next row. In a container narrower
than one column the grid has a single column.

## Properties

Set on any ancestor: `--rl-grid-*`.

## Tokens

`space-*`, `measure-grid-min`.

## Accessibility

The order of the elements is the order of reading, whatever the number of columns.

## Limitations

The grid does not offset or reorder columns, or set a different gap per breakpoint. A cap is a maximum: the grid does not balance the last row, so five items in three columns leave two on the second row. For content beside one side column use the
[sidebar](sidebar.md).

## Related

[Page and sections](page-and-sections.md), [utilities](utilities.md).
