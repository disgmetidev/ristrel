# Skip link

A link to the main content, visible when it has focus (WCAG 2.4.1).

Example: [skip.html](../examples/skip.html).

## Anatomy

`a.rl-skip href="#main"` as the first element of `body`; `main id="main"`.

## Variants

None.

## States

Hidden by clipping until focused.

## Properties

Set on any ancestor: `--rl-skip-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-base`, `ink`, `ground`, `radius-button`, `space-2`, `space-3`.

## Accessibility

It stays in the accessibility tree while hidden.

## Keyboard

First Tab stop; Enter moves to the content. Safari includes links in Tab order only if the user enables it.

## Related

[Navigation](navigation.md).
