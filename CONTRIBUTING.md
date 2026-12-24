# Contributing

## Set up

Node 24 and Microsoft Edge (`BROWSER_CHANNEL=chrome` uses Chrome).

```
npm ci
npm test
```

`npm test` builds the package and runs every test, one file at a time. It takes several minutes. To run one file:

```
node scripts/build.js
node --test tests/interactive.test.js
```

`npm run serve` serves the repository at http://localhost:8080, and the recipes there load the local build in place of the CDN.

## Where things are

| Change | File |
| --- | --- |
| Styles of a component | `packages/ristrel/css/` |
| Columns by size | `scripts/columns.js`, which writes `css/columns.css` |
| Looks | `packages/ristrel/tokens/themes.json`, which writes `css/themes.css` |
| Behavior | `packages/ristrel/behavior/`, one module for each part |
| Names of attributes and what they mean | `packages/ristrel/tokens/vocabulary.json` |
| Custom properties and what they do | `packages/ristrel/tokens/properties.json` |
| Documentation of a component | `docs/components/` |
| Whole pages | `docs/recipes/` |
| README of the repository and of npm | `README.md`. The build writes the copy in the package |

After a change of names or of properties:

```
node scripts/build.js
node scripts/variables.js
node scripts/surface.js
node vscode/scripts/generate-data.mjs
```

## Rules

- No runtime dependencies.
- Native elements first: `dialog`, `popover`, `details`, `progress`. JavaScript only for what they do not do, and the page works without it.
- A new class has its page in `docs/components/`, an example, and a test that fails without it.
- A change of size passes the limits in `tests/unit.test.js`. If it does not, raise the limit in the same commit and say why.
- Accessibility tests are not relaxed or skipped. The scripts to try a component by hand with a screen reader are in `docs/a11y`.
- A recipe has no `style` element or attribute and no stylesheet of its own. `node scripts/recipes-check.mjs` checks it. If a page needs something, add it to the package.
- A picture needs a row in `ASSETS.md` with its author, its source and its license.
- Figures in the documentation come from the build or from `benchmarks/results`.

## Issues

Say the version and the browser, and include the smallest HTML that shows the problem.
