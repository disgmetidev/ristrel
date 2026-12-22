# Layout guide

Which layout piece to use, where the widths change, and why the library answers to the container and not to the window.

## What to use

Start from the content, not from the piece.

| You have | Use |
| --- | --- |
| A full-width section of a page, with its own background | `rl-band`. It keeps a centered column of its own. |
| The content of a page that has no bands | `rl-page` |
| A heading and its content, with the heading in a column when there is room | `rl-section` |
| Things in a column, one under another | `rl-stack` |
| Things in a line that wraps | `rl-row` |
| Cards or items that wrap by their own width | `rl-grid`, and `data-rl-columns` to cap the number |
| Cards that must be more or fewer on a wide page | `rl-grid` with `data-rl-wide` |
| Two columns of unequal width | `rl-grid` with `data-rl-weights` |
| One item wider than the others | `data-rl-span` on the item |
| Content next to a side column | `rl-sidebar` |
| A picture and a text block side by side | `rl-split` |
| A product list | `rl-catalog` |
| Categories with a picture | `rl-tiles` |
| Three points in a row | `rl-features` |

A band and a page are two ways to get the same centered column. Use a band for each full-width section and a page when the whole document is one column. Do not nest one in the other: it adds a second column.

## Where the widths change

Every width of the library is in the table below. It is read from the stylesheets of this build, not written by hand.

{{queries}}

The only media queries are these.

{{media}}

The utility classes `rl-hide-sm-up`, `rl-hide-md-down` and the others use the window, at 36rem, 48rem and 64rem, because a utility has no component to take a container from. Use them to show or hide a whole block. For a component that must adapt to its place, use a container.

## Why containers

A component in a narrow column of a wide window is narrow, and a class that switches on the window would give it the wide layout. A container query reads the box the component is in, so the same markup is right in a full page, in a sidebar and in a dialog. These are the elements that are containers.

{{containers}}

To adapt a component of your own to the box it is in, make its parent a container and query it:

```css
.panel { container-type: inline-size; }
@container (min-width: 30rem) {
  .panel .actions { display: flex; }
}
```

## Grid options, seen

The example shows four items that take two columns on a phone and four on a wide page, two columns of unequal width, and one item that spans two columns and one that takes the row.

Example: [layout.html](../examples/layout.html).

## Limitations

- The grid does not balance the last row. Five items in three columns leave two on the second row. Choose a cap that divides the number of items, or let the minimum decide.
- Container queries need Chrome 105, Firefox 110 or Safari 16. Before that, content is one column.

## Related

[Grid](grid.md), [Columns](columns.md), [Breakpoints and container queries](breakpoints.md), [Containers](containers.md), [Page and sections](page-and-sections.md).
