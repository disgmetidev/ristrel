# Steps

Where a person is in a process with a fixed order. In `ristrel-interactive.min.css`.

Example: [steps.html](../examples/steps.html).

## Anatomy

`ol.rl-steps` with one `li` for each step. The numbers come from the list.

```html
<ol class="rl-steps" aria-label="Checkout">
  <li><span>Bag</span></li>
  <li aria-current="step"><span>Payment</span></li>
  <li><span>Review</span></li>
</ol>
```

## Variants

None. It is a line when its container has room and a column when it does not.

## States

`aria-current="step"` marks the current one. The steps before it are drawn as done.

## Properties

None of its own.

## Tokens

`accent`, `line`, `ink-soft`, `action-border`, `space-2`, `space-3`, `space-4`, `weight-heavy`.

## Accessibility

The list gives the number of steps and their order. The current step is announced from `aria-current`. A finished step a person can return to holds a link.

## Keyboard

None, unless a step holds a link.

## Related

The recipes use this component with no CSS of their own: [Booking admin](../recipes/booking-admin.html), [Courses](../recipes/courses.html). Copy the page that is closest to yours and change its content.

[Breadcrumb](breadcrumb.md), [Form](form.md), [Progress](progress.md).
