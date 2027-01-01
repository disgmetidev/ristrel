# Decisions

Each entry: problem, simplest option tried, verifiable advantage, cost, removal condition.

## D1. One npm package, `ristrel`, with subpath exports

Status: proposed; not yet explicitly approved.

- Problem: tokens, CSS, behavior, and the utility CLI have to be installed and versioned together.
- Simplest option: one package. It is sufficient, so no split.
- Advantage: one version, so CSS and behavior cannot drift; one publish command; no `@ristrel`
  organization; `npm install ristrel` matches Bootstrap's single install.
- Cost: a CSS-only user downloads the JavaScript and CLI files into `node_modules`. The browser does
  not load them, because no CSS entry point references JavaScript.
- Removal condition: split when a part needs a runtime or peer dependency, or when framework adapters
  are approved (each adapter would be its own package).

Planned layout: `packages/ristrel/{tokens,css,behavior,cli}`, with exports `ristrel/css`,
`ristrel/tokens.json`, `ristrel/behavior` and the `ristrel` bin. The VS Code extension lives in its own
folder and is not an npm package.

Rejected: `@ristrel/tokens`, `@ristrel/css`, `@ristrel/behavior`, `@ristrel/cli`. Four versions to keep
compatible and an organization to create, with no user who benefits today.

## D2. Scripted audit in `benchmarks/`

- Problem: every comparison with Bootstrap has to be reproducible.
- Simplest option: measure by hand and write the numbers down. Not reproducible.
- Advantage: `npm run audit` regenerates every figure in AUDIT.md.
- Cost: 8 development dependencies (see DEVDEPS.md) and about 300 lines of script. Nothing is published.
- Removal condition: the project stops publishing comparisons.

Rejected: parsing CSS with regular expressions (wrong counts on nested functions and selectors);
downloading Playwright browsers (the installed Edge is enough for the audit); auditing the Bootstrap
documentation site (the package is the object of the audit).

## D3. Generated specimens in `design/` (removed, see D33)

- Problem: three directions have to be compared on identical content and checked the same way.
- Simplest option: six hand-written HTML files. Content drifts between them.
- Advantage: one markup source; contrast, overflow, and axe checks with `npm run check`.
- Cost: four scripts, no new dependencies (uses those in `benchmarks/`). Nothing published.
- Removal condition: delete once a direction is chosen and the stage 2 specimen replaces it.

## D4. Prefix `rl`

Status: proposed.

- Problem: class, attribute, and property names must not collide with the host page.
- Simplest option: no prefix. Collides.
- Advantage: two letters; no known UI library uses it.
- Cost: 3 characters per name.
- Removal condition: a widely used library with `rl-` is found before 0.1.0.

## D5. System font stacks, no web fonts

Status: proposed.

- Problem: type has to be defined without runtime bytes.
- Simplest option: `system-ui`. Gives no identity and resolves to the same face as most sites.
- Advantage: 0 font bytes and no layout shift, against a self-hosted font. No advantage over Bootstrap, whose default is also a system stack.
- Cost: rendering differs per operating system.
- Removal condition: the chosen identity cannot survive the fallbacks.

## D6. No custom elements

Status: proposed. Reasons in ARCHITECTURE.md.

## D7. Direction and grammar

Status: approved 2026-12-20. Contour identity, Column structure, grammar A
(`class="rl-button" data-rl-tone="alert"`). D1, D4, D5 and D6 are in use.

## D8. Layout: `rl-page`, `rl-section`, `rl-stack`, `rl-row`, `rl-grid`

- Problem: the label-column structure and the three spacing patterns every example needs.
- Simplest option: utilities only. Cannot express a heading that moves to a column by container width.
- Advantage: no breakpoint classes; 483 bytes gzip against 5,920 for Bootstrap's grid file
  (the form's subgrid rules are in form.css and not in the 483).
- Cost: 5 classes.
- Removal condition: a class that no example or site page uses.
- `rl-grid` measured in `docs/examples/grid.html`: 132 bytes of CSS against 11,584 for Bootstrap's
  grid partials, 25 class names against 30, 31 more bytes of markup.

Use: `rl-section` for a heading and its content; `rl-form` for labelled fields; `rl-row` for items of
natural width; `rl-stack` for a vertical list; `rl-grid` for equal items that reflow by their own width.

## D9. Button

- Problem: actions, links that act as actions, tabs and popover items need one operable shape.
- Simplest option: unstyled `button`. No outline, so no affordance.
- Advantage: one component covers four uses; selected, pressed and current share one look.
- Cost: `rl-button`, `data-rl-emphasis`, `data-rl-tone`, `data-rl-size`.
- Removal condition: none while any component is operable.

## D10. Form controls and validation

- Problem: native messages disappear and are not styled; Bootstrap leaves `aria-invalid` and
  `aria-describedby` to the author.
- Simplest option: `:user-invalid` only. No persistent message, so not enough.
- Advantage: 3 invalid fields marked and focus on the first one, against 0 with Bootstrap's documented
  script (`benchmarks/results/compare.json`). Labels align by subgrid with no column classes.
- Cost: `rl-form`, `rl-field`, `rl-label`, `rl-help`, `rl-error`, `rl-input`, `rl-choice`,
  `data-rl-validate`, `data-rl-message`; 1 behavior file.
- Removal condition: HTML gains styleable, persistent validation messages.

## D11. Dialog

- Problem: a modal confirmation.
- Simplest option: native `dialog` with `command`. Sufficient where supported.
- Advantage: opens without JavaScript in current Edge; Bootstrap's does not.
- Cost: `rl-dialog` and a fallback file for browsers without invoker commands (Baseline since 2025-12).
- Removal condition: the fallback goes when invoker commands are widely available (mid 2028).

## D12. Popover (covers the dropdown)

- Problem: a short list of actions behind one button.
- Simplest option: native `popover` with `popovertarget`. Sufficient: no script.
- Advantage: works without JavaScript; Escape, outside click and focus return come from the browser.
- Cost: `rl-popover`. Without anchor positioning (before Chrome 129, Firefox 147, Safari 26) it opens centered.
- Removal condition: native popover needs no styling.

Not an ARIA `menu`: it is a disclosure of ordinary buttons and links, moved through with Tab. A menu
role promises arrow keys and type-ahead that a site action list does not need.

## D13. Tabs

- Problem: no native element.
- Simplest option: headings and in-page links. It is what renders without JavaScript.
- Advantage: content stays reachable without JavaScript; Bootstrap hides the inactive pane.
- Cost: `data-rl-tabs`, one behavior file, no CSS of its own.
- Removal condition: HTML gains a tab element.

## D14. Accordion

- Problem: collapsible sections.
- Simplest option: native `details`. Sufficient: no script.
- Advantage: works without JavaScript.
- Cost: `rl-accordion` (outline and spacing only).
- Removal condition: the default `details` rendering meets the outline rule.

## D15. Utilities and CLI

- Problem: one-off spacing and alignment without a custom rule.
- Simplest option: a static file. Kept for CDN use; the CLI emits only the classes found.
- Advantage: values come from the tokens; 1.4 kB minified for the whole set.
- Cost: families gap, margin-block-start, padding, text size, text align, muted, visually hidden;
  one CLI command.
- Removal condition: a family no example or site page uses. None is used by the examples except gap.
- Stage 3: cut from 34 classes to the 3 an example uses. A new one needs a use first.

## D16. No primitive color tier

- Problem: the brief asks for primitive, semantic and component tiers.
- Decision: primitives are the scales (space, text, size, radius, edge, duration). Each color role
  holds its two values directly.
- Reason: a primitive per color would be one alias with one consumer.
- Removal condition: two roles need the same color value.

## D17. Test and build scripts

- Problem: tokens, CSS and behavior have to be checked together.
- Simplest option: `node:test` plus small scripts. Used as is; no bundler or minifier dependency.
- Advantage: `npm test` and `npm run benchmark`.
- Cost: build, contrast, consistency, surface and serve scripts.
- Removal condition: per script, when nothing calls it.

## D18. `esbuild` and `playwright-old` as development dependencies

- Problem: a fair size comparison needs Bootstrap imported per module; the fallbacks need browsers
  that really lack the features.
- Simplest option: concatenating Bootstrap's files by hand, and deleting the property in the test. The
  first does not measure what an application ships; the second is not a real browser without it.
- Advantage: subset figures from one bundler for both libraries; two real older engines.
- Cost: two pinned packages and about 0.5 GB of browser builds for `npm run test:engines`.
- Removal condition: `esbuild` when no size is compared; `playwright-old` when those versions are no
  longer worth declaring.

## D19. Validation messages

- Problem: messages came from the browser, in its language, inside a page in another language.
- Simplest option: the `title` attribute. It also shows a tooltip and does not replace the message.
- Advantage: English by default, `data-rl-message` per field, `messages` option per validity state.
- Cost: one attribute and one option.
- Removal condition: the platform lets a page choose the language of native messages.

## D20. Three surfaces

- Problem: fields, buttons, tabs and accordion headers had the same outline.
- Simplest option: change the radius only. Already the case, and not enough to tell them apart.
- Advantage: action, field and container differ in shape (DESIGN.md).
- Cost: two edge tokens.
- Removal condition: none while the identity is Contour.

## D21. `rl-table`

- Problem: order lines are unreadable without cell spacing and row rules.
- Simplest option: unstyled `table`. Columns run together.
- Advantage: 117 bytes gzip; the scroll wrapper is a native region, not a class.
- Cost: 1 class.
- Removal condition: no example or site page has tabular data.

## D22. `rl-notice`

- Problem: a result or form-level error must stand apart from running text.
- Simplest option: a paragraph. It does not stand apart.
- Advantage: 28 bytes gzip, no script; Bootstrap's alert ships a dismiss plugin.
- Cost: 1 class, the existing `alert` tone.
- Removal condition: no page reports a result.

## D23. `rl-skip`

- Problem: WCAG 2.4.1 on pages with repeated navigation.
- Simplest option: a visible link. Takes space on every page.
- Advantage: 91 bytes gzip.
- Cost: 1 class.
- Removal condition: the platform offers a native bypass.

## D24. `rl-trail`

- Problem: without separators a breadcrumb does not read as a path.
- Simplest option: typed slashes in the markup. They are announced.
- Advantage: 38 bytes gzip; separators are silent.
- Cost: 1 class.
- Removal condition: no page has a breadcrumb.

## D25. Current page rule

- Problem: the current page looked like any other link.
- Simplest option: native markup alone. No visible state.
- Advantage: 31 bytes gzip, no name; serves pagination too.
- Cost: one selector that depends on `nav` and on the link having no class.
- Removal condition: browsers style `aria-current`.

## D26. Local engine builds

- Problem: engine results could not be reproduced on the same machine.
- Simplest option: document the two install commands. One of them installed the wrong version.
- Advantage: `npm run setup:engines` fetches the pinned builds into `.browsers/`.
- Cost: two scripts and about 1 GB ignored by git.
- Removal condition: one Playwright version is enough.

## D27. `rl-sidebar`

- Problem: content beside a side column needed a rule written by every application (117 bytes).
- Simplest option: `rl-grid`. It only makes equal columns.
- Advantage: 4 class names on the example against 8; same 506 bytes of markup as Bootstrap; no
  breakpoint, so it works inside any container. Its rules are 296 bytes minified against 11,584 of
  Bootstrap's grid-only build.
- Cost: 1 class, 3 rules, 3 hooks. The side column must be an `aside` or `nav`.
- Removal condition: no page has two unequal columns.

## D28. Three levels of custom property (replaces D16)

- Problem: theming meant overriding rules; the brief asks for primitive, semantic and component levels.
- Simplest option: declare every value on `:root`. A value set on a subtree then never reaches a component.
- Advantage: primitives and base roles are declared; everything else is a hook, `var(--rl-name, default)`,
  so it applies to any subtree and costs no declaration. `scripts/variables.js` fails on a property that
  is unused, undefined, undocumented or given two defaults.
- Cost: 241 names to keep stable; 936 bytes gzip (core CSS would be 3,330 without the hooks). Before this
  change there were 41. The count is not a quality measure.
- Discarded: a property per size and state combination (names grow as sizes times states), shadow tokens
  (there are no shadows), breakpoint properties (queries cannot read them), success and warning colors
  (no component uses them), motion for the drawer (it does not move), zero spacing and private tone
  properties (`--_line`, `--_text`).
- Removal condition: a hook that no theme sets may be removed in a major version.

## D29. Drawer as a dialog variant

- Problem: GAPS.md.
- Simplest option: document six application rules on `dialog`. Each project rewrites them, including the
  writing-direction sides.
- Advantage: no script; 377 bytes of rules against Bootstrap's 780 gzip CSS and 604 gzip JavaScript.
- Cost: 1 data attribute, 2 hooks.
- Removal condition: browsers give `dialog` a side placement.

## D30. `progress` and `meter` sizing

- Problem: the native bars were short and unrelated to their labels.
- Simplest option: leave them native.
- Advantage: width of a field, readable height, ink fill. No class.
- Cost: one `:where` rule, 3 hooks.
- Removal condition: the native default is readable.

## D31. Design pass from references

- Problem: weak heading hierarchy, no pressed state, no hover on solid buttons or fields, small page
  number targets, table off the text line, skip link showing text behind it.
- Simplest option: change token values only. Does not add the missing states.
- Advantage: DESIGN-REFERENCES.md gives the principle behind each change.
- Cost: part of the growth of core CSS.
- Removal condition: none; it is the current design.

## D32. Size budget raised from 4,096 to 5,120 bytes gzip

- Problem: hooks, states, the drawer and the sidebar take core CSS to 4,266 bytes.
- Simplest option: cut hooks until it fits. It removes about 170 gzip bytes per 45 names and leaves
  components that cannot be themed.
- Advantage: the limit still fails the build before the CSS doubles.
- Cost: core CSS is 58% larger than in stage 3 (2,694).
- Removal condition: lower it if hooks are removed.
- Accepted on 2026-12-20 for now; set to the measured value at packaging. Core CSS is 4,571 bytes.

## D33. Stage 1 directions

Three specimens were built and compared. `design/` was removed after this record.

| Direction | Character | Verdict |
|---|---|---|
| Contour | System sans with condensed DIN headings, black and white with a teal accent; 2px outline actions, 6px radius against square fields | Chosen for identity: the shape alone says what is pressed, typed in or only read |
| Column | Charter serif, blue-grey ground, violet accent, square 1px edges; headings and labels in one column | Its identity was discarded: square 1px edges made actions and fields look alike. Its column structure was kept |
| Joinery | Humanist sans, green-grey palette, joined edges between controls | Discarded: joined controls tie spacing to adjacency, which breaks when a row wraps |

## D34. Menu rows

- Problem: outlined buttons inside an outlined box read heavier than a list of actions.
- Simplest option: smaller gaps between buttons. The double outline stays.
- Advantage: no new class or markup; the container decides. Rows are 32px, state visible without outline.
- Cost: one contextual selector on `.rl-popover li > .rl-button`; 7 hooks.
- Removal condition: the popover stops being used for actions.

## D35. Density, chevrons and the open section

- Problem: fields of 44px against Bootstrap's 38, a disclosure marker that was easy to miss, and a menu
  trigger that looked like any button.
- Simplest option: smaller text. Rejected: body text stays 16px.
- Advantage: order screen about 180px shorter at 1280px; no new public class.
- Cost: `--rl-control-medium` changes from 40 to 36px; the `space-12` step and its utilities are removed
  (nothing used the step once page gaps became 32px); the native `summary` marker is replaced.
- Removal condition: none; it is the current design.

## D36. The site

- Problem: the documentation is Markdown in the repository; a person choosing the library needs to see it run.
- Simplest option: the repository view on GitHub. It renders no demo.
- Advantage: every demo, code block and capture comes from the files the tests run.
- Cost: a generator, a Markdown subset, one stylesheet and two modules to maintain; 150 captures in the repository.
- Removal condition: the examples can be run from the documentation without a build.

Pages, each with the reason it exists:

| Page | Reason | Removed when |
|---|---|---|
| Home | One running screen and the measured comparison | never |
| Getting started | Install, first page, theming | never |
| Docs | One list of the reference pages | the side navigation is enough for readers |
| Component pages and overview | Reference per component | the component is removed |
| Layouts, utilities | Public classes that are not components | the classes are removed |
| Examples (4) | A long form, a filtered table, a checkout and a reading page: four different mixes of components | one adds no component mix |
| Design system, custom properties | Theming reference | never |
| Accessibility | What was and was not checked | never |
| Limitations, changelog, about | Facts a reader needs before adopting | never |
| 404 | GitHub Pages serves it for unknown addresses | never |

Rejected: a playground (the demos and custom properties cover it), a Markdown dependency (the subset in use
is small), Lighthouse as a devDependency (page weight and axe are tested; no performance score is claimed).

## D37. Accent means link, focus, primary and current

- Problem: black outlines on every action competed, and color said nothing about the main action or position.
- Simplest option: keep the ink identity. Rejected by the art director after the before and after captures.
- Advantage: one primary action stands out; current tab and open section are found at a glance.
- Cost: accent now has four meanings; a theme that changes `--rl-accent` changes links and buttons together;
  `--rl-action-border` no longer changes the fill of solid buttons (`--rl-button-bg-selected` does).
  Three new component properties. CSS budget set to the measured 4,653 bytes.
- Removal condition: users confuse primary buttons with links.

## D38. Packaging

- Problem: the library has to install from npm in ESM, CommonJS, TypeScript and plain HTML.
- Simplest option: ESM only. Node 18 cannot `require()` it.
- Added: `dist/behavior.cjs` made by the build from the same sources, two declaration files for the behavior,
  an empty one for the stylesheets (TypeScript 7 rejects the import without it), `prepack`.
- Advantage: `npm run test:package` installs the tarball and runs each use.
- Cost: a small source transform in the build; declarations are maintained by hand.
- Removal condition: drop the CommonJS file when Node 18 support is dropped.
- Name: `@disgmetidev/ristrel`, because a scope cannot be taken by someone else. The command stays `ristrel`;
  documentation calls it with the full name so that `npx` never fetches an unrelated package.

Rejected: a build tool or `tsc` to emit CommonJS and types (a dependency for one file); framework adapters
(not approved); a `.` export (no single entry is right for both CSS and JavaScript).


## D39. Tonal surfaces, navigation list, quiet action, code block (0.2.0)

- Problem: a documentation screen with a sidebar, a contents list and many code blocks was mostly underlines
  and boxes. The art director chose the direction "Plano": tonal surfaces, navigation that does not depend on
  an underline, one strong moment.
- Simplest option: site-only CSS. Rejected for the four parts below, because each is used by application
  screens too (a sidebar menu, a tertiary action, a snippet with its language).
- Added: semantic colors `raised` and `line`; `font-code`; `rl-nav`; `data-rl-emphasis="quiet"`; `rl-code`,
  `rl-code-head`, `rl-kbd`. 15 properties, all in VARIABLES.md.
- Principle changed: a link is no longer always underlined and a button no longer always has an outline. Inside
  `rl-nav` the list says they are links and the current one has a 3px bar as well as a fill; the quiet action
  has no outline until pointed at. The default for plain links and buttons is unchanged. See DESIGN.md.
- Cost: core CSS 4,653 to 4,953 bytes gzip; 15 properties; the package is 0.2.0 because 0.1.0 is published.
- Removal condition: no application screen uses `rl-nav` or the quiet action after two releases.

## D40. CSS budget for 0.2.0

The minified and gzipped library CSS went from 4,653 B to 4,953 B. Marginal gzip cost of each addition, measured
by building without it: `rl-nav` 102 B, `rl-code` and `rl-kbd` 141 B, the quiet action 23 B, the new tokens
(raised surface, line, code font) 43 B. The sum is 309 B, which matches the 300 B difference within gzip noise.
The ceiling in `tests/unit.test.js` is 4,990 B: the real value plus 37 B of margin. It is raised only by a
decision recorded here.

## D41. Site fonts and logo

Four faces are shipped: Sans 400 and 600, Condensed 600 and Mono 400 (81,304 B, was 96,892 B). Mono 600 was
dropped because no text of the site uses it; Condensed 600 is kept because it is the heading face of the identity.
Three are preloaded (Sans 400 and 600, Condensed 600); Mono 400 is below the first line of code and loads on need.
Fallback faces made of Arial with `size-adjust` match the widths of the real ones, which brought the layout shift
with fonts held back 600 ms from 0.040 to 0.002 or less (`node web/src/fonts.js`).
The header logo is one cached file drawn through `<use>`: it removes 1,461 B gzip from every page for a 1,422 B
file fetched once. The ink is `currentColor` and the bar reads `--logo-bar`, which is `--rl-accent`; in dark that
is `#4FD6DE` for both, so the logo and the accent are one value.

## D42. Documentation pages follow the inventory

A page exists only when the library has the feature today. Inventory taken from `packages/ristrel/css`, the
generator and the registry: form controls `rl-input` (input, textarea, select) and `rl-choice` (checkbox, radio),
with label, help and error; helpers `rl-visually-hidden`, the `hidden` rule, the focus ring, `rl-stack`, `rl-row`,
`rl-skip`, `rl-muted`; layers `rl.reset`, `rl.tokens`, `rl.layout`, `rl.components`, `rl.utilities`; one `z-index`
(`--rl-layer-skip`); logical properties only; container queries at 36rem (form) and 44rem (section) and no
width media query; base styles for `h1` to `h3`, `p`, `a`, `nav` and the focus ring.

Not documented because they do not exist: images and figures, range, input group, floating label, display and flex
utilities, truncation, vertical rule. They are listed in `docs/LIMITATIONS.md`.

Tables and numbers on the new reference pages (queries, containers, layers, weights, utilities, properties) are written
from the built stylesheet, the tokens and the generator, not typed. The prose is in `docs/site/`.

Finding: `rl-form` and `rl-section` place their columns by the width of the container around them, since a rule
inside `@container` measures the nearest ancestor container of the element it styles. Outside `rl-page`, or another
container, they keep one column. It is documented and tested (`web/tests/next.test.js`), and not changed in the
library.

Right-to-left: the stylesheet has no physical left or right property (test). `web/src/rtl-checks.js` lists what is
tested with `dir="rtl"`; the Writing direction page prints that list and `web/tests/rtl.test.js` runs it.

## D43. Components, helpers and utilities added in 0.3.0

Added because the documentation had no page for them and the library had no way to do them: `rl-range`, `rl-group` with
`rl-addon`, `rl-float`, base styles for `img`, `video`, `figure` and `figcaption`, `data-rl-columns` on `rl-grid`, and the
helpers `rl-clearfix`, `rl-truncate`, `rl-vr`, `rl-icon-link`, `rl-stretch` with `rl-stretched`, and `rl-ratio`. The utility generator went from
31 to 143 classes in 18 groups, all derived from the tokens. Not added: Sass, because the library is CSS and custom properties; shadows
beyond one flat offset line, because the identity is flat.
- Cost: core CSS 4,953 to 5,889 bytes gzip. Marginal cost measured by building without each file: range 198, group 128,
  float 165, helpers 259; the rest is the columns rule and the media base styles. The ceiling in `tests/unit.test.js` is 5,930 B.
- A raised floating label is 14px, like help text, and is exempt from the 16px body text test.
- `overflow-wrap: break-word` on `body`: a long word in a heading no longer overflows the page at 200% text size.
- The code head wraps, so the Copy button no longer leaves the box at 200% text size.
- Removal condition: no application screen uses a helper after two releases.

## D44. Visual Studio Code extension

Problem: a project that uses Ristrel gets no help in the editor. The names are many (36 component and layout classes, 143 utilities, 10 data
attributes, 287 custom properties), a typo in one gives no error, and the documentation is a browser tab away.
- Simplest option tried first: a `.code-snippets` file with the names. It completes nothing inside a class attribute, documents nothing
  and checks nothing, so it does not cover the problem.
- Built: completion, hover, snippets and diagnostics in `vscode/`, plain CommonJS with no build step and no dependency. The source is
  about 25 KB; the packaged `.vsix` is 30 KB, of which the generated names are 80 KB uncompressed.
- The names are generated from the package sources by `vscode/scripts/generate-data.mjs` (surface, custom property registry,
  utility generator, documentation sentences). A test fails when `vscode/data/ristrel.json` is stale, and another when a public name
  is missing from it, so the extension cannot describe a name that does not exist or miss one that does.
- Version sync: the data carries the Ristrel version it was generated from. At run time the installed package is read as text
  (`package.json` and `dist/ristrel.css`); nothing from it is run, so the extension works in an untrusted workspace. A different
  installed version lowers diagnostics to information and says so.
- Pure functions (`markup.js`, `diagnose.js`, `suggest.js`, `installed.js`) hold the logic; the VS Code modules only call them. This is
  what lets 66 unit tests run in Node, plus 9 checks in a real extension host (`vscode/tests/host/run.js`, VS Code 1.151.1).
- `@vscode/vsce` is run through `npx` at a fixed version and is not installed in the repository, so no dependency was added.
- Found while building: `data-rl-message` is a public name that `scripts/surface.js` missed, because the script reads it as
  `dataset.rlMessage`. `surface.js` now reads those, and SURFACE.md lists 10 data attributes instead of 9.
- Cost: 14 source files and 7 test files to maintain; data regeneration at each release of the package (`npm run vscode:data`).
- Removal condition: no release of the extension is installed by anyone one year after it is published, or the Marketplace policy
  stops allowing the publisher.

## D45. Images of the extension, and a page that promotes it

- Context: the extension had no pictures, and the site, the npm page and the repository did not mention it.
- Decision: the images are real captures of Visual Studio Code 1.151.1 running the extension on a throwaway profile
  (`vscode/scripts/capture-demo.mjs`, driven by an extension-host script and a window capture script), seven PNG stills (`capture-demo.mjs`) and a 50 second film (`film-demo.mjs`: the window is recorded with `ffmpeg` while the
  editor is typed into at the pace of a person; title card, captions and closing card are added; the film becomes a 15 fps GIF). They are kept in `vscode/images/`, not shipped in the `.vsix` (`.vscodeignore`), and the
  Marketplace and npm READMEs point to them by absolute address in the repository. The site copies them to `assets/editor/`.
- The site page `docs/editor.html` and a band on the home page promote the extension, as the owner asked. Each reason on the page
  is something the tests or the captures show; limits are listed on the same page. This departs from the earlier rule of no
  marketing wording on the site; claims stay verifiable.
- Snippet prefix changed from `rl-` to `rl:` because a snippet named like a class appeared next to that class in a class value, and
  Emmet took the first place. Snippets come from the completion provider only, so no language can be unknown to the manifest.
- Cost: the GIF and stills go stale when the interface of the extension changes; run the capture again then. The capture needs
  Windows, `code` and `ffmpeg` on the path and takes the foreground while it runs.
- Removal condition: the images no longer match the extension for one release.

## D46. Own icon set as a separate package

- Context: the site and the library had no icons, and a hand-drawn identity was wanted for them.
- Decision: a new workspace package `@disgmetidev/ristrel-icons` (`packages/ristrel-icons`, version 0.1.0). 230 icons drawn from scratch
  with one rule, checked by `scripts/validate.mjs`: horizontal, vertical and 45 degree segments only, whole-number coordinates, centerlines
  inside 3 and 21 on the 24 grid, stroke 2 with butt caps and miter joins. Round shapes are octagons. `star` is the single exception and is
  listed in the validator. The core library was not changed: the icons have their own stylesheet (`rl-icon`, `data-rl-size` 16/20/24/32,
  `--rl-icon-size`, `--rl-icon-stroke`) and the core CSS weight is the same.
- Outputs, all generated by `scripts/build.mjs` from `src/icons/*.svg` and `src/catalog.json`: individual SVG, one sprite, an ES module
  with one export per icon (`<camelName>Icon`, so reserved words such as `import` are valid) and a small `svg()` function, and `icons.json`,
  which is the one source of the Icons page, the search index and the future extension.
- The site draws icons from one cached file, `assets/icons.svg`, not from a copy inside every page: the sprite is 5.5 kB gzip and is
  fetched once for the whole site; inlining it would add that to each HTML page and make it uncacheable. The Icons page works without
  JavaScript (full list as links); JavaScript adds filters, size and stroke, and a dialog that copies and downloads.
- Not decided here, left to the owner: whether the editor support for icons joins the existing extension or is a second one.
- Cost: 230 drawings to maintain by hand; every new icon must pass the validator and have a catalog entry.
- Removal condition: the set is not used by the site or by any project after one year.

## D47. Icon support joins the existing extension

- Context: D46 left open whether editor support for icons is part of the existing extension or a second one.
- Decision: it is part of `disgmetidev.ristrel` (0.3.0). The icon data is generated from `packages/ristrel-icons/dist/icons.json` into
  `vscode/data/icons.json` by `npm run vscode:data`, and a test fails when the file is stale. One install gives class, attribute, property
  and icon support, and the extension keeps no dependency on the icon package being installed in the project.
- Added: icon completion after the `#` of a sprite reference and in an import of the icon package, hover with a drawing, `Ristrel: Insert icon`,
  `Ristrel: Show icon gallery` (a webview with a strict content security policy and no network), two snippets and two settings.
- 0.3.1 fixed the gallery in high contrast themes (buttons had no border) and was run in Visual Studio Code 1.90.0, the version in
  `engines.vscode`, in addition to 1.151.1. Both passed the 12 host checks.
- Cost: the .vsix is 50,514 B, 18,553 B more than 0.2.1 (31,961 B), and every release of the icon set needs a release of the extension.
- Removal condition: a project needs icon support without the class support, or the extension's size becomes a complaint.

## D48. Optional primitives in the same package, behind a size gate

- Context: the diagnosis of three marketing pages (`diagnosis/phase0/REPORT.md`) found that the core has no display size, no band that spans the window with its content in the page column, no centered block and no portrait ratios. Pages need them; most projects do not.
- Decision: the pieces live in `css/primitives.css` and ship as `@disgmetidev/ristrel/primitives.css` (`dist/ristrel-primitives.min.css`) inside the same package. The core file does not contain them. Every property they add is in `tokens/properties.json` and `docs/VARIABLES.md`, and their names are in the surface list and the editor data. Icons stay a separate package. Templates will live in the repository, not on npm.
- Size gate: `tests/core-size.json` records the gzip size of `ristrel.min.css` and a unit test fails when it grows; the test also checks that the core holds none of the primitives. 0.4.0 raised it from 5,889 to 5,893 bytes, by two fixes (links in a vertical `nav` list reach 32 px; a button in `rl-group` follows `--rl-radius-field`). Raising it again needs a changelog line.
- Radius: Plano keeps its radii (field square, button 6 px). `data-rl-shape="large|pill"` changes buttons and fields of a subtree with the existing variables; other themes will do the same.
- Fonts: system stacks stay the default. Self-hosted fonts, if any, will be an option outside the main package.
- Versions: core 0.4.0, extension 0.4.0 (its data is generated from the same sources), icons unchanged until the filled star of Phase 2.
- Removal condition: the primitives file is merged into the core only if the size gate is raised on purpose and the changelog says why; it is dropped if no template or project uses it.

## D49. Badge, pill and rating as a second optional file; the first filled icon

- Context: the marketing pages of the diagnosis need a status label, a rounded filter or tag and a star rating. The core must not grow (D48).
- Decision: they live in `css/labels.css`, shipped as `@disgmetidev/ristrel/labels.css`, separate from `primitives.css` so a project takes only what it uses. Both files are built by the same loop in `scripts/build.js` from `optionalSources`. The badge is square by default (Plano keeps its radii); the pill is round by its own property.
- Rating: five stars drawn as CSS masks, an outline layer and a filled layer cut at `data-rl-value` (0 to 5, half steps). Empty and full differ by shape, not only by tone, so the value survives forced colors and low vision. It is display only; the author gives it `role="img"` and a label. A test fails if the star path in `labels.css` differs from `star-filled.svg`.
- Icons 0.2.0: `star-filled`, the first icon with a fill (`fill="currentColor"` on the path, never on the `svg`, because `rl-icon` sets `fill: none`). The validator allows a fill only for names in its `FILLED` map, `icons.json` marks `"filled": true`, and `svg(path, { filled: true })` writes it. 231 icons.
- Cost: labels file 3,648 B minified, 1,094 B gzip (the data-URI stars and eleven value rules are most of it); a duplicated star path in CSS kept equal by a test; every future filled icon needs an entry in `FILLED`.
- Removal condition: if a project needs interactive ratings or fractional stars, the rating moves to a form component and this one is dropped.

## D50. Surface primitives as a third optional file

- Context: step 3 of the roadmap in `diagnosis/phase0/REPORT.md`: surface, elevation, pill radius and glass, about 0.5 KB.
- Decision: `css/surfaces.css` (`@disgmetidev/ristrel/surfaces.css`, 1,465 B, 503 B gzip). The pill radius already exists as `--rl-radius-pill` and `data-rl-shape` (D48), so it is not repeated; a panel takes `large` for both attribute values. Elevation is an attribute for any element, with three shadows in the token layer, each with a light and a dark value.
- Glass: raised at 80% plus `backdrop-filter`, with a prefixed copy fixed at 12px because the WebKit 18.2 build drops a `var()` inside the prefixed property (its unprefixed form is not supported there). The 80% is the limit at which the ink color reaches 4.5:1 over black or white behind it in both modes; a test does that arithmetic. Solid fallbacks: `@supports not (backdrop-filter)`, `prefers-reduced-transparency` and forced colors.
- Found while testing: Edge on the author's Windows machine reports `prefers-reduced-transparency: reduce` (the system transparency setting is off), so the first run showed the fallback. Tests now set the preference they need through the devtools protocol in Chromium.
- Cost: a third file to know about; every file adds a line to the extension data. Roadmap step 2 (overlay, media fill, scroll row) is not done.
- Removal condition: if no template uses glass, it is removed and the file keeps panel and elevation.

## D51. Overlay, media fill and scroll row as a fourth optional file

- Context: step 2 of the roadmap in `diagnosis/phase0/REPORT.md`: layering and media primitives, about 0.6 KB. Glass (D50) also needs a picture behind it to be shown.
- Decision: `css/overlay.css` (`@disgmetidev/ristrel/overlay.css`, 1,509 B, 627 B gzip; a unit test fails above 700 B gzip). It is named `overlay` and not `media` because the component page `media` already documents the base styles of images. `rl-media` is a grid whose children share one cell (picture, scrim as `::after`, `rl-overlay` layer), so no absolute positioning is used and the box grows with its text.
- Scrim: dark, light or a bottom gradient, 0.65 strength. The box takes the matching `color-scheme`, so `light-dark()` tokens follow the scrim. The ink color reaches 4.5:1 against the worst picture (pure white behind dark, pure black behind light); the test does that arithmetic from the computed colors. Accent and buttons inside the layer are not covered and the page says so. Forced colors remove the scrim and give the layer Canvas and CanvasText.
- Glass over a picture is now measured: a test takes a screenshot of a black and white picture behind a glass panel and requires the edge behind the panel to be less than half as sharp as outside it.
- Scroll row: a grid with flow by column, fixed item width, `scroll-snap-type: x proximity`. It needs `tabindex="0"` and a name from the author.
- Amendment (after the first review): the layer text now starts at the page column (the band formula for its side padding), the accent inside the layer is mixed 70% toward the scrim and can be replaced with `--rl-on-media-accent`, and a scroll row takes `data-rl-hint="fade"`. The file grew from 627 to 973 B gzip; the declared limit is now 1,000 B. Dark-only themes need a fixed label color on the solid button inside a light scrim, so the layer sets `--rl-button-fg-selected` to black or white.
- Cost: a fourth file to know about; the example uses SVG pictures drawn for the page, not photographs.
- Removal condition: if no template uses the scroll row or the scrim, they are dropped and the file keeps the media fill.

## D52. Themes as a fifth optional file, generated from JSON

- Context: step 4 of the roadmap in `diagnosis/phase0/REPORT.md`: a theme layer with roles and a set of themes, about 0.3 KB each. The personalities are the ones the author listed, reworked after review: "SaaS clean" and "contained AI" merged into `clean-saas`, "lively startup" folded into `playful`, and `warm-craft` and `playful` added. Names and `data-rl-look` values are in English.
- Decision: `tokens/themes.json` is the source; `scripts/build.js` renders `css/themes.css` and ships it as `@disgmetidev/ristrel/themes.css`. The selector is `data-rl-look`, separate from `data-rl-theme` (light or dark), so a look and a scheme combine. A look sets the eight existing color roles, optional fonts and radii; it adds no custom property and no component rule. It lives in the token layer, so any component property and `data-rl-shape` still win.
- Roles: no new roles (success, warning, a second accent) yet. The core palette has none, and adding them changes the core; left for a later step if a template needs them.
- Checks: `scripts/themes.js` verifies the same pairs as `scripts/contrast.js` for each theme in both modes; a unit test fails on a theme that falls under 4.5:1 or lacks a role; browser tests read the computed colors of each theme, on hover and pressed too, and the 3:1 edges.
- Dark-only themes (`dark-dev`, `dark-security`) set `color-scheme: dark` and repeat their palette in both slots of `light-dark()`.
- Size: 4,293 B minified, 1,200 B gzip for all eight (about 150 B each, because gzip shares the structure); declared limit 400 B per theme and 3 KB for the file.
- Fonts: system stacks only. The same look differs between operating systems; only Windows has been seen.
- Distinction rule, measured by `scripts/themes.js` and a unit test: two themes fail together when their accents are under 30 degrees of hue apart (light or dark) and their buttons have the same radius class (square, slight, small, medium, large, pill). The alert must be at least 40 degrees of hue from the accent, light and dark. The soft ink is at least 4.5:1 on ground, plane and raised. A failing pair is fixed by changing a theme, never by relaxing the rule.
- The themes page lists the themes of the build, with their numbers, from `tokens/themes.json`; no page writes a count by hand.
- Cost: a fifth file; two themes without a light version; the themes differ by accent, radius and type, not by structure.
- Removal condition: a theme that no template uses is deleted from the JSON; the file goes if none is used.

## D53. Blocks as recipes: markup that is tested, with no new CSS

- Context: step 5 of the roadmap in `diagnosis/phase0/REPORT.md`: header, hero, card, product card, stats, pricing, footer and search widget built only from steps 1 to 4. CSS only if three templates need it.
- Decision: eleven recipes (header, hero, search, stats, product, split, card, pricing, testimonials, drawer header, footer) live in `docs/examples/blocks.html`, between `recipe` comments, on one page of a fictional timber yard. `docs/site/blocks.md` repeats each one under its own heading. No CSS was added: the file for each step already covers what the recipes need.
- Guards: a unit test fails if a recipe uses a class or data attribute the stylesheets do not have, and if the page and the example differ after whitespace is collapsed. Browser tests check the landmarks, the scrim on every picture with text, the button alignment, three statistics in one row, the rating labels, the stretched link, the plans, the footer navigation names and the drawer (opens, Escape, focus returns). The example also goes through the axe, overflow and light/dark checks of every example.
- Amendment: cards in a grid do take equal heights (a grid stretches its items). `data-rl-anchor="end"` anchors the action at the bottom, `data-rl-fill="plane"` gives tonal bands, `data-rl-theme="dark"` a dark band, `rl-quote` unindents quotes, `data-rl-hint="fade"` shows that a row continues. Pictures are SVG made by code (grain by feTurbulence, light by gradients); they do not replace photographs.
- Gaps left open, because none has three users yet: the action cannot be pushed to the end of a header row; no vertical centering in a grid; no menu switches between a row and a drawer by width. They are listed on the page.
- Cost: the page and the example must be regenerated together (the page was written from the example by a script in the scratch folder, not kept in the repository; the test only detects drift).
- Removal condition: a recipe that no template uses is deleted from both.

## D54. Avatar, rule, orphan span, hint fallback, caps per optional file

- Context: review of the Hill Mill example after D53. A round crop was listed as a gap, a card could stand alone in a two-column row, the rule between rows did not draw, and the edge hint needed a defined behavior where scroll timelines do not exist.
- Decision: `rl-avatar` (primitives.css) is a round box with a size from the control tokens (`small` 2rem, default 3rem, `large` 4.5rem) and `--rl-avatar-size` for any other. It holds initials in a `span` or an `img`. `rl-rule` gives the `hr` a line, because the reset removes its border. `data-rl-orphan="span"` on `rl-grid` spans an odd last item over both columns while the window is under 31rem; it assumes the two columns that `--rl-grid-column-min: 9rem` makes in a grid that fills the page column. A first version used a container query on the grid; WebKit 18.2 collapsed the tracks of an auto-fit grid that is a size container (four tests failed there), so it was replaced by a media query. The edge hint keeps a static fade where `animation-timeline` is missing, and pads the end of the row by the fade width so the last item is not under it.
- Weight: primitives went from 857 to 1,139 B gzip over this step (rule and quote about 47 B, avatar and orphan span about 235 B); overlay from 973 to 989 B. The core did not change (5,893 B).
- Caps: every optional file has its own cap in `tests/unit.test.js` (primitives 1,200, labels 1,150, surfaces 600, overlay 1,000, themes 1,300 B gzip). Primitives has the highest headroom used because it now holds eight unrelated pieces; each is used by the blocks page. Raising a cap needs a reason here.
- Assets: `ASSETS.md` lists each generated picture with its seed and license and has a table, and a folder (`docs/photos/`), for photographs with rights. A unit test fails if an example picture is not listed.
- Pictures are generated by `scripts/blocks/page.mjs` and the page by `scripts/blocks/doc.mjs`; they are kept in the repository, which removes the cost noted in D53.
- Cost: a media query tied to a number (31rem) that follows from `--rl-grid-column-min` and the page padding, and that reads the window, not the grid; a project with another minimum or a narrower grid writes its own rule.

## D55. Site shell: five groups, library titles, light code blocks, one tab stop in the icon grid

- Decision: the side navigation has five groups (Getting started, Customize, Layout, Components, Reference). Pages keep the finer group they are written in; it only orders them inside a group. The page title is `rl-display`, the display scale of the library (`clamp(2.5rem, 1.25rem + 5vw, 5rem)`), so the site uses what it ships. The primitives file is loaded by the site for that reason.
- Code blocks stay light in light mode. The mockup draws them dark in both modes. Measured in this build: the light palette reaches at least 6.59:1 on the block surface and 5.35:1 on the strip above it; the dark palette used in dark mode reaches at least 6.75:1 and 7.88:1. A dark palette for blocks on a light page is kept in `web/src/code-dark-palette.json`, not used by the site, and every color of it is measured against its background by `web/tests/next.test.js` (lowest value 7.58:1, the comment color; text 15.15:1). Using it later is one custom property block.
- Why light: one palette per mode keeps the tokens of the code (tag, attribute, string, keyword, comment, number, function, variable) tied to the page colors, so a person who changes the theme variables of the site changes the code too. The cost is less visual weight than the mockup.
- Blocks on the Installation page wrap (`data-wrap`): every line shows whole, with its indent. A block that is not marked still scrolls, is a tab stop, has a name and a hint (web/tests/next.test.js, "whatever scrolls sideways").
- Icons: the selected icon is shown in a panel (a sticky column when wide, a sheet when narrow) instead of a dialog, so the choice stays beside the grid. Category is a native select when narrow and buttons when wide. The grid is one tab stop and the arrows move inside it (roving tabindex); without JavaScript every icon is a link and a tab stop. Size is a property of the preview and of what is copied; stroke applies to the whole grid as well. The color control of the interaction list is not built.

## D60. Width of a child of a stack: an attribute on the child, not a new default

- Context: the children of `rl-stack` fill its width, so a button or a field stretches from edge to edge (H5 of the NOVA WEAR study). The product buttons were 311 px wide in a 311 px card and the newsletter button 608 px.
- Options measured on the existing pages (documentation examples and all 93 pages of the site, at 1280):
  1. `justify-self: start` by default for buttons that are direct children of a stack. It changes one visible button in the existing pages: the Close button of the menu panel of the Hill Mill recipe (`docs/examples/blocks.html`), from 303 px to 75 px (captures `hill-mill-before.png` and `hill-mill-option-b-default-start.png` in `diagnosis/ai-store/captures/`, from `diagnosis/ai-store/width-control.mjs`). It also changes every user page that has a full-width button in a stack, with no way back short of CSS.
  2. An attribute on the child, `data-rl-justify` with `start`, `center` or `end`, setting `justify-self` and `align-self` for a child of `rl-stack`, `rl-page` or `rl-band`. It changes no page, because without it the child behaves as before.
- Decision: option 2. It is in `ristrel-primitives.min.css` (1,141 to 1,198 B gzip), so the core does not grow. A full-width submit in a form stays the default. The Hill Mill capture with the attribute is `hill-mill-option-a-attribute.png`.
- Discovery is the cost of an opt-in: the guide for AI (`llms.txt`), the table of equivalences and `ristrel check` name it, and the patterns of the next part use it.
- Not covered: the stack as a whole has no attribute that applies it to all its children, on purpose: a field would stop filling the line.

## D59. A page, a band and a form keep their width inside a grid, a stack or a row

- Context: `rl-page`, `rl-band` and `rl-form` are size containers (`container-type: inline-size`). Size containment makes the natural width of the box zero. A box that is stretched by its parent does not show it, but a box that is not stretched does: a grid item with `margin-inline: auto` (`rl-page` has it), and any flex item. An `rl-page` inside an `rl-band` measured 37 px in a band of 987 px, and the text ran one letter per line (14,388 px tall page at 1280).
- Cause measured, not assumed: the fixtures of `tests/nesting.test.js` were run before the change. Six of the twelve nestings failed (page in band, page in page, page in stack, page in a grid cell, page in a row, band in a row) and two more once forms were added (form in a row, form in a grid cell).
- Decision: `inline-size: 100%` on the three. `max-inline-size` still limits the page and the automatic margins still center it; in a block parent it is the same as `auto`. The alternative, `justify-self: stretch`, does not work: automatic margins win over it in a grid.
- Cost: the core goes from 5,893 to 5,897 B gzip (+4 B, under the 20 B that needs a justification), `ristrel-primitives.min.css` from 1,135 to 1,141 B. The unit test of the core size is raised to the new figure with the 0.4.2 note.
- Matrix: fourteen nestings with a paragraph, a link button and a field; the criterion is no paragraph under 12ch, at least 8 characters a line, a field at 12ch or more and no sideways scroll, at 1280 and 390, in the four engines. No nesting of the list is left as unsupported.
- Not covered: a band inside a row takes the full line and wraps instead of sharing it with its siblings; if two bands must sit side by side, put them in a grid.

## D58. One table of files, and one all-in-one stylesheet

- Context: a page built by an AI linked `dist/primitives.css`, `labels.css`, `surfaces.css`, `overlay.css` and `themes.css`. They are `dist/ristrel-<name>.min.css` in the package. The browser answered 404 five times and said nothing, and the page lost its display type, its labels, its surfaces, its overlay and its looks. The guides showed only the address of the core.
- Decision: `scripts/files.js` builds one table from `package.json` (the exports) and `dist/`: file, import path, the exact jsDelivr address with the version, gzip bytes of the build, and what the file holds. Only the one-line description of each file is written by hand, and a test fails if an exported file has none. The table is written into both READMEs and the getting-started guide between markers by `scripts/build.js`, shown on the Installation page (section "Files and addresses"), and each component page that lives in an optional file starts with the exact `link` to load.
- Test: every jsDelivr or unpkg address in the READMEs, the docs, the VS Code snippets and the site sources must be a file that `npm pack --dry-run` lists, at the current version. It was run against the stored attempt that linked the five wrong names and reports all five.
- All-in-one: `dist/ristrel-all.min.css` (export `@disgmetidev/ristrel/all.css`) is the core file followed by the five optional files, each without its own copy of the layer order. Measured from the build: 9,678 B gzip against 11,393 B for the six files loaded separately (1,715 B less and one request instead of six); the layer order is declared once; the core file is the same bytes as before, so its cap (5,893 B gzip) is untouched. A test holds all three facts. It does not contain the utilities, which are written per project.
- Not covered: the weight of the all-in-one file is the sum of everything, so a page that needs the core and one optional file should link those two. The table says so by listing the sizes.

## D57. Themes 0.4.1: tokens that make the looks differ, a minimum hue distance, a placeholder

- Context: in 0.4.0 the eight panels looked alike. The notice, the bottom line of a field, the shadows and the headings were the same in every theme; `clean-saas` was 27 degrees of hue from `sober-consulting`; the placeholder color was left to each browser.
- Decision: a theme in `tokens/themes.json` may carry `edge` (field, base), `notice` (from, tint, rule, width), `shadow` (soft, hard, none), `density` (a factor on the spacing steps 2, 3, 4, 6, 8), `heading` (weight, leading, h1, h2, display size, weight, leading and tracking) and `body` (leading, measure). `scripts/theme-core.js` writes them as existing custom properties; nothing is added to the core, no selector is added, and the Theme builder output is unchanged for a theme without these keys.
- The registry scan (`scripts/variables.js`) leaves `themes.css` out of the files where a property is declared: a look sets values for properties that other files define.
- Notice: the fill is the source color (accent, or soft ink) mixed into the plane at `tint` percent, the rule the same color mixed into the ground at `rule` percent, computed the way `color-mix(in srgb)` does. A test holds text and alert text on the fill at 4.5:1 and the rule on the ground at 3:1 in both modes, and a browser test reads the computed colors.
- Placeholder: `[data-rl-look] ::placeholder` is the soft ink at full opacity, in the layer of the themes. It is in the shared sheet (`LOOK_RULES`), so the Theme builder export has it too. Without a look the core leaves the placeholder to the browser; that is in the roadmap, not changed here.
- Hue: the least distance between two accents is 30 degrees in light and in dark, whatever the radius (before: only for equal radius classes). The accents moved to meet it; the table is on the themes page, read from the build. Fixed pairs were `editorial` and `dark-security` (11 degrees), `sober-consulting` and `dark-dev` (22) and `sober-consulting` and `clean-saas` (27). The lowest distance now is 31 degrees: eight accents cannot be spread evenly in the arc left once the alert red is kept 40 degrees away, so the other looks differ by radius, type, shadow and spacing.
- Fonts: the stacks stay system stacks. The page documents that they differ by platform and tests the examples at 320 px with only the generic family. Contrast does not depend on the face.
- Weight: `ristrel-themes.min.css` went from 1,200 to the figure the build prints, under a cap of 2,400 B (the unit test for the optional files; the older limit of 3 KB for the whole file stays). Each theme block is under 600 B gzip. The cause is the new values, about eighteen lines for each theme.
- The themes page has an example for each theme with its own CSS file (`web/src/theme-samples.css`, budget 2,000 B gzip, measured by a test), a script (`themes-page.js`, budget 1,200 B) and six pictures drawn by `web/src/theme-images.js`, listed in `ASSETS.md`. The site sets its own look on the page, so a stage returns to the library defaults for what the site sets and a theme does not (fonts, weight, action and field borders).
- Not covered: the examples are checked in Edge, Firefox and WebKit but not with a screen reader; a picture does not follow the look; the tests were written after the code, not before.

## D56. Theme builder: one seed, derived roles, the build's own color code

- Decision: the Theme builder derives a whole theme from one seed color in OKLCH (neutrals tinted by a fifth of the seed chroma up to 0.02, accent and alert moved in lightness until each pair reaches 4.5:1, chroma reduced when the color leaves sRGB). The page tells the person when their color changed ("Your color #X became #Y").
- The color code lives in `scripts/theme-core.js` without imports. `scripts/themes.js` (the build) and the page load the same file, so the block the page exports is the block the build writes. A test runs 213 seeds (13 adverse: yellow, near white, near black, pure red, blue and green, greys, zero chroma; 200 from a fixed generator) with three option sets in Node and in each engine and compares the output byte for byte.
- The alert is chosen by the real hue gap (40 degrees, HSL hue as `separationFailures` measures it) against the accent in both modes; a grey accent has no hue to avoid and is exempt.
- Non-text contrast: control borders and the focus ring are drawn with ink-soft and accent in the core, so holding those two at 4.5:1 on every surface also holds the 3:1. The divider line is not held to a ratio and the page says so.
- Export is off (aria-disabled, with the failing pair named in a live region) while any pair is under 4.5:1, which only a manual role adjustment can cause. A seed that is not a color shows an error in an assertive live region.
- Weight: builder-page.js 1,776 B and theme-core.js 3,237 B gzip, 5,013 B together, under the 6,144 B limit a test enforces. The copies served to the browser lose whole-line comments and indentation; the sources are the ones read and tested.
- Without JavaScript the page shows a notice and the eight themes with their CSS. The preview panels are inert: they are an illustration, not controls.
- Not covered: the text color on a photograph under a scrim (the overlay file has its own guarantee), and any font load, since the fonts are system stacks.

## D61 to D66: patterns, check and files for AI agents (0.5.0)

- D61: the patterns are one optional file, `ristrel-patterns.min.css`, inside the layer `rl.components`, and `ristrel-all.min.css` includes it. Measured 2,056 B gzip against a cap of 2,500 B; the core stays at 5,911 B (cap 6,600 B; the only core change is the minimum width of `rl-group`, +14 B).
- D62: the width at which the header collapses is the attribute `data-rl-collapse` (small, default, large), not a variable. CSS cannot read a custom property in a media query, so a variable would have promised something it cannot do.
- D63: a catalog, a footer and a row of tiles are driven by container queries on the nearest `rl-band` or `rl-page`, with `:has()` rules that count the children, so that no card is alone in the last row. `data-rl-orphan="span"` only covered two columns on a phone.
- D64: in seven looks the raised surface was 1.05 to 1.08 against the plane. Every look and mode is now at least 1.10, held by a test (`MIN_SURFACE_STEP` in scripts/themes.js); the accent on the new planes is at least 6.57:1.
- D65: `ristrel check` reads one regular .html file (2 MB at most), does not follow a link that leaves its folder, opens no connection and writes nothing; a test reads its source for network, process and eval use. It checks names and structures, not how a page looks.
- D66: `llms.txt`, `llms-full.txt` and `AGENTS.md` are generated from the build (`scripts/llms.js`) and a test compares them with the files in the repository, so the vocabulary cannot name something that does not exist. The blind test (tests/ai-brief) is a measurement, not a guarantee: the six pages were measured, not all captures were viewed.

## D67 to D80: layout, utilities, components, recipes and compatibility (0.6.0)

- D67: version 0.6.0, not 0.5.1. `npm view @disgmetidev/ristrel version` returned 0.5.0, so 0.5.0 is published and cannot change. This work adds classes and attributes, which is a minor release while the major is 0. The recipes bullet and the `[hidden]` fix of the 0.5.0 changelog section moved to 0.6.0, because they were written after the version was cut. The extension also takes 0.6.0: its data changes.
- D68: one source for the starter page (`web/src/starter.html`). `scripts/starter.js` writes it into the READMEs, the getting-started guide, the extension README, a snippet (`rl-starter`) and the three AI files; the site pages read it at build time. A test compares every copy. The starter puts content straight in a band, so the rule is "a band holds its content; do not nest rl-page in it".
- D69: grid options reuse `data-rl-*` and the container: `data-rl-columns` takes 5, `data-rl-wide` (2 to 6, from a 60rem container), `data-rl-weights` (two unequal columns from 40rem) and `data-rl-span` (2 or full). No per-window breakpoint was added to the grid: a column count that depends on the window would give the same markup two meanings in a sidebar and in a page. Core +127 B gzip (6,046 B of 6,600).
- D70: the rules for agents are six. Audit of the nesting matrix (page or band in band, grid, stack, sidebar, split, row, dialog) found no collapse, so the rules that were patches for collapse were removed. Rule 9 (the default width of a child of a stack) stays as one line of rule 6: changing the default would break the full-width "Add to bag" buttons of the recipes. The `ristrel check` warnings (`page-in-band`, `band-in-page`) stay as a guard, and `tests/layout.test.js` holds the matrix.
- D71: utilities. The shipped file holds a documented short list (spacing steps 1 to 8, auto margins, text alignment and size, display, flex helpers, visually hidden, sticky top, visibility by window width): 776 B gzip against a cap of 1,200 B. The full list is generated into the documentation and the vocabulary from the generator, never typed. The visibility helpers use the window (36, 48, 64rem): a utility has no component to take a container from. `ristrel-all.min.css` now includes the short list, so a recipe needs one link.
- D72: components. A dropdown is `rl-popover` with `popovertarget`; a progress bar is the native `progress`; a toast is a native popover with `role="status"` (behavior module, one at a time, 4 s, no animation under reduced motion); pagination and list group are classes; a carousel is an `rl-scroll-row` with two buttons from the behavior module. A tooltip is not provided: there is no form that is accessible, stable and works in four engines without script (anchor positioning is missing in two of them, see the support table). Extras file 818 B gzip (cap 900); behavior module 1,940 B gzip (test cap 3,072).
- D73: twelve recipes with eight looks. There are only eight looks, so "distinct looks" cannot hold for twelve pages: every look is used and none more than twice, and the pages that share a look differ in type of page and in layout (agency and conference; SaaS and sign-in; cooking and courses; two warm-craft pages). A test holds this.
- D74: photographs are WebP only (JPEG masters removed), with a 640 px copy for `srcset`, `width` and `height` on every `img`, and the hero not lazy. ASSETS.md has a row per file with title, subject, author, license, source, date consulted and SHA-256; a test fails for a file with no row, a row with no file, a wrong checksum or a file over 200 KB. AVIF was not produced: no encoder is available in this environment without adding a dependency. NO verificado: whether AVIF would save more.
- D75: the simulation notice is a bar in a `rl-sticky-top` group with the header, so it stays in view; every action that looks real shows the toast "Simulation: nothing was sent." and a test presses every such control in every recipe and checks that no request is sent and the page does not navigate.
- D76: motion is split from the demonstration: `docs/recipes/motion.js` (entrances, count up, live figures; transform and opacity only; 1,404 B gzip against a cap of 1,500) and `docs/recipes/simulation.js` (answers to clicks and forms). Both are off for reduced motion, and a test fails for any other animated property.
- D77: the browser support table of the site is written from `benchmarks/results/support.json`, which `tests/support.test.js` writes when the four-engine matrix runs. Nothing in it is typed.
- D78: the home page cause of "0.4.1 on the home page and 0.5.0 on Installation". The gh-pages checkout of the published 0.5.0 holds only 0.5.0 on both pages, so the generated site was consistent and the stale copy came from the reading service that was caching the page. NO verificado from this machine: the live server. A test now fails when two pages, a README, the extension, a snippet or a text file name different versions.
- D79: `docs/internal/FROM-BOOTSTRAP.md` is internal. A test checks that it is in no public file and that the packed package holds no recipe, photograph, ASSETS.md or internal document.
- D80: the strict blind test with recipes: two new briefs (hosting, dashboard), an agent that read only `llms.txt`, `llms-full.txt` and the recipes. Results in PROGRESS.md.

## D81 to D95: visual direction (0.7.0)

- D81: the base look is transcribed from `diagnosis/visual/target/ristrel-reference.css`. Two colors differ: accent `#09747d` (the reference `#0a7d86` measures 4.02:1 on the plane) and field edge `#768799` / `#6f85a3` (the reference values are under 3:1 as the outline of a field).
- D82: tests that assert the flat look of 0.6.0 (fill colors, 3 px field base, 36 px controls, 6 px and square corners, the accent bar on open and current items) now load the same page with `data-rl-look="classic"`. No accessibility threshold changed.
- D83: the core is 6,879 B gzip, over the 6,600 B target (6,046 B in 0.6.0). The 833 B are the palette and shadow tokens, the pill and card radii, and the hover, pressed and focus states, which every page uses and cannot move to an optional file. The unit cap is 7,100 B and `tests/core-size.json` records 6,879.
- D84: `data-rl-look="classic"` costs about 0.8 KB gzip of the themes file, over the 0.5 KB target: it restores palette, fonts, sizes, radii, shadows and the marks of five components, all through custom properties. `ristrel-themes.min.css` is 2,759 B and its cap is 3,072 B.
- D85: `rl-chip` is an alias of `rl-badge` (one rule, two names). `rl-feature` is not added: `rl-features` already draws the block. `rl-surface`, `rl-card`, `rl-hero` and `rl-avatar` are reused.
- D86: "no orphan" in a grid is `data-rl-orphan="fill"` on `rl-grid` and the default of `rl-stat-band` and `rl-logos`: the items of the last line share its width. `rl-grid` without it keeps its columns, so existing pages do not move.
- D87: a card lifts on hover only with `data-rl-hover="lift"`, as before. A card that is not a link does not react to the pointer.
- D88: a solid button shifts toward `ink` on hover, not toward white, so its text keeps 4.5:1 in both schemes.
- D89: the focus ring of a field follows `--rl-input-focus-color` (accent), not `--rl-focus-color`, which stays for the outline of everything else.
- D90: motion is its own file (`ristrel-motion.min.css`, 327 B) and part of `ristrel-all`.
- D91: a featured plan is drawn with `color-scheme: dark` on the card, so its text, chips and button take the dark values without new colors.
- D92: the accent is also allowed as the default of the checkbox, quiet button, chart and progress hooks (`scripts/check-consistency.js`).
- D93: a button with `popovertargetaction` draws no menu chevron: it only shows or hides, it does not open a list.
- D94: the examples of the package (`packages/ristrel/examples/`, 9) and the screens of the site (`docs/screens/`, 12) are the single source of markup. `scripts/llms.js` copies them into the AI files. The examples add 2,128 B to the tarball.
- D95: `npm test` ends with `scripts/test-package.js`, which derives the file list from `package.json` and requires every example in the tarball.

## D96 to D104: the site on the package (0.7.0)

- D96. The site loads `ristrel-all.min.css` and a short `web/src/site.css` (code colors, live preview frames, search list, icon panel, a few placements). No font of its own: the package uses system stacks, and no font file means no license to register and nothing to preload. The IBM Plex files are no longer copied.
- D97. What the site lacked went into the package: a documentation layout with a side navigation that stays in view (`rl-docs-layout`), a bar and a weight on the current heading of `rl-toc`, an outline on the chosen icon tile in forced colors, and long words that wrap in releases.
- D98. Fix in the package: a form in a narrow box of a wide page took two columns, because a container query on `.rl-form` reads the container above it. The two tracks are now always there and a narrow form spans both. Test in `tests/screens.test.js`.
- D99. New value `data-rl-scrim="side"` on `rl-media`: dark over the first 55% from the start side, clear at the other, from 64rem. Used by the store recipe instead of the full veil.
- D100. The home page no longer copies a whole page with the chosen look and color mode. The brief asks for a different screen per look; copying one of those screens as a page is what the Examples and the recipes are for.
- D101. The Examples page renders `packages/ristrel/examples` inside the page, with the ids prefixed. The captures of `docs/examples` stay in the repository for the component pages.
- D102. Recipe thumbnails are WebP files of 640 by 400, at most 40 KB, made by `scripts/capture-recipes.js` with the browser that runs the tests, so no image library is needed.
- D103. The dashboard recipe is an `rl-shell` with the figures in an `rl-stat-band` and the chart beside the load by region. The sign-in recipe has two columns.
- D104. The changelog page is built from the three `CHANGELOG.md` files. The tags come from the first word of each line (New, Fix, Change).
- D105. The core is 7,079 B gzip, 479 B over the cap of 6,600 B of the brief (6,879 B at the end of the package phase). The difference pays for scroll shadows on code blocks and table regions, touch targets and the form fix, which the site needed and which belong to the library.
- D106. `rl-shell` and `rl-docs-layout` answer to their own width and not to the window (container queries), so they stack inside a narrow box. A form field is not squeezed under 12rem (`--rl-field-min`).
- D107. `rl-hero-stack` is one column with a gap under 48rem and overlaps from 48rem.
- D108. The display size is `clamp(2.25rem, 1rem + 4vw, 4.25rem)` (before 2.5rem to 5rem) and `data-rl-weights="11-10"` makes the column of the text a little wider; the home headline takes 3 lines or fewer at 1440.
- D109. Caps raised: labels 1,150 to 1,200 B (the mark of a chosen pill in forced colors), overlay 1,000 to 1,100 B (the side scrim of D99).
- D110. The Copy button of a code block and the links of the footer are 44px high under 48rem as well as on a coarse pointer. The site tests no longer count `about:srcdoc`, which older WebKit reports for a preview frame, as a third-party request: it is not a network request. The bar of the site logo takes the fill of `.logo` and not a variable, which WebKit resolved to the light color in dark mode.
- D111. A split that is a direct child of `main` or `body` lines its text up with the column of the bands; the picture keeps the full width.
- D112. In a stacked shell or documentation layout the links of the first navigation run in rows. Sections in their main stack get extra space.
- D113. The nesting of the larger patterns lives in docs/anatomy and is written into llms-full.txt; a test checks each block as a page.

## D114 to D143: whole pages without own CSS (0.8.0)

- D114. The version is 0.8.0 and not 0.7.1. 0.7.1 was never published; its fixes are in the 0.8.0 section of the changelog.
- D115. Columns by size are lists of tokens, `data-rl-cols="1 sm:2 lg:4"`, read by the CSS with `~=`, and `data-rl-span`, `data-rl-start`, `data-rl-order` on the children. The sizes are container widths (28, 40, 60rem), as in the rest of the library. `css/columns.css` is written by `scripts/columns.js`.
- D116. The page column is 72rem (64rem before): 1,120 px at 1440, where it was 992.
- D117. The titles of the sections have their own scale: `h2` of a band is 40 px at 1440 and 28 px at 375 (24 px before).
- D118. A header has one `nav[popover]`: the links are written once and are a bar, a menu or a side panel by width. The earlier form with two navigations still works.
- D119. The tooltip is shipped (reverses the tooltip part of D72). It is CSS on hover and focus with `role="tooltip"`; Escape hides it with the behavior module. It is not for touch.
- D120. No command palette, date picker, combobox or data grid. They are in the limitations.
- D121. A carousel does not play by itself or loop. It is a scroll container, so it works without JavaScript.
- D122. Events are `rl:open`, `rl:close` and `rl:change`. The module adds no open or close methods: the native elements have them.
- D123. Each part of the behavior is a subpath (`/behavior/carousel`), as ES modules only. CommonJS has the whole module.
- D124. Caps in `tests/unit.test.js`: primitives 1,650, columns 950, patterns 2,560, interactive 2,300 and the bundled behavior from 3,072 to 7,168 B gzip, for seven new parts.
- D125. The recipes name the CDN with the version. The servers of the tests and of the site preview replace that address with the local build (`scripts/recipes-local.mjs`); `scripts/recipes-check.mjs` reads the files as they are.
- D126. The photographs are chosen for each page and made by `scripts/photos.mjs`. Files that no recipe uses are deleted with their rows in ASSETS.md.
- D127. No look is used by more than two recipes; the pages that share one differ in type and in composition.
- D128. A field fills the width of a surface, a dialog or a grid. Outside them it keeps `--rl-field-width`.
- D129. Links in headings, in the navigation of a footer and in a schedule have no underline until hover or focus. A list of links is not running text. Links in text keep the underline.
- D130. `role="switch"` on a checkbox of `rl-choice` is drawn as a switch, with no class of its own.
- D131. In a 12-column grid under 40rem the gap of the columns is at most 4% of the width: eleven wide gaps did not fit on a phone.
- D132. A catalog whose count is a multiple of three and not of four stays in three columns.
- D133. The home shows a real page with its link tag and the count of its lines, and no longer has the section "A calmer default" or the lists of the documentation in the footer.
- D134. The preview of `rl-example` is a container, so an example answers to the width of its box. Before, columns by size in a narrow preview took the columns of the page.
- D135. README.md is the one source. `scripts/readme.js` fills the badges, the page, the sizes and the engines, and copies the file to the package. A test compares both.
- D136. The engines of the README come from `benchmarks/results/support.json`, which the matrix writes. Firefox 162.0.1 and WebKit 27.2 are the versions that ran, so they stay.
- D137. The badges of the README are pictures of img.shields.io. The site and the recipes do not use them.
- D138. The generated files are written only when they change, with new attempts (`scripts/write.js`): OneDrive held a file twice during a build.
- D139. The extension reads every stylesheet of the installed package. It read only the core, so with the package installed `rl-band` was reported as missing.
- D140. The film of the extension is still the one of 0.4.0. The still pictures were taken again in VS Code with this version.
- D141. The build writes over `dist` and then removes what is left over. It deleted the folder first, and with D138 a file that Windows was still deleting was taken for a current one and was lost. `test:package` now requires every file of the exports in the tarball.
- D142. An `rl-group` in a grid has no minimum width of its own. WebKit took the percentage from the whole grid, and the news and the store scrolled 32 and 28 px at 736.
- D143. `scripts/test-engines.js` takes names of engines, so the four can run at the same time.
- D144. The menu button is drawn by the stylesheet, as a mask with the drawing of `menu` in the icon set. The text stays in the button as its name, so pages written for 0.8.0 get the icon with no change.
- D145. The theme button is part of the behavior module. The choice is kept in `localStorage` under `ristrel-theme`, the key the site already used, so the recipes and the site share it. Only `light` and `dark` are read from it.
- D146. `rl-icon` is in the labels file with the same sizes as `icons.css` of the icon package, so a page with inline icons needs only `ristrel-all.min.css`. Recipes carry the drawing inline; the site uses the sprite.
- D147. The side margin is one property, `--rl-gutter`, from 16 to 32 px by the width of the container. `--rl-page-padding-inline` still wins.
- D148. The two-column layouts start at 56rem. At 48rem the text was left with 26rem beside a 15rem column.
- D149. Hover, transition, enter and reveal are attributes with a closed list of values, inside `prefers-reduced-motion: no-preference`. The home uses only the lift of the cards: an entry on every section is noise.
- D150. The recipes open in the mode chosen on the site, or that of the system. Two looks are dark by definition (`dark-dev`, `dark-security`); in the light, `docs/recipes/theme.js` shows those two pages with `clean-saas`. The page of recipes says so and shows a picture of each mode.
- D151. The links of a preview point at `about:srcdoc#` and its forms are `method="dialog"`. In a `srcdoc` frame `#` is the address of the page around it, so the site opened inside its own example. The code shown is not changed.
- D152. The manual screen reader scripts of `docs/a11y` are for who works on the library and name a local server. They left the public page and are linked from CONTRIBUTING.md.
- D153. Caps raised in `tests/unit.test.js`: core 7,100 to 7,200 B (the gutter and the gap of a link with an icon), labels 1,200 to 1,350 (icons), patterns 2,560 to 3,250 (the drawings of the menu, the moon and the sun), interactive 2,300 to 2,460 (the theme button in a notice, tabs on a phone). The bundled behavior goes from 7,168 to 7,680 B (the theme button and the new current section).
- D154. Identity of the icons: true circles, arcs and round corners, one line and few parts. The rule of 0, 45 and 90 degrees made octagons of circles; 15 icons shared one frame and four status icons could not be told apart at 16 px. What stays of it is the plain geometry and the low number of parts.
- D155. The line is 1.5 with round ends. Over the 420 icons, at 16 px, 38 have a gap under 1 px with 1.5 and 100 with 2; under half a pixel, 0 and 21. `data-rl-stroke="bold"` gives 2.
- D156. The icons are written in text files, one line each, with pieces that other icons reuse. The SVG files are output. A rule is measured on the shapes, not on the text of an SVG.
- D157. Two icons must differ by 3 pixels of ink at 16 px. The cosine of the rasters was tried first and dropped: two icons in the same frame are over 0.95 when they read well. Redrawn for being under 3: `lock` and `unlock` (2.3), `file-text` and `invoice` (2.8). Joined: `sale` in `discount`, `tools` in `wrench`.
- D158. 17 solid variants, computed from the outline: the silhouette with its line, and the marks as holes. No solid where it says nothing.
- D159. A name that changed still works in the sprite, the module, the files and the site. `former.json` has them.
- D160. `bluetooth` left the set: its sign is a registered trademark.
- D161. The exports stay strings for outline icons and are objects for solid ones, so `svg()` cannot draw one as the other. `/all` is apart because finding by name loads the whole set.
- D162. Budgets of the icons, gzip: sprite 18,500, module 17,500, `icons.css` 500, one icon with `svg()` 620, one icon from its file 260; mean path 135 characters. The sprite went from 5.5 to 17.7 kB: 1.8 times the icons, and curves instead of whole numbers. The sprite command is for who needs less.
- D163. Caps raised in `tests/unit.test.js`: labels 1,350 to 1,460 B (round ends, named sizes, the new star), screens 3,072 to 3,400 (`rl-inspector` and the preview of an icon).
- D164. The core goes to 0.10.0 and the icons to 0.3.0: the look of `rl-icon` changes, and nothing is removed from the core.
- D165. The extension asks for the form of an icon by default. Before, it chose by language, and three of the forms were only found in the settings.
- D166. The size and stroke of the Icons page are over the grid and change every icon. The Solid button shows only the icons that have the variant.

## D167 to D201: composition, motion and applications (0.11.0)

The pictures named here are in `docs/internal/refs/`. Each gave a direction of composition; no color, text, logo or brand was taken from them.

### Composition

- D167. Four optional files and not one: `stage`, `motion-scroll`, `apps` and `content`. A page loads the part it uses. The core did not grow: 7,136 to 7,119 B.
- D168. `rl-stage` has named templates (`poster`, `split`, `corner`, `stairs`) with a size, and cells by hand with `data-rl-cols="12"`, spans, starts and rows. From agencia-01: a title at the scale of the page, with shapes under it. A free string of areas needs `attr()` with a type, which Firefox and Safari do not have, so the templates are a closed list.
- D169. `data-rl-layer` stops at 5 and `data-rl-offset` moves in steps of the space token. From agencia-01: the overlap. The text stays in the order of the document, and the example says so.
- D170. `data-rl-cut` cuts the edge of the band with `clip-path` or a mask and adds the height of the cut to the padding, so no text or focus ring is inside the part that is cut. From agencia-02: the diagonal edge.
- D171. `rl-bento` takes a span in each child and `rl-masonry` uses columns. From agencia-02: blocks of uneven size. Masonry reads down each column; its page says it.
- D172. `rl-marquee` needs its pause button in the markup, and `ristrel check` warns when it is missing. From agencia-01: the inclined tape. With reduced motion it is a list in rows.
- D173. `data-rl-fit` takes the number of characters of the longest line. CSS cannot measure a line, and a script would move the title after the first paint.
- D174. The case study is a layout and a recipe of its own, `studio-case.html`, linked from Studio. From agencia-02: a grid of jobs that leads to one.

### Looks

- D175. The five looks take a character from looks-01 and nothing else: thick lines and no radius (`brutalist`), a serif of contrast (`editorial-mag`), a condensed face (`kinetic`), one accent on grays (`mono`), light over a tinted ground (`glass-aurora`). The colors come from the contrast script.
- D176. No look loads a font. `--rl-font-display`, `--rl-font-body` and `--rl-font-mono` take the one the page declares.
- D177. `themes` goes to a cap of 4,230 B and one look to 650: five looks more, and each one is kept apart from the others by the same distance as before.
- D178. The link inside a notice is one of the pairs of the contrast script. It was not, and `mono` had it at 4.39:1. Its accent went from `#0b4fd6` to `#0a47c4`.

### Motion

- D179. Everything of `data-rl-motion` is inside `@supports` and `prefers-reduced-motion: no-preference`. Without either the block is shown and still. From motion-01: its four moments are `clip`, `parallax`, `pin` and `progress`.
- D180. A sequence is in `behavior/motion.js`. CSS alone has no way to start several blocks once, when their scene is seen, without hiding them where the script does not run.
- D181. Text split by `data-rl-split` keeps its text for a reader and goes back to one piece of text when the entry ends.
- D182. The ring that follows the pointer is off unless `data-rl-cursor` is there, and only with a mouse.
- D183. No canvas, WebGL, 3D or video. `docs/site/external-canvas.md` describes the container and what it owes to the keyboard and to a reader, and names no library.

### Applications

- D184. The parts are made from native elements: a `select` for the combobox, `input type="date"` for the calendar, a table, lists and `details`, a `form`. Without the script they are those elements.
- D185. `apps.js` is apart from `index.js`, so `init` does not weigh more for a page with no application parts. Its cap is in the tests.
- D186. The command palette is a `dialog` with a listbox. From app-01: a palette over a board.
- D187. A card moves by dragging, with the keyboard and from a menu in the card. The menu is written by the module, so no board can be without it. From app-01.
- D188. The tree is nested lists with `details`. The module gives them the tree pattern, with `treeitem` on the link or the name of the branch and not on the `li`, so the name that is read is the one of the item and not of all that it holds. From app-02: the side tree.
- D189. No virtual scrolling: a row out of the page cannot be found or counted. Pages, and a limit measured by `benchmarks/compare/rows.js`. From app-02: the fixed heading and the pill filters.
- D190. `rl-split-pane` has `role="separator"` with its value, the arrows, Home and End. From app-02.
- D191. Methods are added to the elements by `init` and do not replace one that is native: a `dialog` keeps its `close`.
- D192. The small controls are 44 px with a coarse pointer, in the `content` file. With only the core they stay at 36.

### Site and tools

- D193. The site has `docs/` and `changelog/` index pages, `favicon.ico`, canonical, `og:url` and `theme-color`, held by `web/tests/head.test.js`.
- D194. The header of the site wrapped at 1024 px. The gap between its links is two steps smaller; no style was written.
- D195. `recipes/motion.js` was never copied to the site, so in the published site no recipe answered to its buttons. The build copies it and a test asks for it.
- D196. The snippets of the extension for components and recipes are generated from the documentation, so they cannot fall behind.
- D197. `SURFACE.md` read only the modules of `index.js`. It reads every module now, and the exported functions of the three entries.
- D198. Caps raised in `tests/unit.test.js`: behavior 8,400 B (methods), primitives 1,700 (three ratios). In the site: the script of the builder 6.5 KB (five looks more), the page of the old generator 128 kB.
- D199. The form in steps reads the box of the legend before it gives it the focus: Firefox does not focus a legend that was just shown and has no box yet.
- D200. The message queue keeps in two variables whether the pointer and the focus are in it, and does not ask `:hover`. Firefox 132 still matches `:hover` during `pointerleave`, and Firefox and WebKit do not send `focusout` when the focused button is removed. In both cases the messages stayed for ever.
- D201. Without week data in `Intl.Locale` (Firefox 132) the calendar starts on Monday. No table of countries is added for it.

### Film of the extension

- D202. `vscode/images/demo.gif` is no longer a recording. It is drawn from the published extension, with its own functions for the documentation, the messages and the icons, so the version and the figures are read and not typed. 50 frames in a second, the most a GIF has in browsers.
- D203. The home page has the film of YouTube: the wide cut in a window of 64rem or more, the vertical one in a tablet and a phone. The page keeps the two covers (`web/assets/thumbs/film.webp` and `film-short.webp`) and asks nothing of YouTube until a cover is pressed; without script a cover is a link. One film plays at a time.

## D220 to D230: pages written by an AI (0.12.0)

The text of each one is in `docs/internal/PROGRESS.md`, Part 17. The one that this file has to hold:

- D223. The cap of `ristrel-stage.min.css` in `tests/unit.test.js` goes from 3,560 to 3,800 B gzip, for a file of 3,675 B. Reason: four things that pages got wrong with the markup people write, a photo in a bento, a mask on a block, the columns of masonry and a large title over a photo. The other caps do not change: columns is 946 of 950 and patterns 3,194 of 3,250.
