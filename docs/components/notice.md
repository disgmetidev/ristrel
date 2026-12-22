# Notice

A message that belongs to the page: the result of an action or an error that is not tied to one field.

Example: [notice.html](../examples/notice.html).

## Anatomy

`rl-notice` on a `p` or `div`.

## Variants

`data-rl-tone="alert"` for errors.

## States

None. It does not close or expire.

## Properties

Set on any ancestor: `--rl-notice-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`plane`, `ink-soft`, `alert`, `edge-thin`, `space-3`.

## Accessibility

The author sets `role="status"` or `role="alert"`. Say what happened in the text: color alone does not.

## Keyboard

None.

## Related

[Form](form.md).
