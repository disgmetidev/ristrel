# From Bootstrap to Ristrel

Internal. This file is not linked from the site, not in `llms.txt`, not in the npm package and not named in any public page. It is a working table for the author: where a habit from Bootstrap lands in Ristrel. It claims no equivalence. Each row gives the nearest Ristrel piece and what is different, as read from the 0.6.0 build. Where Ristrel has nothing, the row says so.

## Layout

| Bootstrap habit | Ristrel | What differs |
| --- | --- | --- |
| `container` | `rl-band` for a full-width section, `rl-page` for a page of one column | The column width is one value (`--rl-page-width`), not five breakpoints. A band keeps its own column inside a full-width background. |
| `row` + `col-*` | `rl-grid` | No 12-column grid. Columns wrap by their own minimum width (`--rl-grid-column-min`). `data-rl-columns` caps the count, `data-rl-wide` sets it from a 60rem container. |
| `col-md-4` and friends | none | There is no column-by-breakpoint class. Use `data-rl-columns`, `data-rl-wide`, `data-rl-weights` (two unequal columns) and `data-rl-span` (one wider item). |
| `row-cols-*` | `rl-grid` with `data-rl-columns` | Same idea, capped, never narrower than the minimum. |
| `d-flex` + `gap-*` | `rl-row`, `rl-stack` | A row wraps; a stack is a column. The gap is `rl-gap-N`. |
| `offcanvas` | `dialog.rl-dialog` with `data-rl-side` | Native `dialog`, opened with `command="show-modal"`. |
| Sidebar layout | `rl-sidebar` | One side column and one content column; the side column falls under the content in a narrow container. |
| Breakpoints (`sm`, `md`...) | container queries, plus `rl-hide-sm-up` to `rl-hide-lg-down` | Components answer to the container. The hide helpers answer to the window (36rem, 48rem, 64rem). |

## Components

| Bootstrap habit | Ristrel | What differs |
| --- | --- | --- |
| `btn btn-primary` | `rl-button` with `data-rl-emphasis="solid"` | Emphasis is an attribute; color comes from the look, not a class. |
| `btn-outline-*` | `rl-button` (default is outlined) | One accent per look; no per-button color classes. `data-rl-tone="alert"` for a destructive action. |
| `navbar` | `rl-header` with `rl-brand`, `nav.rl-nav`, `rl-menu-button` | The menu is a `dialog` opened by the button; no JavaScript of the page. |
| `card` | `rl-card`, `ul.rl-catalog` | A card is a grid container with the picture first. |
| `modal` | `dialog.rl-dialog` | Native `dialog`; focus and Escape are the browser's. |
| `dropdown` | `rl-popover` with `popovertarget` | Native popover. No arrow, no placement option. |
| `toast` | `rl-toast` and `toast()` from the behavior module | A native popover with `role="status"`; one at a time. |
| `collapse`, `accordion` | `details.rl-accordion` with the same `name` | Native `details`. |
| `nav-tabs` | `[data-rl-tabs]` | Links with `href="#id"`; the behavior module adds the roles. Works without script as links. |
| `badge` | `rl-badge` | `data-rl-tone` is `accent` or `alert`. |
| `pagination` | `rl-pagination` | Links are `a.rl-button` with `aria-current="page"`. |
| `list-group` | `rl-list-group` | Rows in a box; `a` or `button` rows. |
| `progress` | native `progress` | Styled in the core; no custom bar. |
| `spinner-border` | `rl-spinner` | A ring; rotates only without reduced motion. |
| `carousel` | `rl-scroll-row` plus `data-rl-scroll` buttons | A scroll-snap row, not a slide show; no autoplay. |
| `tooltip` | none | No accessible form that works in four engines without script; use `title` or a popover. |
| `table` | `rl-table` in a labelled scroll region | The region has `tabindex="0"` and an `aria-label`. |
| `form-control`, `form-label` | `rl-input`, `rl-label`, `rl-field`, `rl-form` | A field is a label and a control; `rl-form` aligns them in two columns when wide. |
| `form-check`, `form-switch` | `rl-choice` (`role="switch"` for a switch) | |
| `input-group` | `rl-group` | |
| `alert` | `rl-notice` | `data-rl-tone="alert"`. |
| `breadcrumb` | `nav.rl-breadcrumb` | |
| `jumbotron`, hero | `rl-hero`, `rl-split` | A hero is a picture with an overlay, or two columns. |

## Utilities

| Bootstrap habit | Ristrel | What differs |
| --- | --- | --- |
| `m-*`, `p-*` | `rl-mbs-N`, `rl-mbe-N`, `rl-mis-N`, `rl-mie-N`, `rl-p-N`, `rl-px-N`, `rl-py-N` | Logical properties; N is the step of the space scale (1, 2, 3, 4, 6, 8 are in the shipped file, the rest from the generator). |
| `mx-auto` | `rl-mx-auto` | |
| `text-center` | `rl-align-center` | `rl-align-start`, `rl-align-end` too. |
| `text-muted` | `rl-muted` | |
| `fs-*` | `rl-text-sm`, `rl-text-lg` | The others from the generator. |
| `d-none`, `d-md-none` | `rl-d-none`, `rl-hide-md-down` | The hide classes use the window. |
| `flex-wrap`, `justify-content-*`, `align-items-*` | `rl-flex-wrap`, `rl-justify-*`, `rl-items-*` | |
| `visually-hidden` | `rl-visually-hidden` | |
| `sticky-top` | `rl-sticky-top` | |
| Color utilities (`bg-*`, `text-*`) | none | Color comes from `data-rl-look`, never from a class on one element. |
| Utility API | `ristrel utilities <src> --out <file>` | Reads your sources and writes only the classes you use. |

## Theming

| Bootstrap habit | Ristrel | What differs |
| --- | --- | --- |
| Sass variables | custom properties (`--rl-*`) and `data-rl-look` | No build step to change a value. Eight looks ship. The Theme builder on the site writes your own. |
| `data-bs-theme="dark"` | `data-rl-theme="dark"` | Without the attribute the page follows the system. |
| RTL build | logical properties | One stylesheet for both directions. |

## What does not carry over

- Per-breakpoint classes on a column (`col-lg-3`): the grid answers to its container instead.
- Component JavaScript with its own API (`new Modal()`, events): use the native element and its events.
- Color classes on single elements: use a look or a custom property on a container.
- A tooltip, a scrollspy and a carousel with autoplay: not provided.
