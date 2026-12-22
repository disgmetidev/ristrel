# Breadcrumb

The path to the current page.

Example: [navigation.html](../examples/navigation.html).

## Anatomy

`nav aria-label="Breadcrumb"` > `ol.rl-row.rl-trail` > `li` > `a`. The last link has `aria-current="page"`.

## Variants

None.

## States

The current page is bold without underline.

## Properties

Set on any ancestor: `--rl-trail-*`, `--rl-nav-*`. Defaults and effects in [VARIABLES.md](../VARIABLES.md).

## Tokens

`ink-soft`, `space-3`.

## Accessibility

The separator has empty alternative text and is not announced; old browsers are listed in [LIMITATIONS.md](../LIMITATIONS.md).

## Keyboard

Native links.

## Limitations

The separator uses CSS alternative text so that it is not announced. Chrome before 77, Firefox before 128 and Safari before 17.4 announce it.

## Related

[Navigation](navigation.md).
