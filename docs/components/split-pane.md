# Split pane

Two panes with a line between them that can be moved. In `ristrel-apps.min.css`, with `initApps`.

Example: [split-pane.html](../examples/split-pane.html).

## Anatomy

Three children: a pane, a `div` with `role="separator"` and a name, and the other pane. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<div class="rl-split-pane">
  <section aria-label="List"><p>The messages.</p></section>
  <div role="separator" aria-label="Width of the list" aria-valuenow="30" aria-valuemin="20" aria-valuemax="70"></div>
  <section aria-label="Message"><p>The text of the message.</p></section>
</div>
```

`rl-split-pane` takes two children. The module writes `data-rl-closed` on the one that is closed.

## Variants

`aria-orientation="horizontal"` on the separator: the panes are one over the other.

## States

The separator has the share of the first pane in `aria-valuenow`, from 0 to 100. The element sends `rl:change` with `detail.value`.

## Properties

Methods, on the element once `initApps` has run:

```js
const panes = document.querySelector('.rl-split-pane');
panes.resize(40);
panes.hide();
panes.show();
panes.toggle();
```

Set on any ancestor: `--rl-split-pane-size` and `--rl-split-pane-height`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`line`, `accent`, `raised`.

## Accessibility

The window splitter pattern of the ARIA authoring practices. In a narrow container the panes are one under the other and there is no separator. Without the script the panes keep the share written in `aria-valuenow`, or half.

## Keyboard

| Key, on the separator | What it does |
|---|---|
| Left, Right, or Up, Down when it is horizontal | Five parts in a hundred |
| Home, End | The least and the most |
| Enter | Closes the first pane, and opens it again |

## Limitations

Two panes. For three, put a split pane inside a pane. The size is not saved: read it from `rl:change`.

## Related

The recipes use this component with no CSS of their own: [Inbox](../recipes/inbox.html), [Taskboard](../recipes/taskboard.html). Copy the page that is closest to yours and change its content.

[Layout](layout.md), [tree](tree.md).
