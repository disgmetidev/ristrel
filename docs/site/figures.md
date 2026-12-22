# Figures

`figure` holds a picture and `figcaption` names it. Both have base styles and need no class.

## A picture with a caption

```html
<figure>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23dfe6e8'/%3E%3Cpath d='M0 300 L180 160 L300 250 L440 110 L640 280 V360 H0Z' fill='%2355737a'/%3E%3C/svg%3E" width="640" height="360" alt="Stacked oak boards under a pale sky">
  <figcaption>North yard after the delivery on Thursday.</figcaption>
</figure>
```

The figure is a grid with a gap of `space-2`, without the default margin of the browser. The caption is `text-sm` in the secondary text color.

```css
figure { display: grid; gap: var(--rl-figure-gap, var(--rl-space-2)); margin: 0; }
figcaption { color: var(--rl-caption-fg, var(--rl-muted-fg, var(--rl-ink-soft))); font-size: var(--rl-caption-size, var(--rl-text-sm)); }
```

## Other content

A figure may hold a table, a quotation or a block of code. The caption comes first or last in the source; the grid shows it in that order.

```html
<figure>
  <table class="rl-table">
    <caption>Yards</caption>
    <thead><tr><th scope="col">Yard</th><th scope="col">Opens</th></tr></thead>
    <tbody><tr><th scope="row">North</th><td>7:00</td></tr></tbody>
  </table>
  <figcaption>Opening hours from Monday to Friday.</figcaption>
</figure>
```

{{properties:figure,caption}}

## Limits

The caption is plain text. There is no numbering and no layout that places the caption beside the picture.

## Related

[Images](images.md), [Table](../components/table.md), [Base styles](base-styles.md).
