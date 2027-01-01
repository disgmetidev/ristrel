# Carousel

Slides in a row that scrolls and snaps, with previous and next buttons and dots. In `ristrel-interactive.min.css`.

Example: [carousel.html](../examples/carousel.html).

## Anatomy

`section.rl-carousel` with an `aria-label` holds a `ul.rl-carousel-track` and an `rl-carousel-bar`. The bar holds a button with `data-rl-scroll="prev"`, an empty `rl-carousel-dots` and a button with `data-rl-scroll="next"`. The behavior module connects the buttons and fills the dots; without it the slides scroll by touch, wheel and keys.

```html
<section class="rl-carousel" aria-label="Rooms" aria-roledescription="carousel">
  <ul class="rl-carousel-track" tabindex="0" aria-label="Slides">
    <li>First slide</li>
    <li>Second slide</li>
  </ul>
  <div class="rl-carousel-bar">
    <button class="rl-button" type="button" data-rl-scroll="prev">Previous</button>
    <div class="rl-carousel-dots" role="group" aria-label="Choose a slide"></div>
    <button class="rl-button" type="button" data-rl-scroll="next">Next</button>
  </div>
</section>
```

## Variants

`data-rl-columns` on the track, `2` or `3`: how many slides show at once when the carousel is wide enough (two from 40rem, three from 60rem).

## States

The dot of the first slide in view has `aria-current="true"`. A button at the end of the row has `aria-disabled="true"`. When the position changes the carousel emits `rl:change` with `detail.index`.

## Properties

Methods, on the carousel: `select(index)`, `next()` and `previous()`.

Set on any ancestor: `--rl-carousel-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-4`, `radius-card`, `accent`, `action-border`.

## Accessibility

Every slide stays in the page and in the reading order. The slides never move by themselves. Give the section and the track a name, and each picture its own `alt`. With reduced motion the buttons jump instead of sliding.

## Keyboard

Tab reaches the track, the buttons and the dots. The arrow keys scroll the track while it has the focus.

## Limitations

It does not start again after the last slide and it has no automatic play.

## Related

The recipes use this component with no CSS of their own: [Cooking](../recipes/cooking.html), [Hosting](../recipes/hosting.html). Copy the page that is closest to yours and change its content.

[Overlay](overlay.md) for a scroll row without controls, [Extras](extras.md).
