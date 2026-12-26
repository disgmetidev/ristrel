# Layout

Page width, vertical and horizontal spacing, equal columns, content with a side column, and a heading column shared with form labels.

Example: [columns.html](../examples/columns.html). Example: [grid.html](../examples/grid.html). Example: [layout.html](../examples/layout.html). Example: [sidebar.html](../examples/sidebar.html). Example: [screen.html](../examples/screen.html). Example: [blocks.html](../examples/blocks.html).

## Anatomy

`rl-page` wraps the content. `rl-section` holds a heading and its content. `rl-stack` is a vertical list, `rl-row` a wrapping line, `rl-grid` equal columns. All three list classes reset list styles on `ul` and `ol`.

`rl-grid` with `data-rl-cols="1 sm:2 lg:4"` takes that number of columns at each size, and `data-rl-span`, `data-rl-start` and `data-rl-order` on a child set its width, its first column and its place. `rl-grid` with `data-rl-columns="2"`, `"3"`, `"4"`, `"5"` or `"6"` makes at most that many columns. `data-rl-wide` sets the number for a container of 60rem or more, `data-rl-weights` makes two unequal columns and `data-rl-span` makes an item wider. `data-rl-rows="2"` on a child makes it two rows tall from 40rem. `rl-sidebar` holds two children: the content and an `aside` or `nav`, which is the side column. Source order decides which side it is on.

```html fragment
<div class="rl-sidebar">
  <div>Content</div>
  <aside aria-labelledby="summary">...</aside>
</div>
```

## Variants

`data-rl-columns` on `rl-grid` caps the count. Without it `rl-grid` makes as many columns of at least `--rl-grid-column-min` as fit. `rl-sidebar` has no size variants: set `--rl-sidebar-width`.

## States

The heading of `rl-section` moves beside the content when the page is 44rem or wider. `rl-sidebar` stacks when the content would get less than 60% of its width (`--rl-sidebar-content-min`).

## Properties

Set on any ancestor: `--rl-page-*`, `--rl-stack-*`, `--rl-row-*`, `--rl-grid-*`, `--rl-sidebar-*`, `--rl-section-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-*`, `measure-page`, `measure-label`, `measure-grid-min`.

## Accessibility

Order follows the source. `data-rl-order` moves an item only for the eye: the keyboard and a screen reader keep the order of the markup. Use it for a picture beside its text. Do not use it between blocks with links or fields, or the focus jumps back and forth (WCAG 1.3.2 and 2.4.3).

## Keyboard

None.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Blog](../recipes/blog.html), [Cooking](../recipes/cooking.html), [Courses](../recipes/courses.html), [Dashboard](../recipes/dashboard.html). Copy the page that is closest to yours and change its content.

[Form](form.md), [utilities](utilities.md).
