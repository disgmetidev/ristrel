# Input group

`rl-group` puts a field and text or a button in one outline. The text goes in `rl-addon`.

## Text before and after

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="group-budget">Budget in euros</label>
    <div class="rl-group">
      <span class="rl-addon" aria-hidden="true">EUR</span>
      <input class="rl-input" id="group-budget" name="budget" type="number" min="0" aria-describedby="group-unit">
      <span class="rl-addon" id="group-unit">per pallet</span>
    </div>
  </div>
</form>
```

The first addon is only a hint to the eye and is hidden from assistive technology, so the label says "in euros". The second is linked with `aria-describedby` so it is read with the field.

## A button

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="group-search">Find an order</label>
    <div class="rl-group">
      <input class="rl-input" id="group-search" name="order" type="search" placeholder="Order number">
      <button class="rl-button" type="button">Search</button>
    </div>
  </div>
</form>
```

The button loses its rounded corners inside the group, so the three pieces read as one line.

## Select

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="group-weight">Weight</label>
    <div class="rl-group">
      <input class="rl-input" id="group-weight" name="weight" type="number" min="0">
      <select class="rl-input" id="group-weight-unit" name="unit" aria-label="Unit">
        <option>kg</option>
        <option>t</option>
      </select>
    </div>
  </div>
</form>
```

A select inside the group does not shrink: it keeps the width its longest option needs.

{{properties:addon}}

## Limits

Every control in the group needs its own name: a label, `aria-label` or `aria-labelledby`. The text of an addon is not a label. The group does not wrap; keep the pieces few and short, because it keeps one line down to 320 px.

## Related

[Forms overview](forms-overview.md), [Text fields](forms-text.md), [Range](forms-range.md).
