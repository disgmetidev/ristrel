# Marquee

A line of words that moves without end and can be stopped. In `ristrel-stage.min.css`; it needs no script.

Example: [marquee.html](../examples/marquee.html).

## Anatomy

`rl-marquee` holds a track with the same list twice, the second with `aria-hidden="true"`, and a label with a checkbox that stops it.

```html
<div class="rl-marquee">
  <div class="rl-marquee-track">
    <ul><li>Identity</li><li>Packaging</li><li>Signs</li></ul>
    <ul aria-hidden="true"><li>Identity</li><li>Packaging</li><li>Signs</li></ul>
  </div>
  <label class="rl-marquee-pause"><input type="checkbox"> Pause</label>
</div>
```

`rl-marquee-track` holds the list twice, and `rl-marquee-pause` is the control that stops it.

## Variants

`data-rl-tilt="up"` or `"down"`: the line is on a slope. `data-rl-tint` gives it a ground.

## States

Moving or stopped. The checkbox holds the state, so it stays stopped until it is unchecked.

## Properties

Set on any ancestor: `--rl-marquee-duration`, the time of one turn, 30 seconds. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-6`, `text-xl`, `font-heading`, `field-edge`.

## Accessibility

WCAG 2.2.2 asks for a way to stop what moves for more than five seconds. The checkbox is that way: do not hide it. `ristrel check` warns when it is missing. The line also stops under the pointer and while the focus is inside. With reduced motion it does not move, the copy is not drawn, the words wrap and the checkbox is not there.

## Keyboard

Tab reaches the checkbox. Space stops and starts the line.

## Limitations

Both lists are written by hand and have to be the same. Links inside the copy would be read by the keyboard twice: do not put controls in the line.

## Related

The recipes use this component with no CSS of their own: [Kinetic](../recipes/kinetic.html), [Shop](../recipes/shop.html), [Studio](../recipes/studio.html). Copy the page that is closest to yours and change its content.

[Stage](stage.md), [motion](motion.md).
