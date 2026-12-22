# Vertical rule

`rl-vr` is a thin vertical line between items of a `rl-row`. It stretches to the height of the row.

```html
<div class="rl-row">
  <a href="#">Orders</a>
  <span class="rl-vr" aria-hidden="true"></span>
  <a href="#">Invoices</a>
  <span class="rl-vr" aria-hidden="true"></span>
  <a href="#">Returns</a>
</div>
```

The rule is a box with a width and a background, not a border, so it follows the writing direction. It is decoration: mark it `aria-hidden="true"`.

{{properties:vr}}

## Limits

The rule needs a parent that is a flex line (`rl-row`) so that it can stretch. In a block it has no height of its own beyond `1em`.

## Related

[Helpers](helpers.md), [Page and sections](page-and-sections.md).
