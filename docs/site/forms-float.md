# Floating labels

`rl-float` holds a field and its label. The label sits inside the field while it is empty and moves above the value on focus or when the field has a value.

## Basic

```html
<form class="rl-form" action="#">
  <div class="rl-float">
    <input class="rl-input" id="float-name" name="name" placeholder=" " autocomplete="name">
    <label class="rl-label" for="float-name">Contact name</label>
  </div>
  <div class="rl-float">
    <input class="rl-input" id="float-email" name="email" type="email" placeholder=" " autocomplete="email" value="yard@example.com">
    <label class="rl-label" for="float-email">Contact email</label>
  </div>
</form>
```

## Rules

The field comes first and the label after it. The field has `placeholder=" "`, one space: the stylesheet reads `:placeholder-shown` to know whether there is a value. The label has a `for` like any other.

```css
.rl-float > .rl-input:is(:focus, :not(:placeholder-shown)) ~ .rl-label { /* the raised label */ }
```

## Textarea

```html
<form class="rl-form" action="#">
  <div class="rl-float">
    <textarea class="rl-input" id="float-notes" name="notes" placeholder=" "></textarea>
    <label class="rl-label" for="float-notes">Notes for the driver</label>
  </div>
</form>
```

{{properties:float}}

## Limits

A label that is longer than the field is cut with an ellipsis, so keep it short and put the rest in a help text. The raised label is 14 px, like help text. A field with a floating label has no `rl-help` or `rl-error` inside `rl-float`; put them after it, in an `rl-field`. A visible placeholder cannot be used with it.

## Related

[Forms overview](forms-overview.md), [Text fields](forms-text.md), [Validation](forms-validation.md).
