# Notice

A message that belongs to the page: the result of an action or an error that is not tied to one field.

Example: [notice.html](../examples/notice.html).

## Anatomy

`rl-notice` on a `p` or `div`. A `div` can hold its text and an `rl-close` with `data-rl-dismiss` and an `aria-label`: with the behavior module the button removes the notice. As a direct child of `body` it is a bar across the page.

## Variants

`data-rl-tone="alert"` for errors. `ok` and `warn` are in `ristrel-interactive.min.css`.

## States

It does not expire. One with `data-rl-dismiss` emits `rl:close` before it goes; `preventDefault()` keeps it.

## Properties

Set on any ancestor: `--rl-notice-*`, `--rl-close-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`plane`, `ink-soft`, `alert`, `edge-thin`, `space-3`.

## Accessibility

The author sets `role="status"` or `role="alert"`. Say what happened in the text: color alone does not.

## Keyboard

None, or the close button. After it closes, the focus goes to the next control of the page.

## Related

The recipes use this component with no CSS of their own: [Store](../recipes/store.html), [Dashboard](../recipes/dashboard.html), [Settings](../recipes/settings.html), [Saas](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Form](form.md).
