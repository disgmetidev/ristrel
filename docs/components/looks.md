# Looks for a studio

Five looks with a strong character, for agencies, portfolios and launches. Each one is shown in light and in dark. In `ristrel-themes.min.css`.

Example: [looks.html](../examples/looks.html).

## Anatomy

`data-rl-look` on `html`, or on any element. `data-rl-theme` on the same element fixes the mode; without it the look follows the system.

```html
<section class="rl-band" data-rl-look="kinetic" data-rl-theme="dark" aria-labelledby="say">
  <h2 class="rl-display" id="say">Say it big.</h2>
  <p>Very narrow and very large type.</p>
</section>
```

## Variants

- `brutalist`: black and white, lines of three pixels, no radius, a hard shadow and one loud accent, blue in light and yellow in dark.
- `editorial-mag`: a high-contrast serif in italics for the titles, a wine accent and wide spacing.
- `kinetic`: narrow and very heavy titles, up to 14rem, on white or black, with an orange accent.
- `mono`: greys, and blue only for the links and the focus.
- `glass-aurora`: a gradient under the page and surfaces that let it through. Without `backdrop-filter`, or when the system asks for less transparency, the surfaces are solid.

## States

None.

## Properties

The same as the other [themes](themes.md), and four tints, `--rl-tint-1` to `--rl-tint-4`, for the shapes and grounds of the [stage](stage.md).

## Tokens

The eight color roles, `font-display`, `font-body`, `radius-*`, `edge-*`, `shadow-*`, `space-*`.

## Accessibility

`scripts/themes.js` checks each look in light and in dark: text, soft text, links, alerts and the text of a button at 4.5:1 on every ground; the edge of a field and of a button at 3:1; a title over each tint at 4.5:1; and, in `glass-aurora`, the text over the lightest and the darkest point of the gradient. axe reads the example above in both modes.

## Keyboard

None.

## Limitations

- The faces are those of the system. `kinetic` uses Impact or a narrow face where there is one: on Android it can be Roboto Condensed. To have the same face everywhere, load [your own](../site/typography.md).
- `mono` and `sober-consulting` have the same shapes. The color is what tells them apart.
- The gradient of `glass-aurora` is drawn on the element with the look. A panel with a ground of its own covers it.

## Related

The recipes that use them: [Studio](../recipes/studio.html), [Scrollstory](../recipes/scrollstory.html), [Kinetic](../recipes/kinetic.html), [Inbox](../recipes/inbox.html), [Taskboard](../recipes/taskboard.html).

[Themes](themes.md), [stage](stage.md).
