# Stretched link

`rl-stretched` makes one link cover the whole box that holds it, so a card is one target. The box is `rl-stretch`; the link is the only link that needs the class.

```html
<ul class="rl-grid">
  <li class="rl-stretch rl-stack">
    <h2><a class="rl-stretched" href="#">North yard</a></h2>
    <p>14 Canal Road. Open 7:00 to 17:00.</p>
  </li>
  <li class="rl-stretch rl-stack">
    <h2><a class="rl-stretched" href="#">Harbour yard</a></h2>
    <p>Unit 3, West Quay. Open 8:00 to 16:00.</p>
  </li>
</ul>
```

```css
.rl-stretch { position: relative; }
.rl-stretched::after { content: ""; position: absolute; inset: 0; }
```

On keyboard focus the ring is drawn around the whole box, not around the words of the link.

## Accessibility

The link text names the target, because the whole box is one link. There is one tab stop per box.

## Limits

Any other link or control inside the box is covered by the stretched one and cannot be reached with the pointer. Do not put a second link in a stretched box.

## Related

[Helpers](helpers.md), [Grid](grid.md).
