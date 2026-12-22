
## Recipes: eight pages, real photographs, a labelled simulation (2026-12-22)

- Eight recipes, one per look, so the test that each recipe uses a different look stays. The dashboard has no photographs on purpose: its figures are native `meter`, an inline SVG and a table.
- Pictures are photographs under CC0 or in the public domain, copied into `docs/photos` and listed in `ASSETS.md` with author and source. Pinterest was not used: its pictures carry no verifiable license. Pictures drawn by us were removed.
- Every recipe says at the top that it is a simulation. `simulation.js` answers a dead link or button with a notice that says so, filters and searches by the `hidden` attribute, and animates only with the Web Animations API, only in view, and not at all under reduced motion.
- Core: `[hidden] { display: none }` in the last layer, because a component that sets display showed a hidden card again (+8 B gzip, 5,919 B).
