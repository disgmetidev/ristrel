# Audit before 0.8.0

State audited: the working tree at 0.7.1 (0.7.0 is the published version). Every figure below was measured on this tree or read from a file. Commands: `npm pack --dry-run --json`, `node diagnosis/visual/audit-shots.mjs audit`, `node diagnosis/landing/measure.mjs`. Browser of the captures: the installed Edge.

## a) Package

| Fact | Value | Source |
| --- | --- | --- |
| Tarball | 104,121 B, 457,684 B unpacked, 51 files | npm pack |
| Core | 7,079 B gzip | dist/ristrel.min.css |
| Everything | 16,421 B gzip | dist/ristrel-all.min.css |
| Behavior entry | 267 B gzip, imports five modules | behavior/index.js |
| Behavior, all modules bundled and minified | 1,940 B gzip | benchmarks/results/compare.json |
| Modules, each alone | invokers 455, tabs 1,061, validation 1,277, scroll 492, toast 450 B gzip | behavior/*.js |

The two JavaScript figures are both right and measure different things: the README did not say so. The package has no `style`, `jsdelivr` or `unpkg` field, five keywords, and no export for one behavior module alone.

## b) Coverage

| Piece | 0.7.1 | What was found |
| --- | --- | --- |
| accordion | present | `details.rl-accordion` |
| alert | partial | `rl-notice`, tones default and alert only, cannot be closed |
| badge | present | `rl-badge`, `rl-chip`, `rl-pill` |
| breadcrumb | present | `rl-trail` |
| button group | absent | `rl-group` is for a field |
| card | present | `rl-card` |
| carousel | partial | `rl-scroll-row` with previous and next; no slides, no indicator, no event |
| close button | absent | |
| collapse | partial | `details` only; no button that opens a region elsewhere |
| dropdown | partial | `rl-popover`; no arrow keys |
| list group | present | `rl-list-group` |
| modal | partial | `rl-dialog` with one width and no head or foot |
| navbar | partial | `rl-header`; the links are written twice, once for the wide window and once in a dialog |
| offcanvas | present | `rl-dialog` with `data-rl-side` |
| pagination | present | `rl-pagination` |
| placeholder | present | `rl-placeholder`, `rl-skeleton` |
| popover | present | `rl-popover` |
| progress | present | native `progress` and `meter` |
| scrollspy | absent | `rl-toc` has the style of the current link and nothing sets it |
| spinner | present | `rl-spinner` |
| toast | present | `rl-toast` and `toast()`. The sentence "no toast" of the README was false |
| tooltip | absent | |
| stepper | absent | |
| empty state | present | `rl-empty` |
| command palette | absent | |
| grid: columns by size | partial | one switch, at 60rem (`data-rl-wide`) |
| grid: offsets, order | absent | |

## c) JavaScript

The module turns links into tabs, shows validation messages, adds `command` where it is missing, moves a scroll row and makes a toast. It fires no event of its own. Native parts already in use: `dialog`, the popover API, `details name`, anchor positioning, `command`. Missing and worth writing: arrow keys in a menu, Escape for a tooltip, the current section of a page, slides, a collapsible region, closing a notice, and one name for the events open, close and change.

## d) Site

Nine kinds of page and the twelve recipes, at 1440, 768 and 375 px, light and dark: 126 loads, none scrolls sideways. What the captures show:

| Page | Finding |
| --- | --- |
| Icons | The title, the search and the grid start at x = 0 at the three widths; every other page starts at 16 or 224 px |
| Home | A second block of columns above the footer in the drawer order; "A calmer default" shows a form of the classic look that is weaker than the page around it. No example of a whole page made from the CDN link |
| Changelog | A column of versions 220 px from the text, 15,258 px tall at 1440 with all releases open |
| All | `h2` is 24 px next to an `h1` of 68 px: sections do not separate |

## e) Recipes

Every recipe loaded `../../packages/ristrel/dist/ristrel-all.min.css`, a local file, and not the CDN. None has a `style` element or a `style` attribute. They repeat two compositions (split hero, then four cards, then a centered form); agency and conference use the same photographs; cooking and restaurant share their hero; courses and saas share theirs. In the restaurant a tab holds two dishes and leaves half of the row empty. The worst is conference: the photographs are neon signs named as rooms, the schedule is six lines and the text over the hero reads poorly.

## f) Repository

No CONTRIBUTING, no issue templates, no social picture. The README of npm lacks the sections Icons and Repository. "Where to use it" names forms and settings only. `docs/LIMITATIONS.md` describes 0.5. "Firefox 162.0.1 and WebKit 27.2" is the pin of `scripts/engines.js`; no artifact recorded that the matrix ran on them.

## g) Extension

24 snippets, none for header, footer, hero, card, plan, pagination, toast or shell. Completion and hover are generated from the CSS, so they follow the package. The icon and the captures are in place; the captures show 0.6.

## h) One landing, two libraries

The same content (header, hero, three plans, a form, a footer) in `diagnosis/landing`, not published.

| | Bootstrap 5 | Ristrel 0.7.1 |
| --- | ---: | ---: |
| CSS, gzip | 30,691 B | 16,421 B |
| JavaScript, gzip | 23,859 B | 0 B |
| Lines of HTML | 55 | 44 |
| Elements | 76 | 80 |
| Classes per element | 1.78 | 0.64 |
| `h2` at 1440 | 40 px | 24 px |
| Content column at 1440 | 1,320 px | 992 px |
| Page height at 1440 | 1,454 px | 1,671 px |
| Sideways overflow at 375 | 12 px | 0 px |

Where Ristrel loses, from the renders:

1. The titles of the sections are 24 px against 40 px: the page has one title and then small print.
2. The column leaves 224 px empty at each side at 1440.
3. There is no way to center the text of a block: at 375 the title goes left and the buttons stay in the middle.
4. `data-rl-align="center"` does not exist on a grid, so the text beside the form stays at the top. A row cannot push its ends apart, so the footer is two words together.
5. At 375 the header leaves its buttons in the middle of the line.
6. The menu needs the links twice.
7. The list of a plan has bullets, and the footer of one line is as tall as a section.

Ristrel wins in weight, in classes per element and in having no overflow. It lost in what the reader sees, which is what the comparison was for.

## Gaps, by impact

1. Type scale of sections, page width, centering, ends apart (points 1 to 5). Every page gets better with no change in its HTML or one attribute.
2. One navigation for the wide window and the menu.
3. Columns, spans, offsets and order by size.
4. Tooltip, carousel, scrollspy, stepper, button group, close button, collapse, modal parts, notice tones.
5. Events, arrow keys, modules that can be imported alone.
6. Recipes from the CDN, each with its own composition.
7. Icons page margin, home, changelog.
8. README, metadata, snippets.

Left out: command palette. No recipe needs it and it would be the largest module of the package.

## The same landing after the work

The same content written with what 0.8.0 has, measured in the same way.

| | Bootstrap 5 | Ristrel 0.7.1 | Ristrel 0.8.0 |
| --- | ---: | ---: | ---: |
| CSS, gzip | 30,691 B | 16,421 B | 19,455 B |
| JavaScript the page needs, gzip | 23,859 B | 0 B | 0 B |
| Lines of HTML | 55 | 44 | 43 |
| Elements | 76 | 80 | 69 |
| Classes per element | 1.78 | 0.64 | 0.67 |
| `h2` at 1440 | 40 px | 24 px | 40 px |
| Content column at 1440 | 1,320 px | 992 px | 1,120 px |
| Page height at 1440 | 1,454 px | 1,671 px | 1,656 px |
| Page height at 375 | 1,972 px | not measured | 2,158 px |
| Sideways overflow at 375 | 12 px | 0 px | 0 px |

The whole behavior, for a page that uses all of it, is 4,167 B against 23,859 B.

Where Ristrel still loses:

- The page is 202 px taller at 1440 and 186 px at 375: the bands have more space above and below. `data-rl-size="tight"` closes them.
- Its utilities by breakpoint are generated by a command, not in the file.
- It has no known production use.
