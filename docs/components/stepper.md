# Form in steps

A form that shows one part at a time and checks each part before the next. In `ristrel-apps.min.css`, with `initApps`.

Example: [stepper.html](../examples/stepper.html).

## Anatomy

A `form.rl-stepper` with an [`rl-steps`](steps.md), one `fieldset.rl-step` for each and buttons with `data-rl-go`. Write the buttons with `hidden`: without the script the whole form is on the page and they have nothing to do. It needs `ristrel-apps.min.css` and `initApps`, from a module apart from `init`:

```js
import { init } from '@disgmetidev/ristrel/behavior';
import { initApps } from '@disgmetidev/ristrel/behavior/apps';

initApps(document);
init(document);
```

```html
<form class="rl-stepper" action="#" method="get">
  <ol class="rl-steps"><li>Contact</li><li>Delivery</li></ol>
  <fieldset class="rl-step">
    <legend>Contact</legend>
    <div class="rl-field"><label class="rl-label" for="name">Name</label><input class="rl-input" id="name" name="name" required aria-describedby="name-error"><span class="rl-error" id="name-error"></span></div>
  </fieldset>
  <fieldset class="rl-step">
    <legend>Delivery</legend>
    <div class="rl-field"><label class="rl-label" for="street">Street</label><input class="rl-input" id="street" name="street" required aria-describedby="street-error"><span class="rl-error" id="street-error"></span></div>
  </fieldset>
  <div class="rl-row">
    <button class="rl-button" type="button" data-rl-go="prev" hidden>Back</button>
    <button class="rl-button" type="button" data-rl-emphasis="solid" data-rl-go="next" hidden>Next</button>
    <button class="rl-button" data-rl-emphasis="solid">Send</button>
  </div>
</form>
```

## Variants

None.

## States

The step in view has `aria-current="step"` in the list. The form sends `rl:change` with `detail.index` and `detail.id`.

## Properties

Methods, on the element once `initApps` has run:

```js
const form = document.querySelector('.rl-stepper');
form.next();
form.previous();
form.select(0);
```

They return `false` when a step on the way has an error. The button to send is any submit button of the form: it shows in the last step.

## Tokens

The ones of the [form](form.md) and of the [steps](steps.md).

## Accessibility

A step with an error does not go on: the message is written beside its field and the first one takes the focus. Going on, the focus goes to the title of the new step, so a screen reader says where it is. The messages are those of the [form messages](../site/forms-validation.md).

## Keyboard

Enter in a field goes to the next step, and sends the form in the last one.

## Limitations

The steps are a line: there are no branches. To skip one, remove its `fieldset` before calling `initApps`.

## Related

The recipe that uses it: [Booking admin](../recipes/booking-admin.html).

[Form](form.md), [steps](steps.md).
