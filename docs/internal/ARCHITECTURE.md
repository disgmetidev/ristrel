# Architecture

Status: in use since stage 2.

## Layout

```
packages/ristrel/
  tokens/     source values, exported as JSON
  css/        @layer reset, tokens, layout, components, utilities
  behavior/   ES modules, no side effects on import
  cli/        scans project files, emits the utility classes in use
docs/         component documents, examples, accessibility scripts
benchmarks/   comparison with Bootstrap
web/          site (stage 4)
vscode/       Visual Studio Code extension (separate, not published to npm; see D44)
```

npm workspaces, no extra tools. CSS entry points never reference JavaScript.

## Prefix

`rl` (first and last letter of Ristrel): classes `rl-`, attributes `data-rl-`, properties `--rl-`.
A web search found no UI library using `rl-`. Avoided: `rs-` (React Suite), `rt-` (Radix Themes),
`ri-` (Remix Icon). This is not an exhaustive check.

## Naming grammar

Option A was chosen. Both options as proposed:

States always come from native attributes (`:disabled`, `aria-invalid`, `aria-selected`,
`aria-expanded`, `aria-current`), in both options.

A. Class for the component, data attribute per axis:

```html
<button class="rl-button" data-rl-emphasis="solid" data-rl-tone="alert" data-rl-size="small">
```

B. Classes only, with modifiers:

```html
<button class="rl-button rl-button--solid rl-button--alert rl-button--small">
```

| | A | B |
|---|---|---|
| Two values on one axis | Impossible: an attribute appears once | Possible, result depends on source order |
| Markup length | Shorter for two or more variants | Repeats the component name |
| Setting a variant from script | One assignment | Remove the old class, add the new one |
| Familiarity | Lower | Higher (BEM) |
| Utility scanner | Must ignore attributes | Same class scan for everything |

Recommendation: A. Axes: `emphasis` (solid, outline, plain), `tone` (alert), `size` (small, large).

## Elements and custom elements

Native elements first: `dialog`, `details`, `popover`, form controls. No custom elements:
- Shadow DOM stops page CSS and utilities at the boundary; theming would be limited to custom
  properties and `::part`.
- Form controls inside a shadow root need `ElementInternals` to take part in forms.
- An undefined custom element renders nothing useful without JavaScript, against HTML-first.

## Browser support policy

Evergreen browsers. No Internet Explorer. A feature that is not Baseline widely available needs a
fallback that keeps the task possible. Status from `api.webstatus.dev`, 2026-12-20.

| Feature | Baseline | Use and fallback |
|---|---|---|
| `dialog`, `inert` | Widely | Direct use |
| `details` | Widely | Direct use |
| Exclusive `details name` | Newly (2024-09) | Without support several stay open |
| `popover` | Newly (2025-01) | Widely available in 2027-07; direct use |
| Anchor positioning | Newly (2026-12); the parts used work from Chrome 129, Firefox 147, Safari 26 | Without it the popover opens centered |
| `popover="hint"` | Newly (2026-12) | Not used |
| Invoker commands (`command`) | Newly (2025-12) | Behavior module adds the click handler |
| `@starting-style`, `transition-behavior` | Newly (2024-08) | No transition |
| `::details-content` | Newly (2025-09) | No transition |
| `interpolate-size` | Limited | Not used |
| `@scope` | Newly (2026-03) | Not used |
| `field-sizing` | Newly (2026-06) | Not used |
| `@layer`, container queries, subgrid, `:has`, `light-dark()`, `color-mix()`, `:user-invalid`, logical properties, `prefers-contrast`, `forced-colors` | Widely | Direct use |

## Theming

Three tiers of custom properties: primitives (scales), semantics (the six color roles, shape),
component properties that default to semantics. A theme is a change of semantic values on any
element. `color-scheme` with `light-dark()` follows the system; `data-rl-theme` overrides it.

## Grid

CSS Grid, subgrid, and container queries; intrinsic tracks (`auto-fit`, `minmax`) before breakpoints.
Figures against Bootstrap's grid are in `benchmarks/results/compare.json`.

## Behavior API

`init(root?, options?)`, `initTabs(root?)`, `initValidation(root?, options?)`, `initInvokers(root?)`. Each takes an element or document,
returns a cleanup function, and does nothing without a DOM. Importing has no side effects.
Tabs: the list and its panels are siblings inside one element with no gap; panels keep their headings.

Hooks: `data-rl-tabs`, `data-rl-validate`, `data-rl-message`. An application submit handler on a
validated form has to check `event.defaultPrevented`.

### Validation messages

The message shown under a field is chosen in this order:

1. The text given to `setCustomValidity()`.
2. `data-rl-message` on the control. One message per field, for every failed rule.
3. A default per validity state (`valueMissing`, `typeMismatch`, and the rest), in English.

The browser's `validationMessage` is never used for 2 or 3, because it follows the browser language.
To translate the defaults:

```js
init(document, { messages: { valueMissing: 'Completa este campo.' } });
```

Without JavaScript the browser shows its own message in its own language. A library cannot change that.

## Site

`web/` is a private workspace outside every published file list. `web/build.js` reads `docs/` and copies the built package; see `web/README.md`.
