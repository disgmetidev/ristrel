# Gaps against Bootstrap

Verdicts under the admission criterion. Bytes are what Bootstrap 5.3.9 adds, gzip, over the six-component
subset (`candidateCostsOverSubset` in `benchmarks/results/compare.json`).

| Candidate | Verdict | Reason | Bootstrap CSS / JS | Ristrel |
|---|---|---|---|---|
| Badge or label | Discard | A status is a word in a cell or heading. A colored pill adds no information and looks operable | 121 / 0 | Text |
| Tooltip | Discard | WCAG 1.4.13 needs it dismissible and hoverable, which needs script; touch has no hover. Put the text on the page | 514 / 3,387 | Visible text, `rl-help` |
| Timed notification | Discard | A message that leaves on a timer is missed by some readers (WCAG 2.2.1) | 322 / 573 | `rl-notice` with `role="status"`; it stays |
| Side drawer | Implement | Filters and detail beside the page; the dialog element already does the hard part | 780 / 604 | `rl-dialog[data-rl-side]`, 377 B of rules, no script |
| Selection list | Native | `select`, `select multiple` and checkboxes are complete and accessible | - | `select.html` |
| Loading indicator | Native | `progress` without `value` is indeterminate and named by a label. An animation adds motion only | 248 / 0 | `progress` |
| Pagination | Native | A list of links. Only the target size and current state needed rules | 377 / 0 | `nav` rules |
| Step navigation | Native | An ordered list with `aria-current="step"`. The order and the position are already in the markup | no component | `nav` rules |

Drawer markup on the same content: Ristrel 16 elements, 863 bytes, 11 class names; Bootstrap 19, 1,217, 25.
The Bootstrap markup is ours, in `benchmarks/compare/bootstrap-components.html`.

Removal condition for each discard: a real screen that cannot be built with the listed substitute.

## Touch size of the default controls

Measured with real boxes (`web/tests/next.test.js`, "controls are at least"): a button or a text field at the default size (`--rl-control-medium`) is 36 px high at 390 px wide, on a touch emulation too, because the core has no rule for coarse pointers. That passes the 24 px minimum of WCAG 2.2 (2.5.8) and is below the 44 px that the site asks of its own controls. `data-rl-size="large"` is 48 px. The site's own controls are raised to 44 px with its own CSS; the sample controls of the live result on Installation are the library default and are left at 36 px on purpose, so the page shows what the library does. Changing the default would change the core, which is under a size gate; the option is a rule in an optional file for `pointer: coarse`. Not decided.
