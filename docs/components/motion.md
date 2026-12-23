# Motion

Entry of dialogs, popovers and toasts, and blocks that appear as they are scrolled to, in the optional file `ristrel-motion.min.css`.

Example: [motion.html](../examples/motion.html).

## Anatomy

Loading the file is enough for dialogs, popovers and toasts. `data-rl-reveal` on a block reveals it as it is scrolled to.

## Variants

None.

## States

Open or closed, held by the element.

## Properties

None of its own. The time and the curve come from the tokens.

## Tokens

`duration-state`, `ease-state`.

## Accessibility

Everything in this file is inside `prefers-reduced-motion: no-preference`. With reduced motion nothing moves. Where scroll timelines are missing, a revealed block is shown from the start.

## Keyboard

Nothing changes.

## Related

[Dialog](dialog.md), [popover](popover.md), [extras](extras.md).
