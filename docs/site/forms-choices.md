# Checks and radios

`rl-choice` puts a native checkbox or radio next to its text and gives the pair a target as tall as a control. The box itself is the browser's, colored through `accent-color`.

## Checkbox

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-choice"><input type="checkbox" name="terms"> Cut timber cannot be returned</label>
  </div>
</form>
```

## Switch

`role="switch"` on the checkbox draws it as a switch. Use it for a setting that takes effect at once, and a checkbox for a choice that is sent with the form.

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-choice"><input type="checkbox" role="switch" name="summary" checked> Weekly summary by email</label>
  </div>
</form>
```

## Group

A group is a `fieldset` with a `legend`. The legend is its name.

```html
<form class="rl-form" action="#">
  <fieldset class="rl-field">
    <legend class="rl-label">Delivery</legend>
    <label class="rl-choice"><input type="radio" name="when" value="today" checked> Today</label>
    <label class="rl-choice"><input type="radio" name="when" value="tomorrow"> Tomorrow</label>
  </fieldset>
</form>
```

Radios with the same `name` are one group, and the arrow keys move between them. That is the behavior of the browser.

## Disabled

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-choice"><input type="checkbox" name="express" disabled> Express delivery</label>
  </div>
</form>
```

## Custom properties

{{properties:choice}}

## Accessibility

The `label` wraps the control, so the whole text is the target. A group without a `legend` has no name.

## Related

[Select](forms-select.md), [Validation](forms-validation.md).
