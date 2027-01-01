# Site

Static documentation site, generated from `docs/`, the examples and the built package. No dependency of
its own. Requires Node.js 24; screenshots and browser tests also require Microsoft Edge
(`BROWSER_CHANNEL=chrome` for Chrome).

Run from the repository root after `npm ci`.

| Task | Command |
|---|---|
| Build `web/dist` | `npm run build -w web` |
| Serve it at http://localhost:8081/ristrel/ | `npm run serve -w web` |
| Verify links, anchors and images | `npm run links -w web` |
| Regenerate screenshots, then rebuild | `npm run screenshots -w web` |
| Check that screenshots are current | `npm run check -w web` |
| All tests, the site included | `npm test` |

The base path is set in `config.js` (`/ristrel/`). For another repository name, set `BASE_PATH`, with both
slashes, when building and serving.

## What comes from where

| Page | Source |
|---|---|
| Home page | `web/src/home.js`; the cards of the last versions are in `web/src/news.js` |
| Openings and indexes of Docs and Components | `web/src/front.js` and `web/src/indexes.js`; the drawing of each component is in `web/src/minis.js` |
| Component pages | `docs/components/*.md`, `docs/examples/`, `docs/a11y/`, the CSS sources |
| Demos | `docs/examples/`, copied with the path to the library rewritten |
| Example screens | `web/examples/` |
| Examples page | `packages/ristrel/examples/`, `web/gallery/` (a page for each one, shown in a frame) and `web/src/gallery-data.js` |
| Comparison table | `benchmarks/results/compare.json` (`npm run benchmark`) |
| Other pages | the Markdown files in `docs/` and `packages/ristrel/CHANGELOG.md` |

A new component needs a drawing and a group in `web/src/minis.js`: `web/tests/renewal.test.js` fails without them.

A change to the CSS, the behavior module or an example makes the screenshots stale and fails `npm test`
until they are regenerated. A CSS change also requires `npm run benchmark`.
