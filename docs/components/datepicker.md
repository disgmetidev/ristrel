# Date picker

A calendar for a native date field, or for two that make a range. In `ristrel-apps.min.css`, with `initApps`.

Example: [datepicker.html](../examples/datepicker.html).

## Anatomy

An `rl-datepicker` around one `input type="date"`, or two for a range. The fields can still be typed in and keep the value. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<div class="rl-field">
  <label class="rl-label" for="day">Delivery</label>
  <div class="rl-datepicker"><input class="rl-input" id="day" name="day" type="date" value="2026-03-12" min="2026-03-05"></div>
</div>
```

```html
<fieldset>
  <legend>Stay</legend>
  <div class="rl-datepicker">
    <input class="rl-input" type="date" name="from" aria-label="First night">
    <input class="rl-input" type="date" name="to" aria-label="Last night">
  </div>
</fieldset>
```

The module writes the calendar in an `rl-calendar`: the month in `rl-calendar-title` and the two `rl-calendar-arrow` buttons are in its `rl-calendar-head`. On a day it writes `data-rl-day`, `other` in another month and `between` inside a range, and on the whole component `data-rl-ready`.

## Variants

`data-rl-mode="inline"`: the calendar is always on the page instead of behind a button.

## States

A chosen day has `aria-selected="true"`, today has `aria-current="date"`, and a day outside `min` and `max` has `aria-disabled="true"`. The wrapper sends `rl:change` with `detail.value`, `detail.start` and `detail.end`.

## Properties

Methods, on the element once `initApps` has run:

```js
const picker = document.querySelector('.rl-datepicker');
picker.open();
picker.close();
picker.toggle();
picker.select('2026-04-02');
document.querySelector('fieldset .rl-datepicker')?.select(['2026-06-01', '2026-06-04']);
```

## Tokens

`raised`, `plane`, `accent`, `on-accent`, `control-small`.

## Accessibility

The date picker dialog and grid patterns of the ARIA authoring practices. Each day is read with its whole date. The names of the months and days and the first day of the week come from `Intl` and the `lang` of the page. Without the script the native fields are there.

## Keyboard

| Key | What it does |
|---|---|
| Arrows | A day or a week |
| Home, End | The first and the last day of the week |
| Page Up, Page Down | A month; with Shift, a year |
| Enter, Space | Chooses the day |
| Escape | Closes the calendar |

## Limitations

- It chooses days. There are no hours, no weeks and no list of years.
- Only `min` and `max` close days. A single closed day in the middle cannot be marked.
- The calendar is the Gregorian one in every language.
- Where the browser has no week information in `Intl.Locale`, the week starts on Monday.

## Related

The recipes use this component with no CSS of their own: [Booking admin](../recipes/booking-admin.html), [Restaurant](../recipes/restaurant.html), [Settings](../recipes/settings.html), [Taskboard](../recipes/taskboard.html). Copy the page that is closest to yours and change its content.

[Form](form.md), [text fields](../site/forms-text.md).
