# Command palette

A dialog that finds a command by its words and runs it. In `ristrel-apps.min.css`, with `initApps`.

Example: [command.html](../examples/command.html).

## Anatomy

A `dialog.rl-dialog.rl-command` with a text field and an `rl-options` of buttons or links. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<button class="rl-button" type="button" command="show-modal" commandfor="commands">Commands</button>
<dialog class="rl-dialog rl-command" id="commands" aria-label="Commands" data-rl-shortcut="mod+k">
  <input class="rl-input" type="text" aria-label="Search a command">
  <ul class="rl-options">
    <li><button type="button" value="new">New invoice</button></li>
    <li data-rl-words="customer person"><button type="button" value="client">New client</button></li>
  </ul>
  <p data-rl-when="empty" hidden>No command has that name.</p>
</dialog>
```

## Variants

- `data-rl-shortcut`: the keys that open and close it, such as `mod+k` or `alt+/`. `mod` is Ctrl, and Command on a Mac.
- `data-rl-words` on an item: more words that find it.
- `rl-kbd` inside a command, for its own keys.

## States

The option that Enter would run has `data-rl-active`. `rl:select` starts at the dialog with `detail.value` and `detail.id`; `preventDefault()` leaves the palette open.

```js
document.getElementById('commands').addEventListener('rl:select', (event) => run(event.detail.value));
```

## Properties

Methods, on the element once `initApps` has run:

```js
const palette = document.querySelector('#commands');
palette.showModal();
palette.hide();
palette.toggle();
```

## Tokens

`raised`, `plane`, `line`, `radius-field`, `shadow-3`.

## Accessibility

The combobox pattern of the ARIA authoring practices with a list always open: the focus stays in the field, `aria-activedescendant` says which option is marked, and a live region says how many there are. Without the script it is a dialog with a list of buttons.

## Keyboard

| Key | What it does |
|---|---|
| The shortcut | Opens and closes the palette |
| Down, Up | The next and the previous option, and around at the ends |
| Enter | Runs the option |
| Escape | Closes and gives the focus back |

## Limitations

The search looks for the words you type in any order. It does not forgive a typing mistake.

## Related

The recipe that uses it: [Taskboard](../recipes/taskboard.html).

[Dialog](dialog.md), [combobox](combobox.md).
