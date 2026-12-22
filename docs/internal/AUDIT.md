# Bootstrap 5.3.9 audit

Date: 2026-12-20. Package audited: `bootstrap@5.3.9` as installed from the npm registry.

## Reproduce

```
cd benchmarks
npm ci
npm run audit
```

Requires Node.js 24 and an installed Microsoft Edge (set `BROWSER_CHANNEL=chrome` to use Chrome).
Raw results are written to `benchmarks/results/*.json`. Browser results come from Edge 159.0.4402.55
on Windows 11. Firefox and Safari were not tested.

## Size

Bytes. gzip level 9, brotli quality 11. Source: `results/size.json`.

| File | Raw | gzip | brotli |
|---|---:|---:|---:|
| `dist/css/bootstrap.min.css` | 232,360 | 30,691 | 22,775 |
| `dist/css/bootstrap.rtl.min.css` | 232,468 | 30,718 | 22,895 |
| `dist/css/bootstrap-grid.min.css` | 51,789 | 5,920 | 2,840 |
| `dist/css/bootstrap-utilities.min.css` | 85,457 | 11,004 | 6,996 |
| `dist/js/bootstrap.bundle.min.js` (includes Popper) | 80,669 | 23,859 | 21,202 |
| `dist/js/bootstrap.min.js` (Popper not included) | 60,800 | 16,614 | 14,868 |
| `@popperjs/core` 2.11.8 `popper.min.js` | 20,122 | 7,353 | 6,630 |

## CSS structure

`dist/css/bootstrap.css`. Source: `results/css.json`.

| Metric | Value |
|---|---:|
| Rules (keyframes excluded) | 2,553 |
| Selectors | 2,966 |
| Unique class names | 2,026 |
| Unique custom properties | 449 |
| Declarations | 5,546 |
| Declarations with `!important` | 1,716 (1,660 are in the utilities build) |
| Highest specificity | (0,7,0), an `.input-group` rule with six `:not()` |
| Selectors at specificity (0,3,0) or higher | 297 |
| Color literals outside custom property declarations | 62 |
| `@layer` blocks | 0 |

## Theming

| Finding | Evidence |
|---|---|
| Overriding `--bs-primary` and `--bs-primary-rgb` at runtime changes none of: primary button, link, checked checkbox, active nav pill, progress bar, active page | `results/browser.json`, `runtimeTheming` |
| The compiled CSS repeats the primary color as a literal 41 times and references `var(--bs-primary)` or its RGB form 27 times | `results/css.json`, `themeCoupling` |
| Recoloring one button variant at runtime means overriding up to 14 declarations on `.btn-primary` | `themeCoupling.buttonVariantDeclarations` |
| Breakpoints are literal values in media queries and cannot change without a Sass build | `css.json`, `full.atRules` |

Deriving a new palette, breakpoint set, or spacing scale is a Sass build. Sass is the documented path,
and the package ships `scss/` for it.

### Sass toolchain

Source: `results/sass.json`. Bootstrap's own `package.json` pins Sass 1.78.0.

| Sass version | Result |
|---|---|
| 1.109.0 | Compiles. 330 deprecation warnings: 154 `global-builtin`, 87 `import`, 83 `if-function`, 6 `color-functions` |
| 2.2.0 (the `latest` tag on 2026-12-20) | Fails: `Undefined operation "red(#0d6efd) > 0".` |

A project that installs `sass` without a version range cannot compile Bootstrap 5.3.9 from source.
The prebuilt CSS in `dist/` is not affected.

## Dark mode and user preferences

| Finding | Evidence |
|---|---|
| Dark mode requires `data-bs-theme="dark"`. With the system set to dark and no attribute, the page stays white | `browser.json`, `darkMode` |
| `prefers-color-scheme`, `forced-colors`, and `prefers-contrast` do not appear in the CSS | `css.json`, `full.atRules` |
| `prefers-reduced-motion` is handled in CSS transitions | `css.json`, `full.atRules` |
| The autoplaying carousel keeps advancing under `prefers-reduced-motion: reduce` | `browser.json`, `carousel` |

## RTL

RTL is a second stylesheet (`bootstrap.rtl.css`), generated from the first. With `dir="rtl"` and the
LTR sheet, `.ms-3` still adds 16px on the left (`browser.json`, `rtl`). The LTR sheet has 802
physical-direction declarations and 8 logical ones. A page that mixes both directions cannot use one
stylesheet.

## Grid

Flexbox with 12 columns. `.row` uses negative inline margins to cancel column padding
(`dist/css/bootstrap.css`, `.row`). Column spans are chosen per viewport breakpoint through class
names: the grid-only build defines 1,194 classes. There are no `@container` rules.

## JavaScript

| Finding | Evidence |
|---|---|
| Importing `bootstrap`, or `js/dist/modal.js`, `collapse.js`, `tab.js`, in Node without a DOM throws `ReferenceError: document is not defined` | `results/ssr.json` |
| Dropdowns, tooltips, and popovers depend on `@popperjs/core`, declared as a peer dependency | `package.json` |
| Modal and offcanvas are `div` elements with a scripted focus trap, not `<dialog>`. No source file in the 12 components uses `inert` | `browser.json`, `results/js-source.json` |

## Accessibility by component

Probed in the browser with the markup in `benchmarks/audit/fixtures.js`.

| Component | Works | Gaps |
|---|---|---|
| Modal, offcanvas | `role="dialog"`, `aria-modal`, focus moves in and stays in, Escape closes, focus returns to trigger | Background is not `inert`; isolation for assistive technology relies on `aria-modal` |
| Dropdown | `aria-expanded`, arrow keys move between items, Escape closes and returns focus | Enter opens without moving focus; Home, End, and type-ahead do nothing; no `aria-haspopup` or menu roles. It does not implement the APG menu button pattern |
| Tabs | Arrow keys, Home, End, roving `tabindex`, `aria-selected` | Initialization waits for `load`; tabs inserted later need manual instances |
| Accordion | `aria-expanded`, keyboard activation | Scripted `div` structure instead of `<details>`. No arrow-key navigation (optional in APG) |
| Tooltip | Shows on focus, adds `aria-describedby` | Escape does not dismiss it (WCAG 2.2 SC 1.4.13) |
| Popover | Adds `aria-describedby` | Escape does not dismiss it |
| Carousel | Previous and next are buttons | Autoplay ignores reduced motion; the documented markup has no pause button and no live region |
| Form validation | Messages become visible | No `aria-invalid` and no `aria-describedby`; the author has to add both |

Alert, button toggle, collapse, scrollspy, and toast were read in source only (`js-source.json`), not
probed. Navbar, pagination, breadcrumb, progress, tables, badges, and list groups are CSS only: their
ARIA comes from the author's markup.

### Focus indicator

All four probed controls (button, text input, checkbox, close button) set `outline: none` and draw a
`box-shadow`. Source: `browser.json`, `focus` and `focusForcedColors`.

| Control | Ring against white | Border change on focus |
|---|---:|---:|
| Primary button | 1.84:1 | 1.43:1 |
| Text input | 1.41:1 | 1.58:1 |
| Checkbox | 1.41:1 | 1.58:1 |
| Close button | 1.41:1 | none |

WCAG 2.2 SC 1.4.11 uses 3:1 for visual information that identifies a state. In emulated forced colors
the `box-shadow` disappears and the remaining cue is a border color change at 1.39:1 (close button:
an opacity change only). This was not checked with a real Windows contrast theme.

### Color contrast

axe-core 4.14.1, `color-contrast` rule, over every theme color as solid button, outline button, badge,
text, and alert. Solid buttons, badges, and alerts pass in both modes.

| Mode | Failing text | Ratios |
|---|---|---|
| Light | warning, info, light (outline button and text); tertiary text | 1.05 to 3.12 |
| Dark | primary, secondary, success, danger (outline button and text); tertiary text | 3.28 to 4.09 |

The `light` variant is meant for dark surfaces; its light-mode failure is misuse rather than a defect.

### Target size

The checkbox is 16x16 CSS px, below the 24x24 of SC 2.5.8. A clickable label and the spacing exception
can make a given page conform, so this is not a failure on its own.

## What to keep

| Keep | Reason |
|---|---|
| Utility classes for one-off adjustments | Avoids writing a rule for a single margin or alignment |
| Theming values exposed as custom properties | The 449 properties show the demand; the gap is that they are not connected to each other |
| One consistent set of variant and size names across components | Learned once, applied everywhere |
| A prebuilt CSS file usable from a CDN with no build step | Lowest entry cost |
| Data attributes that wire behavior without writing JavaScript | Same |
| Reduced-motion handling for transitions | Already correct in CSS |

## Problems worth solving, in priority order

1. A runtime color change does not reach components.
2. Source theming depends on Sass and fails on the current Sass major.
3. Focus indicators are faint and nearly vanish in forced colors.
4. Dark mode ignores the system preference.
5. RTL needs a separate stylesheet.
6. No cascade layers: overriding means matching specificity up to (0,7,0) or using `!important`.
7. Importing the JavaScript on a server throws.
8. Dialogs and accordions reimplement what `<dialog>` and `<details>` provide.
9. The full stylesheet is 30.7 kB gzip with no built-in way to emit only the used classes.

## Where Bootstrap is ahead

| Area | Evidence |
|---|---|
| Adoption | 8,710,160 npm downloads in the week of 2026-12-13 (`api.npmjs.org/downloads/point/last-week/bootstrap`) |
| Third-party themes and templates | Not measured |
| Familiarity, tutorials, answered questions | Not measured |
| Component coverage | 12 JavaScript components plus the CSS-only set; Ristrel has none yet |
| Years of fixes across browsers and devices | Not measured |

## Not verified

- Screen readers (NVDA, JAWS, VoiceOver, TalkBack).
- Firefox, Safari, and mobile browsers.
- Real Windows contrast themes.
- Components listed as source only.
- Theme change timing and markup line counts: they need the Ristrel equivalent and belong to Stage 2.
