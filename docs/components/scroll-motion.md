# Scroll motion

Blocks that enter, move at another speed or stay in place while the page is scrolled, and scenes that enter in order. In `ristrel-motion-scroll.min.css`, with no script.

Example: [scroll-motion.html](../examples/scroll-motion.html).

## Anatomy

`data-rl-motion` on any block, with the name of a preset.

```html
<section class="rl-stack">
  <h2 data-rl-motion="clip">Uncovered from the top</h2>
  <ul class="rl-grid" data-rl-cols="1 sm:3" data-rl-stagger="rise">
    <li class="rl-surface">One</li>
    <li class="rl-surface">Two</li>
    <li class="rl-surface">Three</li>
  </ul>
</section>
```

A pinned scene: `rl-scene` has two children, a block with `data-rl-motion="pin"` and an `rl-scene-steps` that passes beside it.

```html
<div class="rl-scene">
  <div data-rl-motion="pin"><div class="rl-ratio" data-rl-ratio="5x4"><div class="rl-placeholder" role="img" aria-label="Placeholder for the map"></div></div></div>
  <ol class="rl-scene-steps">
    <li class="rl-stack"><h3>Leave the port</h3><p>The map stays in its place.</p></li>
    <li class="rl-stack"><h3>Turn north</h3><p>The text passes beside it.</p></li>
  </ol>
</div>
```

A timed scene: `rl-sequence`, with `data-rl-step="1"` to `"9"` on its parts. It plays once, when the page opens.

```html
<div class="rl-sequence">
  <h2 data-rl-step="1">First the title</h2>
  <p data-rl-step="2">Then the text.</p>
</div>
```

## Variants

| Preset | What it does |
|---|---|
| `fade` | The opacity |
| `rise` | Comes from below |
| `scale` | Grows from a little smaller |
| `clip` | Is uncovered from the top |
| `slide-left`, `slide-right` | Comes in from the side |
| `parallax` | Moves at another speed; `data-rl-depth="1"` to `"5"` says how much |
| `pin` | Stays while the text beside it passes |
| `progress` | A line at the top with the part of the page that has been read |

`data-rl-depth`, from `1` to `5`, says how far a `parallax` block moves.

- `data-rl-delay="1"` to `"5"`: the entry starts a step later.
- `data-rl-stagger="fade"`, `"rise"` or `"scale"` on a parent: its children enter one after the other.

## States

An entry is tied to the scroll and not to the time: it goes back when the page goes back. It ends when the block is in the window.

## Properties

Set on any ancestor: `--rl-pin-top`, `--rl-scene-step`, `--rl-sequence-step`, `--rl-enter-duration`, `--rl-parallax-step`, `--rl-progress-color`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`space-6`, `space-8`, `duration-enter`, `ease-state`, `accent`.

## Accessibility

- With `prefers-reduced-motion: reduce` no preset runs: every block is in its place and the progress line is not drawn. A test checks it for each preset.
- Nothing waits for a script to be shown. In a browser without scroll timelines the blocks are on the page from the start; `pin` works there, because it is only a sticky position.
- The progress line is decoration: `aria-hidden="true"`.

## Keyboard

Nothing changes. A block that has the focus is in the window, so its entry is over.

## Limitations

- Scroll timelines are missing in some browsers in use; there the page is still. See [Browser support](../site/browsers.md).
- Only `opacity`, `transform` and `clip-path` move. A preset sets `transform`: do not put one on a block that has another transform.
- Do not put `parallax` on text that is read: it moves while it is read.

## Related

The recipes use this component with no CSS of their own: [Conference](../recipes/conference.html), [Kinetic](../recipes/kinetic.html), [Scrollstory](../recipes/scrollstory.html), [Studio case](../recipes/studio-case.html). Copy the page that is closest to yours and change its content.

[Motion module](motion-module.md), [motion](motion.md), [stage](stage.md).
