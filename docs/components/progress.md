# Progress and meter

Covered by native HTML: `progress` for a task that advances, `meter` for a value in a known range.

Example: [native.html](../examples/native.html).

## Anatomy

A `label` and the element, with fallback text inside.

## Variants

`progress` without `value` is indeterminate; use it where a spinner would go, with `aria-busy` on the region that loads.

## States

Set by `value`, `low`, `high`, `optimum`.

## Properties

Set on any ancestor: `--rl-progress-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`ink`, `measure-field`, `space-3`. `meter` keeps the browser colors for its ranges.

## Accessibility

The label names it. Announce completion with a [notice](notice.md).

## Keyboard

None.

## Limitations

`meter` is not styled. It keeps the colors of the browser.

## Related

The recipes use this component with no CSS of their own: [Conference](../recipes/conference.html), [Dashboard](../recipes/dashboard.html), [News](../recipes/news.html), [Settings](../recipes/settings.html). Copy the page that is closest to yours and change its content.

[Notice](notice.md).
