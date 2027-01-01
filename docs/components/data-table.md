# Data table

A native table that sorts, filters, chooses rows, changes the width of its columns and splits in pages. In `ristrel-apps.min.css`, with `initApps`.

Example: [data-table.html](../examples/data-table.html).

## Anatomy

An `rl-grid-data` with an `id` holds a region that scrolls, with an `rl-table`. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<div class="rl-grid-data" id="invoices" data-rl-page-size="25" data-rl-resizable>
  <div role="region" aria-label="Invoices" tabindex="0">
    <table class="rl-table">
      <thead><tr>
        <th><input type="checkbox" aria-label="Choose every row of this page"></th>
        <th scope="col" data-rl-sort>Client</th>
        <th scope="col" data-rl-sort>Amount</th>
      </tr></thead>
      <tbody>
        <tr><td><input type="checkbox" value="1" aria-label="Choose Alvarez"></td><th scope="row">Alvarez</th><td><data value="12500">$12,500</data></td></tr>
        <tr><td><input type="checkbox" value="2" aria-label="Choose Bistro"></td><th scope="row">Bistro</th><td><data value="980">$980</data></td></tr>
      </tbody>
    </table>
  </div>
  <p data-rl-when="empty">No invoice has those words.</p>
  <p data-rl-when="loading">Loading the invoices.</p>
  <p data-rl-when="error">The invoices did not load.</p>
</div>
```

The module puts a button `rl-sort` in each heading with `data-rl-sort`, an `rl-resizer` at the end of a column that can change its width, and the pages in an `rl-grid-pages`.

## Variants

- `data-rl-sort` on a header: the column can be sorted. A cell is sorted by its text, or by the `value` of a `data` or the `datetime` of a `time` inside it.
- `data-rl-page-size`: rows in each page. Without it there is one page.
- `data-rl-resizable`: a handle at the end of each header.
- `data-rl-filter-for` with the `id` of the table, on a control anywhere in the page: a search field looks for its words in the whole row; a `select` or a button with `aria-pressed` and a `value` looks for a cell with that text.

## States

`data-rl-state` on the `rl-grid-data` is `empty`, `loading` or `error`, and shows the paragraph with the same `data-rl-when`. The element sends `rl:change` with `sort`, `direction`, `matches`, `page` and `selected`.

```js
const grid = document.getElementById('invoices');
grid.state('loading');
const answer = await fetch('/invoices').catch(() => null);
if (answer?.ok) { grid.querySelector('tbody').innerHTML = await answer.text(); grid.state(); } else grid.state('error');
```

## Properties

Methods, on the element once `initApps` has run:

```js
const table = document.querySelector('.rl-grid-data');
table.sort(1, 'descending');
table.page(0);
table.selected();
table.state('loading');
table.refresh();
```

Call `refresh()` after adding or removing rows. The table takes the properties of [table](table.md).

## Tokens

`ground`, `plane`, `line`, `edge-thin`, `control-small`.

## Accessibility

It is a table and not an ARIA grid: a screen reader moves in it with its own table commands and every control is a stop for Tab. The sorted column has `aria-sort`, the buttons of the pages say when there are no more, and a live region says how many rows are left. Without the script every row is on the page.

## Keyboard

| Where | Key | What it does |
|---|---|---|
| A header | Enter, Space | Sorts, and turns the order around |
| A handle | Left, Right | The width, 16 px each time |
| The region | Arrows | Scrolls the rows |

## Limitations

- There is no virtual scrolling: rows that are not in the page cannot be counted or read by a screen reader. Use `data-rl-page-size` from some hundred rows, and up to 2,000 rows in all. With more, sort and filter on the server and call `refresh()` with the page it returns.

Time to sort, in ms, until the next frame is painted. Measured by `benchmarks/compare/rows.js` in Edge 159 on one desktop computer; the slow columns divide the speed of the processor by four.

| Rows | All shown | Pages of 50 | All shown, slow | Pages of 50, slow | Filter, pages, slow |
|---:|---:|---:|---:|---:|---:|
| 500 | 25 | 7 | 150 | 43 | 27 |
| 1,000 | 50 | 15 | 297 | 83 | 39 |
| 2,000 | 118 | 41 | 719 | 243 | 54 |
| 5,000 | 424 | 215 | 2,573 | 1,302 | 125 |
| 10,000 | 1,289 | 959 | 7,026 | 5,081 | 233 |

## Related

The recipes use this component with no CSS of their own: [Booking admin](../recipes/booking-admin.html), [Inbox](../recipes/inbox.html). Copy the page that is closest to yours and change its content.

[Table](table.md), [form](form.md), [split pane](split-pane.md).
