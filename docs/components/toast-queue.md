# Message queue

Short messages one after the other, with a limit and an action. In `ristrel-apps.min.css`, with `toastQueue`.

Example: [toast-queue.html](../examples/toast-queue.html).

## Anatomy

Nothing is written in the page: the function makes the list. It returns an object, not a function, and needs neither `init` nor `initApps`.

```js
import { toastQueue } from '@disgmetidev/ristrel/behavior/apps';

const queue = toastQueue({ limit: 3, ms: 5000 });
queue.add('Invoice saved', { tone: 'ok' });
queue.add('Invoice archived', { ms: 0, action: { label: 'Undo', run: () => bringBack() } });
```

The module writes the messages in a list `rl-toast-queue`.

## Variants

`tone`: `ok` or `warn`. `action`: a button with a `label` and what it runs. `ms: 0`: the message stays until it is closed.

## States

A message waits when there are `limit` of them in sight, and enters when one goes.

## Properties

- `queue.add(text, options)` returns an object with `close()`.
- `queue.clear()` closes every message, the waiting ones too.
- `queue.remove()` takes the list out of the page.
- `queue.element` is the list.

Set on any ancestor: `--rl-toast-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`raised`, `line`, `shadow-2`, `radius-card`.

## Accessibility

Each text goes in a region with `role="status"`. The time stops while the pointer or the focus is in the list, so a message can be read and its button used. Do not put in a message something that is nowhere else: it goes away.

## Keyboard

Tab reaches the buttons of the messages. Escape does nothing.

## Limitations

While a modal dialog is open the rest of the page cannot be used, and the messages are part of it: their buttons do not answer. Say in the dialog what happens in it.

A message with an action and a time can go before a slow reader uses it. Give it `ms: 0`.

## Related

The recipes use this component with no CSS of their own: [Dashboard](../recipes/dashboard.html), [Inbox](../recipes/inbox.html), [Settings](../recipes/settings.html), [Shop](../recipes/shop.html). Copy the page that is closest to yours and change its content.

[Extras](extras.md) for one message with `toast()`, [notice](notice.md).
