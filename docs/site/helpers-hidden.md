# Visually hidden

## The class

`rl-visually-hidden` hides an element on screen and keeps it for assistive technology. It is a utility, so the generator writes it when a project uses it. It is not in the static file.

{{hidden-css}}

```html
<button class="rl-button" type="button">
  <span class="rl-visually-hidden">Remove line </span>x
</button>
```

## The hidden attribute

The `hidden` attribute hides an element, and a rule in the last layer keeps a `display` set by a component from showing it again. `hidden="until-found"` is left to the browser.

{{hidden-rule}}

```html
<p hidden>Shown by a script.</p>
```

The utilities are in the same layer and come after this rule, so a class such as `rl-d-flex` on an element that has `hidden` shows it. Use one of the two.

## Related

[Helpers](helpers.md), [Focus ring](helpers-focus.md).
