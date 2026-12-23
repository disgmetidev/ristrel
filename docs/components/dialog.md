# Dialog and drawer

A modal question or task, on the native `dialog` element. A drawer is the same element against one side.

Examples: [dialog.html](../examples/dialog.html), [drawer.html](../examples/drawer.html).

## Anatomy

`dialog.rl-dialog` with `aria-labelledby`, usually holding `form method="dialog"`. Opened with `command="show-modal"` and `commandfor`.

## Variants

`data-rl-side="end"` or `"start"` makes a drawer: full height, against that side of the writing direction. Use it for filters or secondary detail that keeps the page in view. It does not slide: nothing moves.

## States

Open or closed, held by the element.

## Properties

The script adds `command` and `commandfor` support to browsers that lack it.

Set on any ancestor: `--rl-dialog-*`, `--rl-drawer-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `ink-soft`, `ground`, `backdrop`, `space-6`, `space-8`.

## Accessibility

The browser traps focus, makes the page inert and returns focus on close.

## Keyboard

Escape closes. Put `autofocus` on the safe action.

## Limitations

Where `command` and `commandfor` are missing, the behavior module is needed to open and close a dialog from a button.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Blog](../recipes/blog.html), [Conference](../recipes/conference.html), [Cooking](../recipes/cooking.html), [Courses](../recipes/courses.html). Copy the page that is closest to yours and change its content.

[Popover](popover.md), [button](button.md).
