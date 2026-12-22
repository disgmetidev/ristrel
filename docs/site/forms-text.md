# Text fields

`rl-input` styles `input` and `textarea`. It sets the height, the padding, the outline and the heavy bottom border that the field is written on.

## Inputs

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="text-name">Name</label>
    <input class="rl-input" id="text-name" name="name" autocomplete="name">
  </div>
  <div class="rl-field">
    <label class="rl-label" for="text-email">Email</label>
    <input class="rl-input" id="text-email" name="email" type="email" autocomplete="email">
  </div>
  <div class="rl-field">
    <label class="rl-label" for="text-secret">Password</label>
    <input class="rl-input" id="text-secret" name="secret" type="password" autocomplete="current-password">
  </div>
  <div class="rl-field">
    <label class="rl-label" for="text-quantity">Quantity</label>
    <input class="rl-input" id="text-quantity" name="quantity" type="number" min="1">
  </div>
</form>
```

The class works on the `input` types above. Other types are not shown here and have not been checked one by one.

## Textarea

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="text-notes">Notes for the driver</label>
    <textarea class="rl-input" id="text-notes" name="notes"></textarea>
  </div>
</form>
```

A textarea is at least `--rl-textarea-height` high and can be resized vertically.

## Disabled

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="text-account">Account</label>
    <input class="rl-input" id="text-account" value="HT-20931" disabled>
  </div>
</form>
```

A disabled field keeps its whole outline, dashed, and loses the bottom border: there is nothing to write on.

## Help text

Put the hint in `rl-help` and link it with `aria-describedby`, so it is read with the field. See [Forms overview](forms-overview.md).

## Custom properties

{{properties:input}}

## Accessibility

Use a visible `label` with `for`. A placeholder is not a label.

## Related

[Select](forms-select.md), [Validation](forms-validation.md), [Form layout](forms-layout.md).
