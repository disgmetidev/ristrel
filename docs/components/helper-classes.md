# Helper classes

Small pieces that no component owns: clearfix, truncation, vertical rule, icon link, stretched link and aspect ratio.

Example: [helpers.html](../examples/helpers.html).

## Anatomy

`rl-clearfix` on a box that contains floated children. `rl-truncate` on a block with one line of text. `rl-vr` is an empty element between items of a `rl-row`. `rl-icon-link` holds an `svg` and text. `rl-stretch` holds a link with `rl-stretched`; the link covers the whole box.

```html fragment
<article class="rl-stretch">
  <h2><a class="rl-stretched" href="#">North yard</a></h2>
  <p>14 Canal Road</p>
</article>
```

## Variants

None.

## States

Keyboard focus on `rl-stretched` draws the ring around the whole `rl-stretch` box.

## Properties

Set on any ancestor: `--rl-vr-*`, `--rl-icon-link-*`.  Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`edge-thin`, `line`, `space-2`, `focus-width`, `focus-offset`.

## Accessibility

Give a stretched link text that names the target; the whole box is one link. Mark the `svg` of an icon link `aria-hidden="true"`, and the empty `rl-vr` too. A truncated text is cut on screen only; the full text stays in the page.

## Keyboard

Native: the stretched link is the only stop in its box.

## Limitations

A control inside an `rl-stretch` box other than the stretched link is covered by it. Truncation hides text from sight: do not use it for a value a person has to read in full.

## Related

[Media](media.md), [layout](layout.md), [utilities](utilities.md).
