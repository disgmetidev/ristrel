# Design

Contour controls with the Column layout. The directions that were not chosen are recorded in
internal/DECISIONS.md (D33).

## Principles

1. The shape says what an element does. Three surfaces, listed below.
2. Headings and form labels share one column, which collapses with its container.
3. Primary and pressed actions are solid. Secondary outlines are `ink-soft`, so they do not compete.
4. `accent` means link, focus, primary and current. `alert` means error or destruction. Color is never the
   only signal.

## Surfaces

| Surface | What it is | Shape | Used by | Reason |
|---|---|---|---|---|
| Action | Pressed | 2px `ink-soft` outline, 6px radius; filled with `accent` when primary | Buttons, selected tab, skip link | A closed outline with soft corners is the only shape that is pressed |
| Field | Typed or picked into | 1px `ink-soft` outline, 3px `ink-soft` bottom border, `accent` with focus, square | Text inputs, `select`, `textarea` | The bottom border is a line to write on; a field must not look like a button |
| Container | Holds content | 1px rules, no radius | Accordion, table, notice, popover, dialog | Grouping is not operation, so it gets the lightest line and no button shape |

Rules that follow from them:

- The heavy bottom edge of a field is a border. No component uses `box-shadow`, which forced colors remove.
- The full outline of a field is kept. `ink-soft` is at least 4.5:1 on `ground` and `plane` in both modes,
  above the 3:1 that WCAG 2.2 (1.4.11) asks of a control boundary.
- Accordion headers are full-width rows between rules. The disclosure marker and hover fill say they open.
- Popover and dialog are containers that float, so they keep a closed 1px outline.
- Checkboxes and radios keep the native shape, colored with `accent-color`.

## Surfaces and lines

Three surfaces: `ground` is the page, `plane` is sunken and `raised` sits above. `line` is a hairline between
surfaces. It is not the edge of a control: controls keep an outline that reaches 3:1.

## Navigation and quiet actions

Before 0.2.0 every link was told apart by its underline, and every button by its outline. Both stay the default.
Two places now do without: a list of places (`rl-nav`), where the list says what the items are and the current
one has a bar as well as a fill, and the quiet action, where the label and its position say it acts. The reason
is that a screen with a sidebar, a contents list and several code blocks was mostly underlines and boxes.

## Accent

Until version 0.1.0 was designed, color appeared only for links, focus and errors, and every action was
black or white. Compared side by side, the outlines competed with each other and nothing said which action
was the main one or where you were. `accent` now also marks the primary action and the current item.

| Meaning | Color | Signal without color |
|---|---|---|
| Link | `accent` text | Underline |
| Focus | `accent` outline | A 3px ring that is not there otherwise |
| Primary, pressed | `accent` fill | A filled box |
| Selected tab | `accent` top edge | A 4px edge and a closed outline that opens into the panel |
| Open section | `accent` start mark | The mark, the filled header and the chevron pointing up |

A primary button and a link share the color and nothing else: the button is a filled box with 6px corners,
semibold and not underlined; a link is underlined text with no box. A link with `rl-button` looks like a
button because it is offered as an action.

The current page or step in a list of links stays heavy `ink` without underline, because `accent` there
would read as a link. Checkboxes, radios and progress stay `ink`. In forced colors the system colors take
over: `Highlight` fills the primary button and the selected tab and draws the open mark.

Solid text keeps at least 4.5:1 at rest, under the pointer and pressed, in both modes: hover and pressed
move the fill toward `ink`. Field and button outlines keep at least 3:1 against `ground`.
`scripts/check-consistency.js` rejects `accent` as the default of anything that is not a link, focus,
selection or mark property.

## Menus: actions are rows

Inside a menu container (a popover holding a list) each action is a row: no outline, no radius, regular
weight, at least 32px high. The pointer and the keyboard get a `plane` fill and a 3px `ink` mark at the
start; keyboard focus adds the `accent` ring inside the row. The mark carries the state, since `plane`
alone is below 3:1 against `ground`.

This does not change the three surfaces. The surface says what an element does, and the container is
part of that sentence: the outlined button opens the menu and shows a chevron, the box is a container
with its 1px line, and everything listed in it is something to press. An outline per item would repeat
what the box already says. Outside a menu an action keeps its outline.

## Accordion

The open header is filled with `plane` and has a 3px `accent` mark at its start, every header ends in a chevron that points down when closed and
up when open, and the content shares the header's left line.

## Tabs

The selected tab has the action outline, a 4px `accent` top edge, is open at the bottom and joins a
baseline that runs above the panel. Other tabs sit on the `plane` fill without outline or underline, so they are not read as links.
Each panel keeps its heading. Without JavaScript the list stays a row of buttons linking to sections.

## Values

| Token | Value | Function |
|---|---|---|
| Space | 4, 8, 12, 16, 24, 32px | 4px steps inside a control, 32px between page blocks |
| Text | 14, 16, 19, 24, 36px | Help and error, body, h3, h2, h1 |
| Control height | 32, 36, 48px | Small, default, large; all above the 24px target minimum |
| Edge | 1, 2, 3, 4px | Container and field outline, action, field base, invalid field base |
| Radius | 6px action, 0 elsewhere | Separates press from type |
| State motion | 120ms, background only | Off under reduced motion |
| Shadow, web fonts | none | System fonts cost no bytes |
| Stacking | one layer, for the focused skip link | Overlays use the top layer |
| Focus | 3px solid `outline` | Survives forced colors |

## Color

| Token | Light / dark | Role |
|---|---|---|
| `ground` | `#ffffff` / `#18191c` | Page |
| `plane` | `#edeef0` / `#2a2c31` | Hover, disabled, inactive tab, notice |
| `ink` | `#000000` / `#ffffff` | Text, menu mark, table head rule |
| `ink-soft` | `#484b51` / `#b9bdc5` | Help text, action and field outlines, rules |
| `accent` | `#00656e` / `#55dbe3` | Links, focus, primary and current |
| `alert` | `#a82015` / `#ff978d` | Errors and destructive actions |

There is no success or warning color: no component has a use for one.

Type: a neo-grotesque system stack for text and condensed DIN (Bahnschrift) for headings. Bahnschrift
ships with Windows; other systems fall back and headings change shape.

## States

Hover fills with `plane`; a solid action shifts toward `ink`. Pressed is darker than hover. Disabled is
dashed and even. Invalid thickens the field base and adds a message. Current is heavy text with no
underline. Every property is in VARIABLES.md.
