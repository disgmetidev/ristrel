# Popover

A panel of actions that opens from a button, on the native popover attribute.

Example: [popover.html](../examples/popover.html).

## Anatomy

`button popovertarget="id"` and `div.rl-popover[popover]` holding buttons in an `rl-stack`.

Buttons in a list inside the popover are rows: no outline, full width, fill and side mark on hover and focus. See DESIGN.md, Menus. A trigger with `popovertarget` shows a chevron.

## Variants

None.

## States

Open or closed, held by the element.

## Properties

Set on any ancestor: `--rl-popover-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `ink-soft`, `ground`, `space-2`, `space-3`.

## Accessibility

A disclosure, not an ARIA menu. Placement and its limits are in [LIMITATIONS.md](../LIMITATIONS.md).

## Keyboard

Enter or Space opens; Tab moves through the items; Escape closes and returns focus.

## Limitations

In Chrome before 129, Firefox before 147 and Safari before 26 the popover opens centered in the viewport, because the browser cannot place it next to its button. It stays usable: it takes focus, closes with Escape or an outside click and returns focus. There is no positioning script. See [LIMITATIONS.md](../LIMITATIONS.md).

## Related

The recipes use this component with no CSS of their own: [Dashboard](../recipes/dashboard.html), [Settings](../recipes/settings.html). Copy the page that is closest to yours and change its content.

[Dialog](dialog.md), [button](button.md).
