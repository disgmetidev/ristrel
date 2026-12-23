# Accordion

Sections that open and close, on the native `details` element.

Example: [accordion.html](../examples/accordion.html).

## Anatomy

`details.rl-accordion` > `summary` and content. Put the items next to each other.

## Variants

Items with the same `name` keep one open.

## States

Open or closed, shown by the native marker. Hover: plane fill and underline.

## Properties

Set on any ancestor: `--rl-accordion-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `edge-field`, `accent`, `ink-soft`, `plane`, `control-medium`, `space-3`, `space-4`.

## Accessibility

The chevron replaces the native marker; the expanded state still comes from `details`. A summary is not a heading. Add a heading above the group.

## Keyboard

Enter and Space toggle.

## Related

The recipes use this component with no CSS of their own: [Hosting](../recipes/hosting.html), [Restaurant](../recipes/restaurant.html), [Saas](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Tabs](tabs.md).
