# Select

`rl-input` on a native `select` gives it the field outline. The list of options is the browser's, which is the one that works with every keyboard, touch screen and assistive technology.

## Drop-down

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="select-yard">Yard</label>
    <select class="rl-input" id="select-yard" name="yard">
      <option>North</option>
      <option>Harbour</option>
    </select>
  </div>
</form>
```

## Visible list

`multiple` or `size` makes a list that shows its options. The padding then comes from `--rl-select-list-padding`.

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="select-days">Delivery days</label>
    <select class="rl-input" id="select-days" name="days" multiple size="3">
      <option>Monday</option>
      <option>Wednesday</option>
      <option>Friday</option>
    </select>
  </div>
</form>
```

When every option should be read at once, a `fieldset` of checks is clearer; see [Checks and radios](forms-choices.md).

## Limitations

There is no custom listbox. The open drop-down of a closed `select` is drawn by the browser and takes its look from the browser and the operating system.

## Related

[Text fields](forms-text.md), [Checks and radios](forms-choices.md).
