# Browser support

What the test suite runs on, and what it does not.

## Tested

{{engines}}

On each of them the suite runs axe, the keyboard paths, the overflow at 320, 768 and 1280 px, light and dark,
and the library built from the packed tarball. Older versions are not tested.

## Features, measured

What each engine of the matrix has, as measured by the tests in the last run (`tests/support.test.js`). `no` means the engine does not have the feature, and Ristrel falls back as described below. Nothing in this table is written by hand.

{{support}}

## Needs a recent browser

- Popover placement. A popover is placed next to its button from Chrome 129, Firefox 147 and Safari 26.
  Earlier it opens centered in the viewport and stays usable. See [Limitations](limitations.md).
- `command` and `commandfor`. Where they are missing, `initInvokers` from the
  [behavior module](javascript.md) opens and closes a dialog. Both paths are tried in every engine: the dialog opens, Escape closes it, and where the engine has the attributes the page works without the module.
- Container queries. A component in an engine without them shows its narrow layout in a single column; nothing is hidden.
- Scroll timelines (`animation-timeline`). Where they are missing, the [scroll motion](../components/scroll-motion.md) presets do nothing and every block is on the page from the start. A pinned scene works in all of them.
- View transitions between pages. Where they are missing the page changes as always.
- `backdrop-filter`. Without it the surfaces of the `glass-aurora` look are solid.
- `light-dark()`. Without it the page keeps its light colors; the browser draws its own dark controls but the looks do not follow the system.
- The breadcrumb separator uses CSS alternative text so that it is not announced. Chrome before 77,
  Firefox before 128 and Safari before 17.4 announce it.

## Also tried

- Right to left: the first eight looks, on the store and two recipes, do not scroll sideways at 360 and 1280 px, and the header keeps its brand at the start.
- Print: nothing is wider than the paper and a toast is not printed.
- Forced colors: a button and a field keep a border that the system draws (Chromium emulation).
- Keyboard focus: the first controls reached with Tab have an outline of at least 2 px, light and dark.
- Reduced motion: no animation runs on a recipe after the load.

## Not tested

- Touch devices.
- Safari on Apple hardware. The WebKit that is tested is Playwright's build for Windows.
- Forced colors, except as emulated in Chromium.
- Screen readers. See [Accessibility](accessibility.md).

## Related

[Limitations](limitations.md), [Installation](installation.md).
