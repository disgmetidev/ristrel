# Page and sections

The width of a page, the space between its blocks, and a heading that moves beside its content.

Example: [screen.html](../examples/screen.html).

## Anatomy

`rl-page` wraps the content of a page. It centers it, limits its width and spaces its children.
`rl-stack` is a vertical list and `rl-row` a wrapping line. Both reset the list style on `ul` and `ol`.

`rl-section` holds a heading and its content. When the page is 44rem wide or more, the heading moves into a
column beside the content, and the same column is used by form labels.

```html
<main class="rl-page">
  <h1>Order 2041</h1>
  <section class="rl-section" aria-labelledby="delivery">
    <h2 id="delivery">Delivery</h2>
    <p>Collect from the north yard.</p>
  </section>
</main>
```

## Pages and bands

A band (`rl-band`, in `ristrel-primitives.min.css`) is a section of the page that fills the width of the window and keeps its content at the width of a page. Bands are top-level sections: put them in `body`, `header`, `main` or `footer`, and do not wrap them in `rl-page`. A band reaches the edges of the window only when no `rl-page` is above it.

```html
<header class="rl-band"><p><strong>Hill Mill</strong></p></header>
<main class="rl-stack">
  <section class="rl-band" data-rl-fill="plane">
    <h1>Timber, cut to length</h1>
    <p>Planed the same day.</p>
  </section>
  <section class="rl-band">
    <h2>Prices</h2>
    <p>Oak, pine and ash by the cubic metre.</p>
  </section>
</main>
<footer class="rl-band" data-rl-fill="plane"><p>Open Monday to Saturday.</p></footer>
```

## Bands inside a page

Do not put the bands inside `rl-page`. The page is a column of a fixed width, so a band inside it is the width of the column, not of the window, and its colored background stops at the column. Do not put an `rl-page` inside a band either: the band already pads its content to the width of a page. Since 0.4.2 a page, a band and a form keep the full width of their container when they are a child of a grid, a stack or a row; before, a page inside a band was 37 px wide and its text ran one letter per line.

```html
<main class="rl-page">
  <section class="rl-band" data-rl-fill="plane">
    <h1>Timber, cut to length</h1>
    <p>The colored background stops at the column of the page.</p>
  </section>
</main>
```

## Width of a child of a stack

The children of `rl-stack` fill its width, buttons and fields included. That is right for a form and wrong for a lone button. `data-rl-justify="start"`, `"center"` or `"end"` on the child gives it its natural width on that side. It works on a child of `rl-stack`, `rl-page` or `rl-band` and is in `ristrel-primitives.min.css`.

```html
<div class="rl-stack">
  <h1>Less, but better</h1>
  <p>Clothes made to last.</p>
  <a class="rl-button" href="#shop" data-rl-justify="start">Shop the collection</a>
</div>
```

## Variants

None. The width and spacing are set with custom properties.

## States

`rl-section` measures its container, not the window, so it also works inside a narrower column.

## Properties

Set on any ancestor: `--rl-page-*`, `--rl-stack-*`, `--rl-row-*`, `--rl-section-*`.

## Tokens

`space-*`, `measure-page`, `measure-label`.

## Accessibility

The order of the elements is the order of reading. Layout never reorders content. Use `h1` to `h3` for the
section heading and name the section with `aria-labelledby`.

## Related

[Grid](grid.md), [sidebar](sidebar.md), [form](form.md).
