# Navigation bar

A top bar whose links are a line on a wide window and a menu on a narrow one, written once. In `ristrel-interactive.min.css`, over the `rl-header` of `ristrel-patterns.min.css`.

Example: [navbar.html](../examples/navbar.html).

## Anatomy

`header.rl-header` holds the brand, a `nav.rl-nav` with `popover` and an `id`, and an `rl-row` with the actions. The `rl-menu-button` opens the navigation with `popovertarget`; it shows only when the links do not. It is drawn as an icon, and as a cross while the menu is open; the text inside is its name.

```html
<header class="rl-header">
  <a class="rl-brand" href="/">Harbor</a>
  <nav class="rl-nav" id="site-nav" popover aria-label="Main">
    <ul class="rl-row">
      <li><a href="/" aria-current="page">Overview</a></li>
      <li><a href="/routes">Routes</a></li>
    </ul>
  </nav>
  <div class="rl-row">
    <a class="rl-button" data-rl-emphasis="solid" href="/book">Book</a>
    <button class="rl-button rl-menu-button" type="button" popovertarget="site-nav">Menu</button>
  </div>
</header>
```

## Variants

- `data-rl-collapse="small"` or `"large"` on the header: the links collapse under 36rem or 64rem. The default is 48rem.
- `data-rl-side="start"` or `"end"` on the `nav`: the menu is a panel on that side, over a backdrop. Put an `rl-close` with `popovertarget` and `popovertargetaction="hide"` as its first child.

### Theme button

For the light and the dark, a button with `rl-theme-button` and `data-rl-theme-toggle` draws a moon or a sun and changes the page. It needs the behavior module.

```html
<button class="rl-button rl-theme-button" type="button" role="switch" aria-checked="false" aria-label="Dark theme" data-rl-theme-toggle></button>
```

### Sections of the same page

When the links go to sections of the same page, `data-rl-spy` on the `nav` marks the one that is read. Do not write `aria-current` by hand on those links: it would stay on the first. See [scrollspy](scrollspy.md).

## States

Open or closed on a narrow window, held by the popover. On a wide one the links are always in the line. `aria-current="page"` marks the current link.

## Properties

Set on any ancestor: `--rl-header-*`, `--rl-nav-*`, `--rl-drawer-*`, `--rl-close-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`ground`, `line`, `space-3`, `space-4`, `space-6`, `control-large`, `text-lg`, `shadow-3`, `backdrop`.

## Accessibility

The list is in the page once, so nothing is read twice. The browser reports the state of the button (`popovertarget` sets it). A link of the menu is at least 44 px high.

## Keyboard

Enter or Space opens the menu, Escape closes it and returns the focus to the button. With the behavior module a link that goes to a place in the same page closes the menu.

## Limitations

The page behind the menu can still scroll. For a panel that makes the rest of the page inert use a [dialog](dialog.md) with `data-rl-side`.

## Related

The recipes use this component with no CSS of their own: [Courses](../recipes/courses.html), [News](../recipes/news.html), [Shop](../recipes/shop.html), [Studio](../recipes/studio.html). Copy the page that is closest to yours and change its content.

[Patterns](patterns.md), [Navigation](navigation.md), [Popover](popover.md).
