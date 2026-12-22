# Approach

Ristrel styles native HTML. The element says what something is, a class names the component, a data attribute
picks a variant, and the browser holds the state.

## Names

- A class is a component: `rl-button`, `rl-table`, `rl-dialog`. Every public name starts with `rl-`.
- A data attribute is a variant: `data-rl-emphasis="solid"`, `data-rl-tone="alert"`, `data-rl-size="small"`.
- State comes from native attributes: `disabled`, `open`, `aria-current`, `aria-invalid`, `aria-pressed`.

The complete list of public names is generated from the sources into `docs/internal/SURFACE.md`.

## Three surfaces

The shape of an element says what it does. A press, a field and a container each have one shape.

| Surface | Shape | Used by |
|---|---|---|
| Action | Closed outline with 6px corners; filled when primary | Buttons, selected tab, skip link |
| Field | Outline with a heavy bottom border, square | Text inputs, `select`, `textarea` |
| Container | 1px rules, no radius | Accordion, table, notice, popover, dialog |

The reasons and the rules that follow are in [Design](design.md).

## Color has a meaning

`accent` means link, focus, primary and current. `alert` means error or destruction. Color is never the only
signal: links are underlined, focus is a 3px ring, a primary action is a filled box, a current item has a bar.

## Layers

The stylesheet declares five cascade layers in this order: `rl.reset`, `rl.tokens`, `rl.layout`,
`rl.components`, `rl.utilities`. CSS that is not in a layer beats all of them, so a project can change a
component without raising specificity.

## Custom properties

Values live in custom properties at three levels: primitive (palette and scales), semantic (roles such as
`--rl-accent`) and component (`--rl-button-radius`). Set one on any element and it applies to that subtree.
See [Theming](theming.md) and [CSS variables](css-variables.md).

## Behavior is optional

Almost everything is CSS. A small module adds what CSS cannot: the keyboard pattern of tabs, error messages
on forms and the `command` attribute in browsers that lack it. See [JavaScript](javascript.md).

## Related

[Installation](installation.md), [Limitations](limitations.md).
