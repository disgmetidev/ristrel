# Color modes

Light and dark come from the system, through `light-dark()` in every semantic color. A page needs no extra
code to follow the system setting.

## Force a mode

`data-rl-theme="light"` or `"dark"` on any element sets the color scheme of that element and its subtree. It
also sets the text color and the background there, so a dark panel can sit on a light page.

```html
<section data-rl-theme="dark">
  <h2>Night shift</h2>
</section>
```

## A mode chosen by the person

The library does not store a choice. An application that offers a switch keeps it, and sets the attribute on
`html`. To avoid a flash of the wrong mode, set it from a script in the `head`, before the first paint. This is
the script of this site:

```js
{{theme}}
```

## Change a color in one mode

A semantic color is `light-dark(light, dark)`. Set the whole value to change both modes:

```css
:root { --rl-accent: light-dark(#8a4b00, #f2b866); }
```

## Other preferences

- `prefers-contrast: more` makes `ink-soft` the same as `ink` and thickens the edges.
- `prefers-reduced-motion: reduce` sets the duration of state changes to zero.
- Forced colors: the system colors take over. `Highlight` fills the primary button and the selected tab.

## Related

[Theming](theming.md), [Accessibility](accessibility.md).
