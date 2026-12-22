# Code block and key

A block of code under a strip that names its language and holds its actions, and a framed key name.

Example: [code.html](../examples/code.html).

## Anatomy

`div.rl-code` > `div.rl-code-head` and `pre` > `code`. The head holds the language name and, if needed, a quiet
button. A key is `kbd.rl-kbd`.

## Variants

None.

## States

None. Copying is written by the application.

## Properties

Set on any ancestor: `--rl-code-*`, `--rl-kbd-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`font-code`, `line`, `raised`, `plane`, `ink-soft`, `text-sm`.

## Accessibility

A block that scrolls must be reachable by keyboard: give the `pre` `tabindex="0"` and a name. No syntax colors
are provided.

## Keyboard

Tab reaches the actions and the `pre`; arrow keys scroll it.

## Related

[Button](button.md).
