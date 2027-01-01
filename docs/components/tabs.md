# Tabs

Sections of one subject shown one at a time. Without the script every section is visible and the list links to them.

Example: [tabs.html](../examples/tabs.html). Example: [screen.html](../examples/screen.html). Example: [tabs-overflow.html](../examples/tabs-overflow.html).

## Anatomy

One wrapper with no gap holding `ul.rl-row[data-rl-tabs]` with links to ids, then the panels as siblings. Each panel keeps its heading. Buttons use `rl-button`.

## Variants

`data-rl-overflow="scroll"` on the list: the tabs stay in one line that scrolls, and the chosen one is brought into view. Without it they wrap.

## States

Selected: a 4px `accent` top edge and an outline open into the panel. Others: plane fill.

## Properties

`data-rl-tabs` on the list. `initTabs(root)` returns a function that restores the markup. On the list, `select(tab)` chooses a tab by its index or by the `id` of its panel.

Set on any ancestor: `--rl-tab-*`, `--rl-tabs-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-base`, `edge-strong`, `accent`, `ink`, `ink-soft`, `ground`, `plane`, `space-1`, `space-6`.

## Accessibility

WAI-ARIA tabs pattern with automatic activation: roles are added by the script.

## Keyboard

Left and Right arrows, Home, End and Space select. Tab moves to the panel.

## Limitations

The keyboard pattern needs the behavior module. Without it the tab links scroll to their sections and every panel stays visible.

## Related

The recipes use this component with no CSS of their own: [Conference](../recipes/conference.html), [Restaurant](../recipes/restaurant.html), [SaaS](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Accordion](accordion.md), [navigation](navigation.md).
