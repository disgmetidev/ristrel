# Button

An action. Use a `button` element; use a link with `rl-button` only when it navigates.

Example: [button.html](../examples/button.html).

## Anatomy

`rl-button` on `button` or `a`.

## Variants

`data-rl-emphasis="quiet"`: no outline or fill until pointed at, for tertiary actions such as Copy. Its label
must make clear that it acts.

`data-rl-emphasis="solid"` for the main action. `data-rl-tone="alert"` for destructive actions. `data-rl-size="small"` or `"large"`.

## States

Hover: plane fill and underline; a solid button, filled with `accent`, shifts toward `ink`. Pressed by the pointer: darker fill. Disabled (`disabled` or `aria-disabled="true"`): dashed edge, whatever the emphasis. `aria-pressed`, selected and current look solid.

## Properties

Set on any ancestor: `--rl-button-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`control-*`, `edge-base`, `radius-button`, `ink`, `ink-soft`, `accent`, `ground`, `plane`, `alert`, `duration-state`.

## Accessibility

The text is the accessible name. The smallest size is 32px high.

## Keyboard

Enter and Space activate a `button`; Enter activates a link.

## Related

The recipes use this component with no CSS of their own: [Store](../recipes/store.html), [Dashboard](../recipes/dashboard.html), [Settings](../recipes/settings.html), [Saas](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Dialog](dialog.md), [popover](popover.md), [tabs](tabs.md).
