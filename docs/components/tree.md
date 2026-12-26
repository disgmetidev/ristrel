# Tree

Folders or pages inside each other, with one stop for the keyboard. In `ristrel-apps.min.css`, with `initApps`.

Example: [tree.html](../examples/tree.html).

## Anatomy

Nested lists: a folder is a `details` with a `summary` and a list, a leaf is a link, a button or a `span`. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<ul class="rl-tree" aria-label="Files">
  <li><details open><summary>Clients</summary>
    <ul>
      <li><a href="#brief" id="brief">Brief</a></li>
      <li><a href="#logo" id="logo" aria-current="page">Logo</a></li>
    </ul>
  </details></li>
  <li><button type="button">Notes</button></li>
</ul>
```

`rl-tree` goes on the outer `ul`.

## Variants

None.

## States

The chosen item has `aria-selected="true"`; before the first choice it is the one with `aria-current`. The tree sends `rl:select` with `detail.id`, the `id` of the `li`, and `detail.value`, its `data-value` or its text. A folder sends `rl:open` and `rl:close` with `detail.kind`, `tree`.

## Properties

Methods, on the element once `initApps` has run:

```js
const tree = document.querySelector('.rl-tree');
const [first] = tree.children;
tree.open(first.id);
tree.close(first.id);
tree.toggle(first.id);
tree.select(first.id);
```

## Tokens

`plane`, `accent`, `control-small`, `radius-field`.

## Accessibility

The tree view pattern of the ARIA authoring practices. The module writes a `span` in the place of each `details`, because a `details` cannot be an item of a tree; undoing it puts them back. Without the script the folders open and the links work.

## Keyboard

| Key | What it does |
|---|---|
| Down, Up | The next and the previous item in sight |
| Right | Opens a folder; in an open one, goes in |
| Left | Closes a folder; in a closed one, goes out |
| Home, End | The first and the last item |
| A letter | The next item that starts with it |
| Enter, Space | Chooses the item, and opens or closes a folder |

## Limitations

- One item is chosen at a time.
- It does not load the content of a folder when it opens: listen to `rl:open`, add the items and call `initTree` again.
- Do not put a second control in an item: the keyboard would not reach it.

## Related

The recipe that uses it: [Inbox](../recipes/inbox.html).

[Navigation](navigation.md), [split pane](split-pane.md).
