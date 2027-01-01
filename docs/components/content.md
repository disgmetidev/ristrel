# Content

Small titles, a quote, a rule, a meter and a slider with its track filled. In `ristrel-content.min.css`.

Example: [content.html](../examples/content.html).

## Anatomy

Plain elements, with no class: `h4`, `h5`, `h6`, `blockquote`, `hr`, and `figcaption` in a `figure`. Two have a class or an attribute.

```html
<p id="disk">Disk: 62 of 100 GB</p>
<meter class="rl-meter" min="0" max="100" low="70" high="90" optimum="20" value="62" aria-labelledby="disk">62 of 100 GB</meter>
<div class="rl-field">
  <label class="rl-label" for="volume">Volume</label>
  <input class="rl-range" data-rl-filled id="volume" type="range" min="0" max="100" value="40">
</div>
```

## Variants

`data-rl-filled` on an `rl-range`: the track up to the handle takes the accent.

## States

`rl-meter` takes the accent in its best part, the soft ink next to it and the alert color in the worst one. `low`, `high` and `optimum` decide which. `data-rl-size="small"` makes the bar 6px thick, for a card with several.

## Properties

Set on any ancestor: `--rl-range-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`text-md`, `text-sm`, `accent`, `alert`, `ink-soft`, `line-strong`.

## Accessibility

- The color of a meter is not enough to say that something is wrong. Write it in the text beside it.
- A `blockquote` with a source goes in a `figure`, with the source in the `figcaption`.
- In forced colors the meter is the one of the browser.
- With a coarse pointer, a finger, the small controls grow from 36 to 44 px. This file does it by changing `--rl-control-small`, so everything that uses that size grows with it.

## Keyboard

The slider keeps the keys of the browser.

## Limitations

- Lists in running text keep the markers of the browser.
- The filled track is drawn with a shadow in Chromium and WebKit, and with the progress part of the slider in Firefox.

## Related

The recipes use this component with no CSS of their own: [Hosting](../recipes/hosting.html), [News](../recipes/news.html), [Shop](../recipes/shop.html), [Studio case](../recipes/studio-case.html). Copy the page that is closest to yours and change its content.

[Typography](../site/typography.md), [Range](../site/forms-range.md), [primitives](primitives.md).
