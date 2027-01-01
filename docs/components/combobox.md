# Combobox and multiselect

A native select that can be searched, for one value or for several. In `ristrel-apps.min.css`, with `initApps`.

Example: [combobox.html](../examples/combobox.html).

## Anatomy

A `div` around a native `select`: `rl-combobox` for one value, `rl-multiselect` for a `select` with `multiple`. The select keeps the value, so the form sends it as always. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<div class="rl-field">
  <label class="rl-label" for="city">City</label>
  <div class="rl-combobox">
    <select class="rl-input" id="city" name="city">
      <option value="">Choose a city</option>
      <option>Lima</option>
      <option>Quito</option>
    </select>
  </div>
</div>
```

The module writes the chosen values of an `rl-multiselect` in an `rl-combobox-chips`.

## Variants

`rl-multiselect`: each chosen value is a button above the field that takes it out.

## States

Open or closed. The select sends `input` and `change`, and the wrapper sends `rl:change` with `detail.value` and `detail.values`. The marks of the [form messages](../site/forms-validation.md) on the select are copied to the field.

## Properties

Methods, on the element once `initApps` has run:

```js
const city = document.querySelector('.rl-combobox');
city.open();
city.close();
city.toggle();
city.select('Lima');
document.querySelector('.rl-multiselect')?.select(['Ada', 'Diego']);
```

## Tokens

`raised`, `plane`, `line`, `radius-field`, `shadow-2`.

## Accessibility

The combobox pattern of the ARIA authoring practices with a list. The label of the select names the field, a live region says how many options there are, and the search ignores accents and capitals. Without the script the native select is there.

## Keyboard

| Key | What it does |
|---|---|
| Any letter | Opens the list and filters it |
| Down, Up | Opens the list; then the next and the previous option |
| Enter | Chooses the option |
| Escape | Closes and leaves the value as it was |
| Backspace, in an empty field of an `rl-multiselect` | Takes out the last value |

## Limitations

- The groups of `optgroup` are not drawn: the options are in one list.
- After a change of the `select` from your script, send a `change` event so the field follows.
- Every option is in the page. For thousands of them, load the ones that match as the person types and replace the options of the select.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Inbox](../recipes/inbox.html), [Settings](../recipes/settings.html), [Store](../recipes/store.html), [Taskboard](../recipes/taskboard.html). Copy the page that is closest to yours and change its content.

[Form](form.md), [select](../site/forms-select.md), [command palette](command.md).
