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

`init(root, options)` looks for elements inside `root`, not `root` itself, and runs the three parts below.
You can call each one alone.

| Function | What it does |
|---|---|
| `initTabs(root)` | Turns a list of links to sections into tabs, with the keyboard pattern of the ARIA authoring practices: arrow keys, Home and End, one tab stop |
| `initValidation(root, options)` | Writes the message of a failed control into its `rl-error` element and sets `aria-invalid` and `aria-describedby` |
| `initInvokers(root)` | Makes `command="show-modal"` and `command="close"` with `commandfor` work in browsers that lack them |
| `initScroll(root)` | Makes the buttons with `data-rl-scroll="prev"` and `"next"` and `data-rl-scroll-for` move an `rl-scroll-row` by nearly one screen |
| `toast(text, options)` | Shows a short message in a live region and removes it after `options.ms` (4000 by default); returns the element |

`stop()` restores the original markup.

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

The components emit no custom events and expose no methods. A component that needs script is written to
keep its links and panels usable without it.

## Related

[Tabs](tabs.md), [form](form.md), [dialog](dialog.md).
