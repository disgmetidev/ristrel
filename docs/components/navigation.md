# Navigation and pagination

Covered by native HTML: a list of links in `nav`, with `aria-current="page"` on the current one. Plain links need no class.
`rl-nav` styles a list of places without underlines.

Example: [navigation.html](../examples/navigation.html). Example: [nav.html](../examples/nav.html). Example: [skip.html](../examples/skip.html).

## Anatomy

`nav aria-label` > `ul.rl-stack` or `ul.rl-row` > `li` > `a`. Pagination is the same, with `aria-label="Page 2"` on numbered links.

## Variants

`nav.rl-nav` around the list: links are not underlined, and the current one is raised with a bar at its start in
`rl-stack` or under it in `rl-row`. Use it for site and section navigation, not for links inside text.

Vertical with `rl-stack`, horizontal with `rl-row`. Pagination is a row of links. Steps are an ordered list with `aria-current="step"`:

```html
<nav aria-label="Order steps">
  <ol>
    <li><a href="#timber">Choose timber</a></li>
    <li><a href="#delivery" aria-current="step">Delivery details</a></li>
    <li>Confirm</li>
  </ol>
</nav>
```

A finished step is a link; a step not yet reachable is plain text.

## States

Current: ink, heavy weight, no underline. The rule applies to links without a class inside `nav`. Links in a row are at least 32px in both directions.

## Properties

Set on any ancestor: `--rl-nav-*`, `--rl-link-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`ink`, `accent`, `control-small`, `weight-heavy`, `space-2`.

## Accessibility

Name each `nav`. `aria-current` carries the state.

## Keyboard

Native links.

## Related

The recipes use this component with no CSS of their own: [Store](../recipes/store.html), [Dashboard](../recipes/dashboard.html), [Settings](../recipes/settings.html), [Saas](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Breadcrumb](breadcrumb.md), [skip link](skip-link.md).
