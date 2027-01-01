# Extras

A toast, a spinner, pagination and a list group, in the optional file `ristrel-extras.min.css`. A dropdown menu is a [popover](popover.md) with a list.

Example: [extras.html](../examples/extras.html).

## Anatomy

- Toast: `p.rl-toast[popover="manual"][role="status"]`. `toast(text, { ms, tone })` from the behavior module makes one, shows it and removes it after 4000 ms or when it is pressed. Only one is shown at a time.
- Spinner: `span.rl-spinner[role="status"][aria-label]`. For a bar, use the native `progress`; without `value` it is indeterminate.
- Pagination: `nav.rl-pagination[aria-label]` holding a `ul` of `li > a.rl-button`. `aria-current="page"` marks the current page.
- List group: `ul.rl-list-group` of `li`. A row is text, or holds one `a` or `button` that fills the row. `aria-current` marks the chosen row.
- Dropdown menu: a `button[popovertarget]` and a `div.rl-popover[popover]`, see [popover](popover.md). The browser closes it with Escape and on a click outside. The behavior module adds the arrow keys, Home and End, and closes it when an item is chosen.
- Scroll row: `ul.rl-scroll-row` (see [overlay](overlay.md)) scrolls items sideways. For slides with dots see [carousel](carousel.md). Buttons with `data-rl-scroll="prev"` or `"next"` and `data-rl-scroll-for="id"` move it by nearly one width; they need the behavior module.

## Variants

`data-rl-tone="ok"` or `"warn"` on a toast, or the `tone` option of `toast()`. A toast takes its look from the active look through the same tokens as the other boxes.

## States

A toast is shown while it is open. A list group row is chosen with `aria-current`. A spinner has no state of its own.

## Properties

None of its own. Set the properties of the parts it reuses.

## Tokens

`ground`, `ink`, `line`, `accent`, `plane`, `space-2`, `space-3`, `space-4`, `edge-thin`, `edge-base`, `edge-field`, `radius-soft`, `weight-heavy`.

## Accessibility

A toast is a live region (`role="status"`) and the text is set after the element is in the page so it is announced. It is not a place for an action: anything the person must do goes in a notice or a dialog. A spinner needs a label. Pagination is a `nav` with a label and the current page marked. With reduced motion the toast does not slide in and the spinner does not turn.

## Keyboard

Links and buttons take Tab. A dropdown opens with Enter or Space on its button and closes with Escape. A scroll row with `tabindex="0"` scrolls with the arrow keys. A toast is not focusable; it is pressed with the pointer.

## Related

The recipes use this component with no CSS of their own: [Blog](../recipes/blog.html), [Courses](../recipes/courses.html), [Dashboard](../recipes/dashboard.html), [Settings](../recipes/settings.html). Copy the page that is closest to yours and change its content.

[Message queue](toast-queue.md) for several messages, [popover](popover.md), [Overlay](overlay.md), [Notice](notice.md), [Progress](progress.md).
