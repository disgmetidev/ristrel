# Theming

A theme is a set of custom properties. Set them on `:root` for the whole page, or on any element for its
subtree.

## Three levels

| Level | Example | Set it on |
|---|---|---|
| Primitive: palette and scales | `--rl-color-teal-700`, `--rl-space-4` | `:root` |
| Semantic: roles shared by components | `--rl-accent`, `--rl-ink`, `--rl-radius-button` | `:root`, or any element |
| Component: one component and one state | `--rl-button-radius`, `--rl-link-color` | Any element |

The semantic and component hooks are not declared by the library, so a value set on an ancestor reaches the
component. Every property, its default and its effect is listed in [CSS variables](css-variables.md).

## Change a component

```css
.billing { --rl-button-radius: 0; --rl-link-color: var(--rl-ink); }
```

Everything inside `.billing` changes. Nothing else does.

## Change a role

A semantic property changes every component that reads it. The palette of a theme is usually the
`ground`, `raised`, `plane`, `ink`, `ink-soft`, `line` and `accent` roles.

```css
{{ledger}}
```

The home page of this site shows one markup in each of the themes of `themes.css`; only `data-rl-look` changes between the panels.

## Check the contrast

The library checks the contrast of its own pairs by script. A theme you write is yours to check:
text needs 4.5:1 and the boundary of a control needs 3:1 against its surface.

## Related

[Color modes](color-modes.md), [Tokens](tokens.md).
