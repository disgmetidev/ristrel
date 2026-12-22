# Table

Rows of data with column headings.

Example: [table.html](../examples/table.html).

## Anatomy

`table.rl-table` with `caption`, `thead` and `th scope`. For narrow screens wrap it in `div role="region" tabindex="0"` with `aria-labelledby`.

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

[Utilities](utilities.md).
