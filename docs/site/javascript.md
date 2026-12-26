# JavaScript

A small module for what CSS cannot do. Nothing runs on import, and every function returns one that undoes it.

> Behavior is optional. Without JavaScript the links and every panel stay usable.

## Use

```js
import { init } from '@disgmetidev/ristrel/behavior';

const stop = init(document);
// later, for example when a view unmounts:
stop();
```

In CommonJS use `require('@disgmetidev/ristrel/behavior')`. The module has types.

`init(root, options)` looks for elements inside `root`, not `root` itself, and runs every part below except `toast`.
You can call each one alone, or import it alone: `@disgmetidev/ristrel/behavior/carousel` loads that module and nothing else of the behavior but the helper that sends events.

| Function | What it does |
|---|---|
| `initTabs(root)` | Turns a list of links to sections into tabs, with the keyboard pattern of the ARIA authoring practices: arrow keys, Home and End, one tab stop |
| `initValidation(root, options)` | Writes the message of a failed control into its `rl-error` element and sets `aria-invalid` and `aria-describedby` |
| `initInvokers(root)` | Makes `command="show-modal"` and `command="close"` with `commandfor` work in browsers that lack them |
| `initScroll(root)` | Makes the buttons with `data-rl-scroll="prev"` and `"next"` and `data-rl-scroll-for` move an `rl-scroll-row` by nearly one screen |
| `initEvents(root)` | Sends `rl:open` and `rl:close` for each dialog, popover and `details` |
| `initMenu(root)` | Moves in a popover menu with the arrow keys, Home and End, and closes it when an item is chosen |
| `initTooltips(root)` | Ties an `rl-tooltip` to its control, closes it with Escape and keeps it inside the window |
| `initCarousel(root)` | Connects the buttons of an `rl-carousel` and fills its dots |
| `initSpy(root)` | Marks the link of the section in view in a `nav` with `data-rl-spy` |
| `initTheme(root)` | Makes a button with `data-rl-theme-toggle` change the page between light and dark, and keeps the choice |
| `initCollapse(root)` | Makes a button with `data-rl-toggle` show and hide the region of its `aria-controls` |
| `initDismiss(root)` | Makes a button with `data-rl-dismiss` remove the notice, card or surface it is in |
| `initMethods(root)` | Adds `show`, `hide` and `toggle` to the native elements that open, see Methods |
| `toast(text, options)` | Shows a short message in a live region and removes it after `options.ms` (4000 by default); `options.tone` is `ok` or `warn`; returns the element |

`stop()` restores the original markup.

## Events

The events start at the element that changed and bubble to the document. The values are in `event.detail`.

| Event | From | Detail | `preventDefault()` |
|---|---|---|---|
| `rl:open` | A dialog, a popover, a `details` or the region of a `data-rl-toggle` | `kind`: `dialog`, `popover`, `details` or `collapse` | Only for `collapse` |
| `rl:close` | The same, and a notice closed with `data-rl-dismiss` | `kind`, which can also be `dismiss`; `returnValue` for a dialog | For `collapse` and `dismiss` |
| `rl:change` | A list of tabs, a carousel, a `nav` with `data-rl-spy` or a theme button | `index` and `id` for tabs, `index` for a carousel, `id` for the section, `theme` for the theme button | No |

```js
document.addEventListener('rl:close', (event) => {
  if (event.target.id === 'confirm' && event.detail.returnValue === 'delete') removeServer();
});
```

The components of `apps` also send `rl:change`, and two more: `rl:select` from a command palette and a tree, and `rl:move` from a board. Their details are on the page of each one.

## Methods

After `init`, each element that has a state has its methods on it. The native ones (`dialog.showModal()`, `element.showPopover()`, `details.open = true`) work as before and send the same events.

| Element | Methods |
|---|---|
| `dialog.rl-dialog` | `hide(value)`, `toggle()`, beside the native `showModal()` and `close()` |
| An element with `popover` | `show()`, `hide()`, `toggle()` |
| `details` | `show()`, `hide()`, `toggle()` |
| The region of a `data-rl-toggle` | `show()`, `hide()`, `toggle()` |
| The list with `data-rl-tabs` | `select(tab)`: an index or the `id` of a panel |
| `rl-carousel` | `select(index)`, `next()`, `previous()` |
| The button with `data-rl-theme-toggle` | `select('light')`, `select('dark')`, `toggle()` |
| The element that `toast()` returns | `close()` |

```js
document.getElementById('filters').toggle();
document.querySelector('[data-rl-tabs]').select('prices');
document.querySelector('.rl-carousel').next();
toast('Saved').close();
```

`stop()` takes the methods away. The components of an application have their own, on the page of each one.

## Two more modules

They are not in `init`, so a page that does not use them does not load them.

| Module | Function | For |
|---|---|---|
| `behavior/apps` | `initApps(root, options)` | [Command palette](command.md), [combobox](combobox.md), [date picker](datepicker.md), [data table](data-table.md), [board](kanban.md), [tree](tree.md), [split pane](split-pane.md), [form in steps](stepper.md) and `toastQueue` for the [message queue](toast-queue.md) |
| `behavior/motion` | `initMotion(root, options)` | [Motion module](motion-module.md) |

{{weights}}

Every text that `initApps` writes is in English and can be changed with `messages`:

```js
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document, {
  messages: { calendar: 'Calendario', results: (count) => `${count} resultados` },
});
```

The names of the texts are in the types of the module, `AppMessages`.

## Messages

Without the module the browser reports errors in its own language. With it the messages come from the
library, in English, whatever the browser language. Translate them per validity state with the `messages` option, or per control with
`data-rl-message`; the attribute wins. A message set with `setCustomValidity` is shown as written.

```js
init(document, {
  messages: { valueMissing: 'Enter a delivery contact.' },
});
```

The keys are `valueMissing`, `typeMismatch`, `patternMismatch`, `tooShort`, `tooLong`, `rangeUnderflow`,
`rangeOverflow`, `stepMismatch` and `badInput`.

## Without a document

Without a document, every call does nothing. The module can be imported on a server.

## Limitations

The parts of a page added after `init` are not seen by tabs, carousels, tooltips and scrollspy: call `init` again on the new part.
Menus, notices, dialogs and the events work for elements added later.

## Related

[Tabs](tabs.md), [form](form.md), [dialog](dialog.md), [carousel](carousel.md), [tooltip](tooltip.md), [scrollspy](scrollspy.md).
