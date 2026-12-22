# Icon link

`rl-icon-link` puts an icon and text in one line, with a gap and aligned to the middle. The icon is an inline `svg` that takes the color of the text.

```html
<a class="rl-icon-link" href="#">
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1a5 5 0 0 0-5 5c0 3.5 5 9 5 9s5-5.500 5-9a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="currentColor"/></svg>
  North yard
</a>
```

The icon is `1em` wide and high; change it with `--rl-icon-link-size`. Mark the `svg` with `aria-hidden="true"`: the text names the link. An icon without text needs a name of its own, for example [visually hidden](helpers-hidden.md) text.

{{properties:icon-link}}

## Related

[Helpers](helpers.md), [Button](button.md).
