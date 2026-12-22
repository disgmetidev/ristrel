# Containers

A container is an element that container queries measure. The library makes two kinds of element containers.

## Elements that are containers

{{containers}}

## What measures them

{{measured}}

## Behavior

- A rule inside `@container` measures the nearest ancestor container of the element it styles, not the element itself.
- The columns of an `rl-form` and of an `rl-section` are rules on that element, so they measure the container around it. Place them inside `rl-page`, or inside any element with `container-type: inline-size`.
- Outside a container those rules do not apply and the form or section keeps one column. This is tested; see the checks in [Form layout](forms-layout.md).
- The rules for the fields inside a form measure the form, because the form is a container.
- A container takes no width from its content. `rl-page` and `rl-form` fill the line of their parent.

## Limitations

- A form or a section outside a container keeps one column at any width.

## Related

[Breakpoints and container queries](breakpoints.md), [Page and sections](page-and-sections.md), [Form layout](forms-layout.md).
