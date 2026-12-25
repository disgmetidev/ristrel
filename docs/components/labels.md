# Labels

A badge for a status, a pill for a filter or a tag, a rating of stars and the class of an icon, in a file of their own.

Example: [labels.html](../examples/labels.html).

## Anatomy

`ristrel-labels.min.css` is imported after the main stylesheet. The main stylesheet does not contain it.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/labels.css';

.product { --rl-rating-size: 1rem; }
```

`rl-badge` is a short boxed label on a `span`. `rl-pill` is a rounded label on a `span`, an `a` or a `button`. `rl-rating` is five stars drawn by the stylesheet, filled up to `data-rl-value`.

```html
<span class="rl-badge" data-rl-tone="accent">In stock</span>
<button class="rl-pill" type="button" aria-pressed="true">1.2 m</button>
<span class="rl-rating" role="img" aria-label="Rated 4.5 out of 5" data-rl-value="4.5"></span>
```

`rl-chip` is the same label as `rl-badge`, the name used beside figures and tables. It takes `data-rl-tone="ok"` and `"warn"` too.

### Icons

`rl-icon` sizes an inline `svg` of 24 by 24, and takes the color of the text. A button that holds only an icon is an `rl-icon-button`, 44 px square, and its name is an `aria-label`.

```html
<button class="rl-button rl-icon-button" type="button" aria-label="Add to the bag">
  <svg class="rl-icon" data-rl-size="md" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5V19M5 12H19"/></svg>
</button>
```

## Variants

- `data-rl-tone` on `rl-badge`: `accent` or `alert`. Without it the badge is a quiet box.
- `data-rl-size` on `rl-icon`: `sm`, `md`, `lg`, `xl` for 16, 20, 24 and 32 px, or `text` for the size of the text around it. The numbers `16`, `20`, `24` and `32` work too.
- `data-rl-stroke` on `rl-icon`: `thin` or `bold`, a line of 1 or 2 units of the 24 unit grid. Without it the line is 1.5.
- `data-rl-value` on `rl-rating`: `0` to `5` in steps of `0.5`.

## States

- A pill that is a link or a button changes its background under the pointer.
- `aria-pressed="true"` on a button pill, or `aria-current` on a link pill, fills it. The pressed state is also a change of text color, not only of fill.
- Keyboard focus uses the focus ring of the main stylesheet.

## Properties

Set on any ancestor: `--rl-badge-*`, `--rl-pill-*`, `--rl-rating-*`, `--rl-icon-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md). A pill takes its radius from `--rl-pill-radius`, then from `--rl-radius-pill` of [Primitives](primitives.md), then 999px.

## Tokens

`plane`, `ground`, `ink`, `ink-soft`, `accent`, `alert`, `edge-thin`, `text-sm`, `space-2`, `space-3`, `control-small`.

## Accessibility

- A badge is text. Its meaning is in the words ("Last 3"), not in the color. In forced colors the border stays.
- A rating has no text of its own. Give it `role="img"` and an `aria-label` that says the value and the scale, and show the number and the count next to it, as the example does.
- A pill that filters or toggles needs `aria-pressed`. A pill that is a link to the current page needs `aria-current`. A plain `span` pill is a label and nothing more.
- A pill is at least 32 px high. The stars of a rating are not controls: there is no way to set a rating here.
- Contrast of the badge tones and the selected pill is the contrast of `ground` on `accent` and on `alert`, checked in both modes.

## Keyboard

Pills that are links or buttons use the keys of a link or a button. Nothing else here takes focus.

## Limitations

- A rating shows a value. It does not collect one: for a form field use radio buttons.
- The star is a mask, so it is one color. Each half step is drawn as a cut through a star, not as a half star.
- A pill does not close, truncate or wrap its text in a special way.
- The filled star is also the solid variant of `star` in `@disgmetidev/ristrel-icons`; the rating does not need the icon package.

## Related

The recipes use this component with no CSS of their own: [Blog](../recipes/blog.html), [Cooking](../recipes/cooking.html), [Courses](../recipes/courses.html), [Dashboard](../recipes/dashboard.html), [Hosting](../recipes/hosting.html). Copy the page that is closest to yours and change its content.

[Primitives](primitives.md), [Button](button.md).
