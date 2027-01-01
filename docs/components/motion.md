# Motion

Hover effects, timed changes, blocks that enter when the page opens or as they are scrolled to, and the entry of dialogs, popovers and toasts, in the optional file `ristrel-motion.min.css`.

Example: [motion.html](../examples/motion.html).

## Anatomy

Loading the file is enough for dialogs, popovers and toasts. The rest are attributes on any block, and they can be combined.

```html
<ul class="rl-grid" data-rl-cols="1 sm:3" data-rl-enter="stagger">
  <li class="rl-surface" data-rl-hover="lift"><h3>Lift</h3><p>Rises under the pointer.</p></li>
  <li class="rl-surface" data-rl-hover="grow"><h3>Grow</h3><p>Gets a little larger.</p></li>
  <li class="rl-surface" data-rl-hover="glow"><h3>Glow</h3><p>Takes a ring of the accent color.</p></li>
</ul>
```

## Variants

- `data-rl-hover="lift"`, `"grow"`, `"zoom"` or `"glow"`: what happens to the block under the pointer. `zoom` is for a block with a picture.
- `data-rl-transition`: a change of color, border, shadow or place takes 200 ms; `"fast"` takes 120 and `"slow"` 450.
- `data-rl-enter`: the block rises once, when the page opens. `"fade"` and `"scale"` change how, and `"stagger"` moves its children one after the other.
- `data-rl-reveal`: the same entry as the block is scrolled to, with `"fade"` and `"scale"`.

`lift` and `zoom` on an `rl-card` or an `rl-tile` come from the patterns file and look the same.

## States

Open or closed, held by the element.

## Properties

Set on any ancestor: `--rl-motion-duration`, `--rl-hover-lift`, `--rl-hover-grow`, `--rl-hover-zoom`, `--rl-enter-duration`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`duration-state`, `ease-state`.

## Accessibility

Everything in this file is inside `prefers-reduced-motion: no-preference`. With reduced motion nothing moves and every block is shown. A block with `lift` that takes the focus of the keyboard rises too. Hover adds nothing that is not in the page: do not hide content behind it. Where scroll timelines are missing, a revealed block is shown from the start.

## Keyboard

Nothing changes.

## Related

The recipes use this component with no CSS of their own: [Blog](../recipes/blog.html), [Hosting](../recipes/hosting.html), [Store](../recipes/store.html). Copy the page that is closest to yours and change its content.

[Scroll motion](scroll-motion.md) for what follows the scroll, [motion module](motion-module.md), [dialog](dialog.md), [popover](popover.md), [extras](extras.md).
