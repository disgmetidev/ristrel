# Overlay

A picture that fills its box, a scrim and a layer of text over it, and a row that scrolls sideways, in a file of their own.

Example: [overlay.html](../examples/overlay.html).

## Anatomy

`ristrel-overlay.min.css` is imported after the main stylesheet. The main stylesheet does not contain it.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/overlay.css';

.hero { --rl-media-min: 28rem; }
```

`rl-media` is the box. The picture, the scrim and the `rl-overlay` layer all sit in the same grid cell, so the box is as tall as the picture or its minimum height, whichever is larger, and grows if the layer has more text than that.

```html
<div class="rl-media" data-rl-scrim="dark">
  <img src="yard.jpg" alt="" width="1600" height="900">
  <div class="rl-overlay rl-stack">
    <h2>Cut to length</h2>
    <p>Oak and pine, planed the same day.</p>
  </div>
</div>
```

## Variants

- `data-rl-scrim="dark"`: a dark veil over the whole picture, with light text.
- `data-rl-scrim="light"`: a light veil, with dark text.
- `data-rl-scrim="bottom"`: a dark gradient that starts at about a third of the height and is as strong as `dark` at the bottom. Put the text at the bottom, which is where the layer sits by default.
- `data-rl-scrim="side"`: from 64rem, as strong as `dark` over the first 55% from the start side and clear at the other; the content of the layer is held to 30rem so that it stays in the dark part. Narrower, the same as `dark`.
- `data-rl-scrim="fade"`: the picture ends in the color of the `rl-card` that holds it. The text keeps the colors of the page, in light and in dark. Put it in the lower 40% of the box, which is where the layer sits by default: from there down it reaches 4.5:1 over any picture.
- No attribute: no scrim. The text is yours to keep readable. An `rl-icon-button` has a ground of its own there, and an `rl-media` that is a cell of an `rl-bento` has a dark one under its text.
- `data-rl-hint="fade"` on `rl-scroll-row`: the end of the row fades while there is more to scroll to. Where the engine has scroll timelines the fade goes away when the row reaches its end; elsewhere it stays. It is off while the row has focus, so the focus ring is whole.

`rl-scroll-row` is a list that scrolls sideways. It needs `tabindex="0"` and a name, so that a keyboard can reach it. Without a hint, the last visible item is cut with no sign that there is more: add `data-rl-hint="fade"` or show part of the next item.

```html
<ul class="rl-scroll-row" tabindex="0" aria-label="Offcuts">
  <li class="rl-surface">Oak</li>
  <li class="rl-surface">Pine</li>
  <li class="rl-surface">Ash</li>
</ul>
```

## States

None. A scroll row snaps its items to the start edge when you stop near one, and does not force it.

## Properties

Set on any ancestor: `--rl-media-*`, `--rl-scrim-*`, `--rl-overlay-*`, `--rl-scroll-row-*`. `--rl-on-media-accent` sets the accent color inside the layer. The sides of the layer follow the page column: its text starts where an `rl-page` or `rl-band` text starts, at any window width. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`plane`, `ink`, `accent`, `space-2`, `space-4`, `space-6`, `measure-page`.

## Accessibility

- The scrim has the strength that keeps the text readable over any picture: the text color reaches 4.5:1 against the worst case, a picture that is pure white behind a dark scrim or pure black behind a light one. This is checked with arithmetic on the colors, not on a particular photograph. Lower `--rl-scrim-strength` and that guarantee is yours.
- The scrim guarantees the contrast of the text color, and of the accent color inside the layer, and nothing else. Inside the layer the accent is the page accent mixed 70% toward the scrim, so a link and the fill of a solid button keep 4.5:1 and 3:1 against the worst picture. That is checked for every theme in `themes.css`. `--rl-on-media-accent` replaces it, and then the contrast is yours to check. Any other color you put in the layer is not covered: a border, an icon, a badge or a custom color can fail over a picture.
- The scrim sets the color scheme of the box, so the tokens that change with light and dark follow the scrim and not the page.
- In forced colors the scrim is removed and the layer becomes a plain box with the system colors.
- A picture that carries no information, such as a mood photograph behind a heading, takes `alt=""`. A picture that carries information keeps its description, and the layer is not the place to put it.
- A scroll row with a name and `tabindex="0"` can be scrolled with the arrow keys once it has focus. Do not hide content in it that cannot be reached another way.

## Keyboard

- Tab: reaches a scroll row.
- Arrow left and right: scroll the row, while it has focus.

## Limitations

- Text over a picture is only as readable as the scrim makes it. A small light caption on a busy photograph without a scrim fails whatever this file does.
- The scrim is a flat color or one gradient. For a different shape, set `background` on the box outside any layer.
- Blur behind a glass surface in the layer is described in [Surfaces](surfaces.md).
- A scroll row has no buttons and no indicator. Show part of the next item, as the default width of 16rem tends to do, so that it is clear that there is more.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Courses](../recipes/courses.html), [Kinetic](../recipes/kinetic.html), [Restaurant](../recipes/restaurant.html), [Store](../recipes/store.html). Copy the page that is closest to yours and change its content.

[Surfaces](surfaces.md), [Primitives](primitives.md), [Media](media.md).
