# Screens

The pieces of a whole page: figures, plans, a segmented control, an application shell, a docs layout, schedules, charts and release notes, in the optional file `ristrel-screens.min.css`.

Example: [screens.html](../examples/screens.html).

## Anatomy

- Figures: `div.rl-metric` with `rl-metric-label` and `rl-metric-value`, and an `rl-delta` for the change. `div.rl-stat-band` holds a row of them.
- Plans: `article.rl-plan` with a heading, `rl-plan-price`, a list and a button. The list has a tick before each item; `ul.rl-checks` is the same list outside a plan.
- Segmented control: `div.rl-segmented[role="group"]` of buttons with `aria-pressed`.
- Frames: `div.rl-shell` is a side column and the work beside it. `div.rl-docs-layout` is a navigation, the text and an `nav.rl-toc`.
- Time: `ul.rl-schedule` of rows that start with `time`; `ol.rl-timeline` of events.
- Waiting and nothing: `rl-skeleton` shapes and `rl-empty`.
- Charts: inline `svg.rl-chart-line`, `rl-chart-area` or `rl-chart-bar`. The page draws the shapes; the class colors them.
- Galleries: `rl-hero-stack`, `rl-icon-grid` of `rl-icon-tile`, `rl-logos`, `rl-example`.
- `rl-inspector`: the details of what is chosen in a list. It stays beside the list, and under 64rem it is a sheet at the foot of the window. It is a plain block: the script of the page opens it with `hidden`. `rl-icon-preview` in it is a large drawing over the same icon in several sizes, and `rl-icon-range` is an `rl-field` with a range input that shares a row.
- Other: `rl-avatars` overlaps a row of `rl-avatar`; `rl-version-list` and `rl-release` show a changelog.

## Variants

`data-rl-featured` on one plan draws it as a dark panel. `data-rl-tone="ok"` or `"warn"` on an `rl-delta`. `data-rl-orphan="fill"` on a `rl-grid` lets the items of the last line share its width.

## States

`aria-pressed` marks the chosen segment or icon tile. `aria-current` marks the current version and heading.

## Properties

Set on any ancestor: `--rl-metric-*`, `--rl-plan-*`, `--rl-checks-*`, `--rl-shell-*`, `--rl-chart-*`, `--rl-toc-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`raised`, `raised-2`, `line`, `accent`, `ok-bg`, `warn-bg`, `radius-card`, `shadow-2`, `space-4`, `space-6`.

## Accessibility

A chart is one picture: give the `svg` `role="img"` and an `aria-label` that says what it shows, and keep the figures in the page as text. A skeleton is `aria-hidden`; say in text that content is loading. The segmented control is a group of toggle buttons with a label.

## Keyboard

Native buttons and links. No keys of its own.

## Related

The recipes use this component with no CSS of their own: [Booking admin](../recipes/booking-admin.html), [Dashboard](../recipes/dashboard.html), [Hosting](../recipes/hosting.html), [SaaS](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Surfaces](surfaces.md), [labels](labels.md), [patterns](patterns.md).
