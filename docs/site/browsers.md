# Browsers and devices

What the test suite runs on, and what it does not.

## Tested

{{engines}}

On each of them the suite runs axe, the keyboard paths, the overflow at 320, 768 and 1280 px, light and dark,
and the library built from the packed tarball. Older versions are not tested.

## Needs a recent browser

- Popover placement. A popover is placed next to its button from Chrome 129, Firefox 147 and Safari 26.
  Earlier it opens centered in the viewport and stays usable. See [Limitations](limitations.md).
- `command` and `commandfor`. Where they are missing, `initInvokers` from the
  [behavior module](javascript.md) opens and closes a dialog.
- The breadcrumb separator uses CSS alternative text so that it is not announced. Chrome before 77,
  Firefox before 128 and Safari before 17.4 announce it.

## Not tested

- Touch devices.
- Safari on Apple hardware. The WebKit that is tested is Playwright's build for Windows.
- Forced colors, except as emulated in Chromium.
- Screen readers. See [Accessibility](accessibility.md).

## Related

[Limitations](limitations.md), [Installation](installation.md).
