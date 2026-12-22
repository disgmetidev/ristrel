# Optimize

The sizes on this page are measured from the built files when the site is built. They are not typed.

## Files

{{files}}

The package exports one stylesheet. There is no import for a single component, so a component cannot be left out of the file that the package ships.

## Layers

The minified stylesheet holds five cascade layers. Each size is the gzip size of that layer's block of the minified file, taken alone.

{{layers}}

`rl.utilities` in the main file holds one rule, for the `hidden` attribute. The utility classes are not in it; see [Utilities](utilities.md).

## Utilities

The static file `ristrel-utilities.min.css` holds {{static-count}} classes. A project that uses others generates a file with only the classes its sources use, so the file is as small as the use. See [Static file](utilities-static.md).

## JavaScript

{{script}}

The module has no dependencies and nothing runs on import. A page that does not use tabs, form messages or the `command` attribute does not need it at all; see [JavaScript](javascript.md).

## What can be left out

- The behavior module: every component keeps working without it, except the keyboard pattern of tabs and the library messages of forms.
- The utilities file: nothing in the components depends on it.
- A theme: the defaults are complete.

## Related

[Customize](customize.md), [Layers and z-index](layers.md), [JavaScript](javascript.md).
