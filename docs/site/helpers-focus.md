# Focus ring

Every focusable element gets the same ring on keyboard focus: `:focus-visible` in the base styles. Change it for a region with the custom properties below. In forced colors the ring takes the system color.

```css
.billing { --rl-focus-width: 4px; --rl-focus-offset: 3px; }
```

```html
<p><a href="#">Press Tab to see the ring on this link</a></p>
```

{{properties:focus}}

## Related

[Helpers](helpers.md), [Accessibility](accessibility.md).
