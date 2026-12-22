# Form layout

On a narrow container a form is one column: label above field. From a container width of {{form-width}} the labels move to a column of their own, sized to the longest label, and the fields line up beside them.

## The label column

```html
<main class="rl-page">
  <h1>Delivery</h1>
  <form class="rl-form" action="#">
    <div class="rl-field">
      <label class="rl-label" for="layout-name">Name</label>
      <input class="rl-input" id="layout-name" name="name">
    </div>
    <div class="rl-field">
      <label class="rl-label" for="layout-delivery-contact">Delivery contact</label>
      <input class="rl-input" id="layout-delivery-contact" name="contact" type="email">
    </div>
    <div class="rl-row">
      <button class="rl-button" type="submit" data-rl-emphasis="solid">Save</button>
    </div>
  </form>
</main>
```

The fields share the label column through a subgrid, so no width is set per field. Other children of the form, such as the row of buttons, align with the fields.

## What it needs

The form must be inside a container: `rl-page`, or any element with `container-type: inline-size`. The columns read that container, and the fields read the form itself. A form with no container around it keeps one column at any width. This is checked in a browser for a form in `rl-page`, in a wide container of your own, and in no container.

## Groups

A `fieldset.rl-field` keeps one column and sits in the field column. Its legend and its choices stack inside it.

## Custom properties

{{properties:form}}

## Limitations

- Each form sizes its own label column. Labels line up across groups only inside one form.
- A form outside a container keeps one column.

## Related

[Containers](containers.md), [Breakpoints and container queries](breakpoints.md), [Page and sections](page-and-sections.md).
