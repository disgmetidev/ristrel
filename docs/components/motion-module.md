# Motion module

What needs a script: type that enters by letters, a number that counts, a scene that waits, a ring that follows the pointer and a transition between pages. In `behavior/motion.js`, apart from the rest.

Example: [kinetic-type.html](../examples/kinetic-type.html).

## Anatomy

The module reads attributes and adds no styles to the page.

```html
<h2 class="rl-mega" data-rl-split="letters">Loud and clear</h2>
<p><strong data-rl-count>12,480</strong> posters printed</p>
```

```js
import { initMotion } from '@disgmetidev/ristrel/behavior/motion';

const stop = initMotion(document);
```

`data-rl-count` goes on a number, with or without a unit. With `data-rl-cursor` the module draws the ring in an `rl-cursor`, a `span` out of reach of the pointer and of a screen reader.

## Variants

| Function | Attribute | What it does |
|---|---|---|
| `initSplit(root)` | `data-rl-split="letters"`, `"words"` or `"lines"` | The text enters piece by piece, once, when it is seen |
| `initCount(root, { ms })` | `data-rl-count` | Counts from zero to the number as it is written |
| `initSequence(root)` | `rl-sequence` | A scene under the first window waits until it is seen |
| `initCursor(root)` | `data-rl-cursor` | A ring follows the mouse inside the block. Off unless the attribute is there |
| `initMotion(root, { ms })` | All of them | Runs the four |
| `initTransitions()` | None | A cross-fade between two pages of the same site. It is not part of `initMotion` |

`initTransitions` has to run in both pages, from a script in the `head` that runs before the first paint. A browser without view transitions changes the page as always.

## States

`data-rl-waiting` on a scene that has not been seen, written by the module.

## Properties

Each function takes the element to look in and returns a function that undoes it. `--rl-sequence-step` is the time between two steps of a scene.

## Tokens

`accent`, `edge-base`.

## Accessibility

- While the text is in pieces, a heading, a link or a button takes the whole text in `aria-label` and any other element gets it once out of sight. The pieces have `aria-hidden="true"`. When the entry ends the markup is the one you wrote.
- A number is read whole from the start: only the picture of it counts.
- With reduced motion none of the functions does anything.
- Without the script the text and the numbers are on the page.

## Keyboard

Nothing changes.

## Limitations

- `data-rl-split` takes text and `br`. Text with a link or another element inside is left as it is.
- It needs `Intl.Segmenter`, so letters with accents or joined signs are not broken. Without it the text does not split.
- The ring is for a mouse. It is not drawn with a finger.

## Related

The recipes use this component with no CSS of their own: [Kinetic](../recipes/kinetic.html), [Scrollstory](../recipes/scrollstory.html), [Studio case](../recipes/studio-case.html). Copy the page that is closest to yours and change its content.

[Scroll motion](scroll-motion.md), [JavaScript](../site/javascript.md).
