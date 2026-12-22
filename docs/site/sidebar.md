# Sidebar

Content beside a side column, which stacks when there is not enough room.

Example: [sidebar.html](../examples/sidebar.html).

## Anatomy

`rl-sidebar` holds two children: the content and an `aside` or `nav`, which is the side column. The source
order decides which side the column is on.

```html fragment
<div class="rl-sidebar">
  <div>Content</div>
  <aside aria-labelledby="summary">...</aside>
</div>
```

## Variants

None. Set `--rl-sidebar-width` to change the width of the side column.

## States

The columns stack when the content would get less than 60% of the width, a share set by
`--rl-sidebar-content-min`. It decides by the width of its own container: there is no breakpoint.

## Properties

Set on any ancestor: `--rl-sidebar-*`.

## Tokens

`space-*`, `measure-grid-min`.

## Accessibility

Order follows the source. When the columns stack, the side column keeps its place in the source.
Name an `aside` or a `nav` with `aria-labelledby` or `aria-label`.

## Limitations

The side column has one width. A layout with several column widths needs the application's own CSS.

## Related

[Page and sections](page-and-sections.md), [grid](grid.md), [navigation](navigation.md).
