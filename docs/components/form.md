# Form

Labelled fields in one label column, with error messages linked to their controls.

Examples: [form.html](../examples/form.html), [select.html](../examples/select.html), [fields.html](../examples/fields.html).

## Anatomy

`rl-form` > `rl-field` > `rl-label`, `rl-input`, `rl-help`, `rl-error`. A checkbox or radio goes in `rl-choice`. Group them in a `fieldset.rl-field`.

`rl-range` is a slider. `rl-group` holds a field with `rl-addon` text or a button beside it, in one outline. `rl-float` holds a field and its label, with the label inside the field until there is a value.

## Variants

`rl-input` on `input`, `select` and `textarea`. A selection list is native: `select`, `select multiple size` for a visible list, or a `fieldset` of `rl-choice` checkboxes when every option should be read. There is no custom listbox.

`rl-range` on `input type="range"`. `rl-float` needs `placeholder=" "` on its field and the label after it.

## States

Hover: ink outline. Keyboard focus: the bottom border turns `accent`. Invalid: alert outline, 4px bottom border and message. Disabled: even dashed outline and plane fill.

## Properties

`data-rl-validate` on the form turns the script on. `data-rl-message` on a control sets its message. `initValidation(root, { messages })` translates the defaults per validity state.

Set on any ancestor: `--rl-form-*`, `--rl-field-*`, `--rl-label-*`, `--rl-input-*`, `--rl-choice-*`, `--rl-range-*`, `--rl-addon-*`, `--rl-float-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `edge-field`, `edge-strong`, `radius-field`, `measure-field`, `measure-label`, `ink`, `ink-soft`, `accent`, `alert`.

## Accessibility

Errors set `aria-invalid` and are added to `aria-describedby`. Without the script the browser reports errors.

## Keyboard

Native. Submitting moves focus to the first invalid control.

## Limitations

A floating label is cut with an ellipsis when it is longer than the field; keep it short. `rl-range` shows no filled part and no value; show the value in text beside it. Each `rl-form` sizes its own label column, so labels line up across groups only inside one form. Error messages in the library language need the behavior module; without it the browser reports errors in its own language.

## Related

The recipes use this component with no CSS of their own: [Agency](../recipes/agency.html), [Booking admin](../recipes/booking-admin.html), [Settings](../recipes/settings.html), [Store](../recipes/store.html). Copy the page that is closest to yours and change its content.

[Button](button.md), [notice](notice.md).
