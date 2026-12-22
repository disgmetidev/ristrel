# Validation

Validation is the browser's. The library shows its result and, with the module, writes the message.

## Without the module

The browser checks `required`, `type`, `pattern`, `min`, `max` and the rest, and reports a failure in its own language. After the user has interacted with a field, a failed one is drawn with an alert outline and a thicker bottom border (`:user-invalid`). A control with `aria-invalid="true"` is drawn the same way.

```html
<form class="rl-form" action="#">
  <div class="rl-field">
    <label class="rl-label" for="valid-name">Name</label>
    <input class="rl-input" id="valid-name" name="name" required autocomplete="name">
  </div>
  <div class="rl-row">
    <button class="rl-button" type="submit" data-rl-emphasis="solid">Save</button>
  </div>
</form>
```

## With the module

`data-rl-validate` on the form turns the module on. It sets `novalidate` on the form, so the browser shows no message of its own. A field stays quiet until the user has edited it or has tried to submit. Then the module writes the message of a failed control into the `rl-error` element of the same `rl-field`, sets `aria-invalid` and adds the message to `aria-describedby`. The element is hidden while it is empty.

```html
<form class="rl-form" action="#" data-rl-validate>
  <div class="rl-field">
    <label class="rl-label" for="valid-email">Delivery contact</label>
    <input class="rl-input" id="valid-email" name="email" type="email" required
      autocomplete="email" data-rl-message="Enter a full address, such as name@example.com.">
    <span class="rl-error"></span>
  </div>
  <div class="rl-row">
    <button class="rl-button" type="submit" data-rl-emphasis="solid">Save</button>
  </div>
</form>
```

```js
import { init } from '@disgmetidev/ristrel/behavior';

init(document);
```

## Messages

Without the module the messages are the browser's. With it they come from the library, in English, whatever the browser language. Translate them by state with the `messages` option of `init`, or by control with `data-rl-message`, which wins. A message set with `setCustomValidity` is shown as written. The keys are listed in [JavaScript](javascript.md).

## Accessibility

- A failed control has `aria-invalid="true"` and its message in `aria-describedby`.
- Submitting a form with an invalid control moves focus to the first invalid control, by the browser without the module and by the module with it.
- The outline is not the only signal: the bottom border is thicker and the message is text.

## Limitations

- The module needs JavaScript for the library messages. Without it the browser reports errors in its own language.
- The module writes messages into the `rl-error` of the `rl-field` that holds the control. A field without one still gets `aria-invalid`, and no message.

## Related

[Forms overview](forms-overview.md), [JavaScript](javascript.md), [Text fields](forms-text.md).
