# Range

`rl-range` styles `input type="range"`: a heavy line and a square handle in the ink color. It has the same width as a text field.

## Basic

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="range-pallets">Pallets</label>
    <input class="rl-range" id="range-pallets" name="pallets" type="range" min="1" max="20" value="8" aria-describedby="range-pallets-help">
    <p class="rl-help" id="range-pallets-help">Between 1 and 20 pallets.</p>
  </div>
</form>
```

## Show the value

The library draws no value. Write it in an `output` element and update it from a script. Without the script the number is still in the page as the starting value.

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="range-load">Load</label>
    <input class="rl-range" id="range-load" name="load" type="range" min="0" max="100" step="5" value="40">
    <p class="rl-help">Now <output id="range-load-value" for="range-load">40</output> percent.</p>
  </div>
</form>
```

```js
const range = document.querySelector('#range-load');
const output = document.querySelector('#range-load-value');
range.addEventListener('input', () => { output.value = range.value; });
```

## Disabled

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="range-fixed">Fixed rate</label>
    <input class="rl-range" id="range-fixed" name="fixed" type="range" min="0" max="10" value="3" disabled>
  </div>
</form>
```

## Accessibility

A range needs a visible `label`. A screen reader says the number; if the number alone means little, set `aria-valuetext` with the words, for example "8 pallets". Arrow keys, Home, End, Page Up and Page Down are native.

{{properties:range}}

## Limits

The line has no filled part, because the browsers do not let a stylesheet draw one without a script. There is no tick mark and no value label. Both engines get the same rules, written twice, one for each.

## Related

[Forms overview](forms-overview.md), [Text fields](forms-text.md), [Input group](forms-group.md).
