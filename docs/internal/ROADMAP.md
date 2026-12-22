# Roadmap

Nothing here is promised on the site. The site shows only what exists.

## 0.5.0

- Templates: real, built templates with real captures and their own CSS weight. The Templates page and its menu entry wait for them.
- AI guide: `llms.txt`, `AGENTS.md` and `ristrel check`, written after the surface they describe is frozen.
- Recipes in the VS Code extension.
- Interaction F: a responsive viewer (the same example in several widths).
- Interaction H: a token explorer (the tokens page is a static table today).
- Interaction I: motion, only where it shows what changed.
- Theme builder: an in-page panel to change the variables of a component (interaction B), using the builder as the source of the values.
- Icons: a color control in the panel (interaction D); size and stroke exist.
- Coarse pointers: decide whether the default controls grow from 36 px to 44 px with a rule in an optional file. WCAG 2.2 AA asks for 24 px and the default meets it (`docs/internal/GAPS.md`).
- Rebuild the home page against a final mockup (the current composition is ours, with the sections that exist).

## 0.4.1

Found while building 0.4.0 and not blocking it.

- Core: without `data-rl-look` a placeholder is drawn in the color each browser picks, so its contrast differs by engine. A rule in the core (the soft ink at full opacity) would fix it; it was left alone because the themes task did not touch the core.
- Core: `--rl-radius-field` defaults to 0 while the button defaults to 6px; check whether that is intended for the default look.
- Themes: the lowest accent distance is 31 degrees. A ninth theme would need an accent inside 30 degrees of another; the alert red takes 80 degrees of the circle.
- Themes page: the pictures do not follow the look; a recolorable picture would need `currentColor` and custom properties inside the SVG.

- The Installation "Live result" controls are 36 px high on a phone, as the library default.
- The "Measured in this build" row repeats the core and behavior sizes in its caption.
- Performance figures were taken in one browser on localhost, with no network limit; they compare two builds of the site and are not field data.
- The `before` build used to compare performance is made from the last commit with the current library CSS.
- Forced-colors tests run in Chromium only. Firefox and WebKit are skipped.
- `search.json` holds 311 custom property names and is about 139 KB uncompressed; it loads only when the search opens. Index only the properties of the page being viewed if it grows.
- The Theme builder previews are inert, so they cannot show hover and focus; the Button playground does show them.
