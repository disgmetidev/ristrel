# Customize

Everything the library draws is read from custom properties, at three levels. Set a property on any element and it applies to that element and its descendants.

## The three levels

{{levels}}

## When to use each

- Change a primitive to change a value everywhere it is used, such as the teal of the palette or one step of the spacing scale. Set it on `:root`.
- Change a semantic property to change a role, such as `--rl-accent` or `--rl-ink`. Every component that reads the role changes with it. [Theming](theming.md) shows a complete theme.
- Change a component property to change one component, or one component inside one region. Nothing else is affected.

Components read their own property first and the semantic role second, so a component property always wins over a role set on the same element or above it.

## Where the values are

- The default of every property is in [CSS variables](css-variables.md), with its effect.
- The palette and the scales are in [Tokens](tokens.md).
- Light and dark values are set by the browser, or by `data-rl-theme`; see [Color modes](color-modes.md).
- What the stylesheet weighs and what a project can leave out is in [Optimize](optimize.md).

## Related

[Theming](theming.md), [Tokens](tokens.md), [Optimize](optimize.md).
