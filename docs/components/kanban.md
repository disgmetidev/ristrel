# Board

Columns of cards that move by dragging, with the arrow keys or from a menu. In `ristrel-apps.min.css`, with `initApps`.

Example: [kanban.html](../examples/kanban.html).

## Anatomy

An `rl-kanban` of sections with a title and a list. Give each column and each card an `id`: the events and the methods use them. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<div class="rl-kanban" role="group" aria-label="Tasks" tabindex="0">
  <section class="rl-kanban-column" id="todo" aria-labelledby="todo-t">
    <h2 id="todo-t">To do <span class="rl-kanban-count"></span></h2>
    <ul>
      <li id="t1"><strong>Write the brief</strong></li>
      <li id="t2"><strong>Order the paper</strong></li>
    </ul>
  </section>
  <section class="rl-kanban-column" id="done" aria-labelledby="done-t">
    <h2 id="done-t">Done <span class="rl-kanban-count"></span></h2>
    <ul></ul>
  </section>
</div>
```

Each `rl-kanban-column` holds a heading and a list. The module writes the number of cards in an `rl-kanban-count` and a button `rl-kanban-move` in each card.

## Variants

None.

## States

A card that is dragged has `data-rl-dragging` and the column under it `data-rl-over`. Before a card moves the board sends `rl:move` with `id`, `from`, `to` and `index`; `preventDefault()` leaves it where it was.

```js
document.querySelector('.rl-kanban').addEventListener('rl:move', (event) => save(event.detail));
```

## Properties

Methods, on the element once `initApps` has run:

```js
const board = document.querySelector('.rl-kanban');
board.move('t1', 'done', 0);
board.refresh();
```

Call `refresh()` after adding a card. Set on any ancestor: `--rl-kanban-column` and `--rl-kanban-height`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`plane`, `raised`, `line`, `radius-card`, `shadow-1`.

## Accessibility

Dragging is only one of three ways. Each card has a Move button, with a menu of the other columns and Up and Down, and the arrow keys on it. A live region says where the card is. Without the script it is a set of lists.

## Keyboard

| Key, on the Move button | What it does |
|---|---|
| Up, Down | Moves the card in its column |
| Left, Right | Moves it to the column beside |
| Enter, Space | Opens the menu of columns |

## Limitations

- The drag is the native one of the browser, which most phones do not start with a finger. There the menu does the work.
- The state is the page. Save it from `rl:move`.
- It does not limit the cards of a column: cancel the event to do it.

## Related

The recipe that uses it: [Taskboard](../recipes/taskboard.html).

[Popover](popover.md), [split pane](split-pane.md).
