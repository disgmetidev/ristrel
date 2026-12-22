# Writing direction

The library is written with logical properties, so a right-to-left page needs no second stylesheet. Set `dir="rtl"` on the `html` element, or on any element for its subtree.

## What changes

Spacing, borders, alignment and position use the start and end of the line: `inline-size`, `margin-inline`, `padding-block`, `border-inline-start`, `text-align: start`, `inset-inline`. The built stylesheet contains no physical `left`, `right`, `margin-left`, `padding-right` or `float`; a test fails if one is added.

```html
<main class="rl-page" dir="rtl" lang="ar">
  <h1>Delivery</h1>
  <form class="rl-form" action="#">
    <div class="rl-field">
      <label class="rl-label" for="rtl-name">Name</label>
      <input class="rl-input" id="rtl-name" name="name">
    </div>
  </form>
</main>
```

## What is tested

Each of these runs in a browser with `dir="rtl"`, in the engines listed in [Browsers and devices](browsers.md):

{{checks}}

## Not tested

The other components are written with the same properties and have not been mirrored one by one. Text in a script that needs shaping depends on the fonts of the system. No right-to-left language has been read by a person for this documentation.

## Related

[Limitations](limitations.md), [Browsers and devices](browsers.md).
