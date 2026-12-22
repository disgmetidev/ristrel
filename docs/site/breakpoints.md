# Breakpoints and container queries

The components have no breakpoints: a component changes by the width of its container, not of the window. The only queries on the width of the window are the visibility helpers `rl-hide-sm-up` to `rl-hide-lg-down`, which are in the optional utilities file and in `ristrel-all.min.css`, not in the core. The [layout guide](layout-guide.md) says which to use.

## Container queries

{{queries}}

Each query reads the nearest ancestor container of the element it styles; see [Containers](containers.md). A form or a section in a narrow column changes by the width of that container, not by the width of the window.

## Other media queries

{{media}}

## Your own queries

The values above are fixed in the stylesheet. To change a component at a width of your own, write your own query in your own CSS. Rules outside a layer beat every layer of the library, so the rule needs no extra specificity.

## Limitations

- Grid columns are not set per window breakpoint. `rl-grid` makes as many equal columns as fit, and `data-rl-columns`, `data-rl-wide`, `data-rl-weights` and `data-rl-span` answer to the container; see [Columns](columns.md).
- The two query widths cannot be changed with a custom property, because a custom property cannot be used inside a container query condition.

## Related

[Layout guide](layout-guide.md), [Containers](containers.md), [Page and sections](page-and-sections.md), [Form layout](forms-layout.md).
