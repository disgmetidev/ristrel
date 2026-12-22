# Grid

Equal columns that flow by the width of their container.

Example: [grid.html](../examples/grid.html).

## Anatomy

`rl-grid` makes as many columns of at least `--rl-grid-column-min` as fit, and shares the rest equally.
There is no column count and no breakpoint. On a `ul` or `ol` it resets the list style.

```html
<ul class="rl-grid">
  <li>North yard</li>
  <li>Harbour yard</li>
  <li>Hill mill</li>
</ul>
```

## Variants

None. Set `--rl-grid-column-min` to change when a column wraps.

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

The grid does not set a column count per breakpoint, make columns of different widths, offset or reorder
columns, or set a different gap per breakpoint. For content beside one side column use the
[sidebar](sidebar.md).

## Related

[Page and sections](page-and-sections.md), [utilities](utilities.md).
