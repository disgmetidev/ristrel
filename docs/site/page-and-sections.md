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
