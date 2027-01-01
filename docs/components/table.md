# Table

Rows of data with column headings.

Example: [table.html](../examples/table.html).

## Anatomy

`table.rl-table` with `caption`, `thead` and `th scope`. Always wrap it in `div role="region" tabindex="0"` with `aria-labelledby` or `aria-label`: a table wider than a phone then scrolls inside the region and not the page. `ristrel check` warns (`table-region`) when the region is missing.

More than one page of rows takes the pagination of the extras file (`nav.rl-pagination`), and a figure that is a share of a whole takes a `progress` element; both are in the example.

## Variants

Numeric columns add `rl-align-end` to each cell.

## States

None.

## Properties

Set on any ancestor: `--rl-table-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `edge-base`, `ink`, `ink-soft`, `text-lg`, `space-2`.

## Accessibility

The caption names the table. The scroll region needs a name and `tabindex="0"`.

## Keyboard

Arrow keys scroll the region when it has focus.

## Related

The recipes use this component with no CSS of their own: [Dashboard](../recipes/dashboard.html), [Hosting](../recipes/hosting.html), [Inbox](../recipes/inbox.html), [SaaS](../recipes/saas.html), [Settings](../recipes/settings.html). Copy the page that is closest to yours and change its content.

[Utilities](utilities.md).
