# Button group

Buttons that belong together, joined in one shape. In `ristrel-interactive.min.css`.

Example: [tooltip.html](../examples/tooltip.html).

## Anatomy

`div.rl-button-group[role="group"]` with an `aria-label` and two or more `rl-button`.

```html
<div class="rl-button-group" role="group" aria-label="Alignment">
  <button class="rl-button" type="button" aria-pressed="true">Left</button>
  <button class="rl-button" type="button" aria-pressed="false">Center</button>
</div>
```

## Variants

The ones of [button](button.md): `data-rl-size` and `data-rl-emphasis` on each button.

## States

`aria-pressed` marks a chosen button. The page changes it; the library only draws it.

## Properties

Set on any ancestor: `--rl-button-group-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`radius-button`, `edge-thin`, `space-4`.

## Accessibility

The group needs a name. For one choice among a few use radio buttons or the `rl-segmented` control of [Screens](screens.md).

## Keyboard

Each button takes Tab.

## Related

The recipes use this component with no CSS of their own: [Dashboard](../recipes/dashboard.html), [Inbox](../recipes/inbox.html), [Taskboard](../recipes/taskboard.html). Copy the page that is closest to yours and change its content.

[Button](button.md), [Screens](screens.md), [Form](form.md).
