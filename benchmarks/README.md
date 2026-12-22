# Benchmarks

```
npm run benchmark          # Ristrel against Bootstrap 5.3.9
npm run audit:bootstrap    # audit of the Bootstrap package alone
```

Results: `benchmarks/results/*.json`. Requires Node.js 24 and Microsoft Edge (`BROWSER_CHANNEL=chrome`
for Chrome).

## What is compared

| Name | CSS | JavaScript |
|---|---|---|
| `bootstrap` | `dist/css/bootstrap.min.css` as shipped | `dist/js/bootstrap.bundle.min.js` as shipped |
| `bootstrapSubset` | `compare/bootstrap-subset.scss`, compiled and compressed with Sass | `compare/bootstrap-subset.js`, bundled and minified with esbuild |
| `ristrel` | `dist/ristrel.min.css` | `behavior/index.js`, bundled and minified with esbuild |

Sass is pinned to 1.109.0 (`sass-v1` in `package.json`): Bootstrap 5.3.9 does not compile with Sass 2.
The subset keeps only the utility families the two comparison pages use. The benchmark renders the
full and subset pages and counts differing pixels (`subsetPixelsDifferingFromFull`). The known
difference is the accordion chevron, whose color the distributed file rounds to hex.

The subset is what these pages need. A real application that uses more components needs more.
CSS purging (for example PurgeCSS) could make either library smaller and is not measured.

`bootstrapEquivalentsCss` adds Bootstrap's table, alert, breadcrumb, visually hidden helper and
offcanvas to the subset, so that it covers every component Ristrel ships; `bootstrapEquivalentsJs` adds
the offcanvas plugin. **We wrote the markup for those equivalents**, from the v5.3 documentation, in
`compare/bootstrap-components.html`; it is not a page published by Bootstrap. Pagination and steps are
not added: Ristrel ships no component for them, only native lists.

`candidateCostsOverSubset` is what each Bootstrap component adds, gzip, on top of the six-component
subset. `grid`, `sidebar` and `drawer` compare one piece each.

The number of custom properties is reported because it is easy to check. It does not measure quality:
Bootstrap declares more.

## How the Bootstrap markup was written

Sources: the v5.3.9 documentation, `site/src/content/docs/` in `twbs/bootstrap`.

| Part | Example followed | Differences from the example |
|---|---|---|
| Form layout | `forms/layout`, Horizontal form | `col-sm-3` and `col-sm-9` instead of 2 and 10, for longer labels; buttons in an offset column |
| Validation | `forms/validation`, Custom styles | Script copied as published. Messages written for these fields; no `valid-feedback` |
| Modal | `components/modal`, Live demo | Texts; the footer's primary action uses `btn-danger` |
| Dropdown | `components/dropdowns`, Single button | `button` items instead of links, because they are actions |
| Tabs | `components/navs-tabs`, JavaScript behavior | `aria-label` on the list |
| Accordion | `components/accordion`, Example | `h3` instead of `h2`, under the section's `h2` |
| Grid page | `layout/grid`, Row columns | `ul` and `li` as row and column |
| Sidebar page | `layout/grid`, Column classes (`col-md-8`, `col-md-4`) | Texts |
| Components page | `content/tables`, `components/breadcrumb`, `components/alerts`, `components/offcanvas` | Texts |

Buttons are the solid variants. A Stage 2 version used `btn-outline-*`, which fails color contrast in
Bootstrap's dark mode; that was a choice made by this benchmark, not by the examples, and was removed.
The outline variants remain documented failures in `docs/internal/AUDIT.md`.

## Limits

- One screen and one grid page. Other pages give other ratios.
- Both libraries were measured in Chromium only.
- Theme switch time is below the resolution that separates the two.
- The invalid-field row counts different things; read the field names in `compare.json`:
  `controlsWithAriaInvalidAttribute` is the DOM attribute, `controlsExposedAsInvalidByChromium` is
  what the accessibility tree reports, `invalidMessagesInDescriptions` is whether the message is part
  of the control's accessible description. None is a screen reader test.
