# Columns

`rl-grid` makes as many columns as fit, each at least `--rl-grid-column-min` wide. `data-rl-columns` caps the number. `data-rl-cols` sets it for each size, in `ristrel-columns.min.css`.

## Columns by size

The value is a list: `1 sm:2 lg:4` is one column, two from the size `sm` and four from `lg`. A size holds until the next one in the list. The counts are 1, 2, 3, 4, 5, 6 and 12.

```html
<ul class="rl-grid" data-rl-cols="1 sm:2 lg:4">
  <li>North</li><li>South</li><li>East</li><li>West</li>
</ul>
```

| Size | From this width of the container |
|---|---|
| `sm` | 28rem |
| `md` | 40rem |
| `lg` | 60rem |

The width is the one of the nearest container, not of the window: an `rl-band` or an `rl-page` is one. The same grid in a side column gets fewer columns.

## Twelve columns

With `data-rl-cols="12"` each child says how many columns it takes. `data-rl-start` gives the column it starts at, which leaves the ones before it empty, and `data-rl-order` its place: `first`, `last` or `none`. A child without `data-rl-span` takes the whole row.

```html
<div class="rl-grid" data-rl-cols="12">
  <section data-rl-span="12 md:8">Orders</section>
  <section data-rl-span="12 md:4">Returns</section>
  <section data-rl-span="12 md:5" data-rl-start="md:8">Notes</section>
</div>
```

The order changes what is seen. The keyboard and a screen reader follow the HTML, so do not use it to put text or controls in another sequence.

## Equal columns

```html
<ul class="rl-grid" data-rl-columns="3">
  <li><h2>North yard</h2><p>Open 7:00 to 17:00</p></li>
  <li><h2>Harbour yard</h2><p>Open 8:00 to 16:00</p></li>
  <li><h2>Hill mill</h2><p>Open 7:30 to 15:30</p></li>
  <li><h2>Station depot</h2><p>Open 6:00 to 14:00</p></li>
</ul>
```

`data-rl-columns` takes `2`, `3`, `4`, `5` or `6`. The grid never makes columns narrower than the minimum: where three would be too narrow it makes two, and then one. There is no breakpoint and no media query.

## More columns on a wide container

`data-rl-wide` sets the cap once the container is at least 60rem wide. It still gives way to the minimum.

```html
<ul class="rl-grid" data-rl-columns="2" data-rl-wide="4">
  <li>One</li><li>Two</li><li>Three</li><li>Four</li>
</ul>
```

## Unequal columns and a wider item

`data-rl-weights` makes two columns of unequal width (`1-2`, `2-1`, `1-3`, `3-1`, and `11-10` for text a little wider than what is beside it) from 40rem, one column below. `data-rl-span` on a child makes it two columns wide (`2`) or the whole row (`full`) from 40rem.

```html
<div class="rl-grid" data-rl-weights="1-3">
  <nav aria-label="Sections">Contents</nav>
  <article>Body</article>
</div>
<ul class="rl-grid" data-rl-columns="3">
  <li data-rl-span="2">The lead item</li><li>Two</li><li>Three</li>
  <li data-rl-span="full">A row of its own</li>
</ul>
```

## The minimum

Set the minimum on the grid or on any ancestor.

```css
.catalog { --rl-grid-column-min: 12rem; }
```

## Four columns

A cap is a maximum, not a promise. Four columns need four minimums and three gaps: at the default minimum of 16rem and gap of 1.5rem, that is 68.5rem. The content of `rl-page` is at most 70rem wide on a wide window and less on a laptop. Lower the minimum so that four fit sooner: with 12rem they need 52.5rem.

```css
.catalog { --rl-grid-column-min: 12rem; }
```

## Without a cap

```html
<ul class="rl-grid">
  <li><h2>Oak</h2><p>Boards</p></li>
  <li><h2>Pine</h2><p>Offcuts</p></li>
  <li><h2>Ash</h2><p>Planks</p></li>
</ul>
```

{{properties:grid}}

## Limits

The gap does not change with the size. For a main column with a side column use [Sidebar](sidebar.md).

## Related

[Gutters](gutters.md), [Grid](grid.md), [Containers](containers.md).
