# Forms overview

A form is labelled fields in one label column, with a message under each field that has one. Every control is a native element; the library styles it and does not replace it.

## Anatomy

`rl-form` holds `rl-field` elements. A field is a label, a control and, when needed, `rl-help` and `rl-error`.

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="overview-name">Name</label>
    <input class="rl-input" id="overview-name" name="name" autocomplete="name"
      aria-describedby="overview-name-help">
    <span class="rl-help" id="overview-name-help">As it appears on the delivery note.</span>
  </div>
  <div class="rl-row">
    <button class="rl-button" type="submit" data-rl-emphasis="solid">Save</button>
  </div>
</form>
```

| Class | Element | Use |
|---|---|---|
| `rl-form` | `form` | The container of the fields |
| `rl-field` | `div`, or `fieldset` for a group | One label and its control |
| `rl-label` | `label`, or `legend` in a `fieldset` | The visible name of the control |
| `rl-input` | `input`, `select`, `textarea` | The control |
| `rl-choice` | `label` | A checkbox or radio and its text |
| `rl-help` | `span` | A hint under the control |
| `rl-error` | `span` | The message of a failed control |

## States

The states come from the browser, not from classes.

| State | What it looks like |
|---|---|
| Rest | Thin outline and a heavy bottom border |
| Hover | The outline takes the ink color |
| Keyboard focus | The 3px ring of the page and the bottom border in the accent color |
| Invalid | Alert-colored outline and a 4px bottom border, after the user has interacted, or when `aria-invalid="true"` |
| Disabled | Even dashed outline and a plane fill, with no bottom border |

## Where each part is described

- [Text fields](forms-text.md): `input` and `textarea`.
- [Select](forms-select.md): `select`, and a visible list.
- [Checks and radios](forms-choices.md): `rl-choice`.
- [Form layout](forms-layout.md): the label column.
- [Validation](forms-validation.md): messages and the module.

## Accessibility

- A visible `label` names every control, linked with `for` and `id`.
- A group of checks or radios is a `fieldset` with a `legend`.
- Color is not the only signal of a failed field: the border is thicker and a message is written.

## Limitations

The range, the input group and the floating label are described in [Range](forms-range.md), [Input group](forms-group.md) and [Floating labels](forms-float.md). See [Limitations](limitations.md).

## Related

[Form](form.md), [Button](button.md), [Notice](notice.md).
