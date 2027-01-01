# Surfaces

A panel, a shadow for any element, and a glass variant, in a file of their own.

Example: [surfaces.html](../examples/surfaces.html).

## Anatomy

`ristrel-surfaces.min.css` is imported after the main stylesheet. The main stylesheet does not contain it.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/surfaces.css';

.offer { --rl-glass-blur: 8px; }
```

`rl-surface` is a bordered panel with padding, on a `section`, `div`, `article` or `li`. It is square, like the rest of Plano. `data-rl-elevation` adds a shadow to any element, not only to a surface.

```html
<section class="rl-surface" data-rl-elevation="2" data-rl-shape="large" aria-labelledby="t">
  <h2 id="t">Hill mill</h2>
  <p>Open 7:30 to 15:30.</p>
</section>
```

## Variants

- `data-rl-level="2"` floats a surface and `"3"` is for what sits over the page: a lighter fill and a deeper shadow.
- `data-rl-elevation` `1`, `2` or `3`: a shadow that grows. Without it, or with `0`, there is none.
- `data-rl-shape="large"` or `"pill"` on `rl-surface`: a radius of 12px. A panel does not take the pill radius, because 999px on a tall box is not a pill. The attribute is the same one [Primitives](primitives.md) uses for buttons and fields.
- `data-rl-surface="glass"`: a background that is the raised color at 80%, with the content behind it blurred.

## States

None. A surface does not respond to the pointer. If the whole panel is a link, make the link inside it cover it with the stretched-link helper.

## Properties

Set on any ancestor: `--rl-surface-*`, `--rl-glass-*`. The shadows are `--rl-shadow-1`, `--rl-shadow-2` and `--rl-shadow-3`, with one value for light and one for dark. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`raised`, `line`, `ink`, `edge-thin`, `space-6`, `radius-none`.

## Accessibility

- Glass keeps the text readable over any picture: at 80% the text color reaches 4.5:1 against the worst background (pure black or pure white behind it), in light and dark. This is checked with arithmetic on the colors, not on a particular photograph. Lower `--rl-glass-bg` opacity and that guarantee is yours.
- Glass becomes a solid panel when the person asks for reduced transparency, when the engine cannot blur, and in forced colors, where it also keeps its border.
- A shadow is not information. Never use elevation alone to say that something is selected or open.
- Name a section with `aria-labelledby` when it has a heading.

## Keyboard

None.

## Limitations

- The shadows are three fixed steps. For another one, set `box-shadow` outside any layer.
- `--rl-glass-blur` applies where the unprefixed `backdrop-filter` is supported. An engine that only knows the prefixed form blurs by 12px whatever the property says.
- Blur costs painting time on large areas. Keep glass for one or two panels in view.
- Reduced transparency is a recent media feature. Engines that do not know it keep the blur, which is still readable by the 80% rule.
- Elevation does not move the element in the stacking order.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Dashboard](../recipes/dashboard.html), [Hosting](../recipes/hosting.html), [Restaurant](../recipes/restaurant.html), [SaaS](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Primitives](primitives.md), [Labels](labels.md), [Notice](notice.md).
