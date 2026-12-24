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
- `data-rl-order` changes what is seen and not the order of the keyboard.

## Components

- Each `rl-form` sizes its own label column. Labels line up across groups only inside one form.
- These need the behavior module: tabs, form messages, the buttons and dots of a carousel, the arrow keys of a menu, Escape on a
  tooltip, scrollspy, `data-rl-toggle`, `data-rl-dismiss` and toasts. Without it the tab links scroll to sections, the browser
  reports errors in its own language, and dialogs, popovers, menus, accordions and the slides of a carousel work.
- The module has events and no methods to open or close: the native elements have them.
- A carousel does not play by itself or start again after the last slide.
- There is no command palette, date picker, combobox or data grid.
- The breadcrumb separator uses CSS alternative text so that it is not announced. Browsers older than
  Chrome 77, Firefox 128 or Safari 17.4 announce it.
- `meter` is not styled. It keeps the colors of the browser.

## Content and forms

- `blockquote`, `hr`, lists in running text, `h4` to `h6`, `picture` and galleries have no style. They keep the style of the browser. Images, video and figures have only the base styles described under Media.
- `rl-range` draws no filled part and no value. A floating label longer than its field is cut with an ellipsis, and the raised label is 14 px.
- An `rl-form` or an `rl-section` places its columns by the width of the container around it. Outside `rl-page`, or another element with `container-type: inline-size`, it keeps one column at any width.
- The utilities cover one property each, without variants for the pointer, focus or width. There is no utility for grid tracks, transforms, filters or animation, and the shadow is one flat line.

## Writing direction

The stylesheet uses logical properties and contains no physical left or right. Right-to-left is tested for a form, a section, a table, a navigation list, tabs and a drawer. The other components are not mirrored one by one in tests.

## Testing

- No screen reader test has been run. Scripts are in `docs/a11y/`.
- Not tested on touch devices or on Safari for Apple hardware. WebKit was tested as its Windows build.
- Forced colors are emulated in Chromium only.
- Touch targets: a button or a text field at the default size is 36 px high, on a phone too. WCAG 2.2 AA (2.5.8) asks for 24 px and this meets it. `data-rl-size="large"` is 48 px, and the documentation site raises its own controls to 44 px on a phone with its own CSS. A rule for coarse pointers is not in the library.
- The Theme builder on the site holds every text pair of a theme at 4.5:1. The color of text over a photograph is covered only by the scrim of `overlay.css`, and a font is never loaded by a theme.
