# Tooltip

A few words about a control, shown on hover and on focus. In `ristrel-interactive.min.css`.

Example: [tooltip.html](../examples/tooltip.html).

## Anatomy

A control and a `span.rl-tooltip[role="tooltip"]` inside a `span.rl-tip`. The behavior module sets `aria-describedby` on the control when it is missing.

```html
<span class="rl-tip">
  <button class="rl-button" type="button">Publish</button>
  <span class="rl-tooltip" role="tooltip">Visible to everyone at once</span>
</span>
```

## Variants

`data-rl-side="bottom"` puts it under the control. The default is over it.

## States

Shown while the pointer is over the control or the tooltip, or while the control has the focus.

## Properties

Set on any ancestor: `--rl-tooltip-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`ink`, `ground`, `space-1`, `space-2`, `space-3`, `text-sm`, `radius-soft`.

## Accessibility

It holds text only. Do not put in it what a person needs to finish a task: a touch screen has no hover. For a control that shows only an icon the name goes in `aria-label`; the tooltip repeats it for people who see it.

## Keyboard

Tab shows it with the focus. Escape hides it; this needs the behavior module.

## Limitations

It does not move to the other side when there is no room above. The behavior module keeps it inside the window from left to right.

## Related

The recipes use this component with no CSS of their own: [Booking admin](../recipes/booking-admin.html), [Dashboard](../recipes/dashboard.html), [Inbox](../recipes/inbox.html), [SaaS](../recipes/saas.html), [Settings](../recipes/settings.html). Copy the page that is closest to yours and change its content.

[Popover](popover.md) for content a person can act on, [Button](button.md).
