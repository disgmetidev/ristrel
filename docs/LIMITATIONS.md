# Limitations

## Popover placement

A popover is placed next to its button from these versions. Source: MDN browser compatibility data
(`@mdn/browser-compat-data` 8.1.14), retrieved 2026-12-20.

| Engine | Anchors from | `position-area` | Implicit anchor (`position-anchor: auto`) |
|---|---|---|---|
| Blink (Chrome, Edge) | 129 | 129 | 127 |
| Gecko (Firefox) | 147 | 147 | 147 |
| WebKit (Safari) | 26 | 26 | 26 |

In earlier versions the popover opens centered in the viewport. This is a usable fallback, not a
failure: it opens, takes keyboard focus, closes with Escape or an outside click and returns focus.
It does not look connected to its button. There is no positioning script.

MDN dates Baseline for CSS anchor positioning as a whole to 2026-12-08. That date includes values that
Ristrel does not use.

## Grid

- The sizes of `data-rl-cols` are widths of the container, and they are fixed: a custom property cannot be used in a container query.
- The gap of a grid is the same at every size.
- `data-rl-order` changes what is seen and not the order of the keyboard or of a screen reader. Use it for a picture beside a text, never between two blocks with controls.
- The templates of a [stage](components/stage.md) are four. Any other place is written child by child.

## Components

- Each `rl-form` sizes its own label column. Labels line up across groups only inside one form.
- These need the behavior module: tabs, form messages, the buttons and dots of a carousel, the arrow keys of a menu, Escape on a
  tooltip, scrollspy, `data-rl-toggle`, `data-rl-dismiss` and toasts. Without it the tab links scroll to sections, the browser
  reports errors in its own language, and dialogs, popovers, menus, accordions and the slides of a carousel work.
- A carousel does not play by itself or start again after the last slide.
- The components of an application (command palette, combobox, date picker, data table, board, tree, split pane, form in steps, message queue) need `behavior/apps.js`. Without it each one is the native element it is made from: a dialog with buttons, a select, a date field, a table, lists, a form.
- The data table draws every row that is in the page. It has no virtual scrolling, because a screen reader counts and reads the rows that are there. Up to 2,000 rows, in pages of 50, a sort takes 41 ms on the computer of the tests and 243 ms with its processor slowed four times; the [data table](components/data-table.md) page has the other sizes.
- The board uses the drag of the browser, which most phones do not start with a finger. The Move button does the same there.
- The date picker has no hours and cannot close a single day.
- The breadcrumb separator uses CSS alternative text so that it is not announced. Browsers older than
  Chrome 77, Firefox 128 or Safari 17.4 announce it.

## Content and forms

- Lists in running text and `picture` keep the style of the browser. `h4` to `h6`, `blockquote`, `hr` and `meter` are in `ristrel-content.min.css` and not in the core.
- `rl-range` draws no value beside it. Its filled part, `data-rl-filled`, is in `ristrel-content.min.css`. A floating label longer than its field is cut with an ellipsis, and the raised label is 14 px.
- An `rl-form` or an `rl-section` places its columns by the width of the container around it. Outside `rl-page`, or another element with `container-type: inline-size`, it keeps one column at any width.
- The utilities cover one property each. They have variants for the width (`rl-md-p-4`), written by the command and not in the file, and none for the pointer or the focus. There is no utility for grid tracks, transforms, filters or animation, and the shadow is one flat line.

## Writing direction

The stylesheet uses logical properties and contains no physical left or right. Right-to-left is tested for a form, a section, a table, a navigation list, tabs and a drawer. The other components are not mirrored one by one in tests.

## Testing

- No screen reader test has been run. Scripts are in `docs/a11y/`.
- Not tested on touch devices or on Safari for Apple hardware. WebKit was tested as its Windows build.
- Forced colors are emulated in Chromium only.
- Touch targets: a button at the default size is 46 px high and a text field 44. A small control is 36 px with a mouse and 44 px with a finger, by a rule for `pointer: coarse` in `ristrel-content.min.css`; in the `classic` look the default is 36 px and that rule raises it too. With the core alone the small controls stay at 36 px, over the 24 px that WCAG 2.2 AA (2.5.8) asks for. Measured in Chromium with an emulated touch screen, not on a device.
- The Theme builder on the site holds every text pair of a theme at 4.5:1. The color of text over a photograph is covered only by the scrim of `overlay.css`, and a font is never loaded by a theme.

## Out of scope

These are not in Ristrel and are not planned:

- WebGL, real 3D and drawing in a canvas.
- Video that is edited or composed in the page.
- Motion graphics with a timeline of layers, masks and curves, of the kind made in a composition program. What there is: entries, parallax, a pinned scene, a reading line and a sequence of steps.
- Typefaces. A look names faces of the system and never loads a file.

To put a renderer of your own in a page, see [a container for another renderer](site/external-canvas.md).
