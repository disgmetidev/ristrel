# Visual audit, 0.6.0 against the 0.7.0 direction

Captures: `diagnosis/visual/before/` (site, 0.6.0, light and dark, 1440 and 390), `diagnosis/visual/reference/` (the mockups and a composition drawn with `ristrel-reference.css`).

Missing from the hand-off: the home and recipes mockups and `ristrel-reference-dark.png` / `-light.png`. The two composition pictures in `reference/` were rendered from the reference stylesheet and stand in for them. Home and recipes follow the written brief only.

| Aspect | 0.6.0 | Reference | Decision |
| --- | --- | --- | --- |
| Palette | Neutral grays on white or `#18191c` | Blue-gray ground, two raised levels, teal accent | Take the reference; adjust only pairs that miss 4.5:1 or 3:1 |
| Radius | 0 on fields, 6px on buttons | 12 field, 14 tile, 20 card, pill buttons | Take the reference |
| Fields | 3px bottom edge, square | 1px edge, rounded, ring on focus | Reference; the old form is `data-rl-look="classic"` |
| Elevation | None in the core; three shadows in an optional file | Three tinted shadows and a glow on the solid button | Shadows move to the core tokens |
| Headings | Condensed system stack, weight 600 | System stack, weight 700, tracking -.03em | Reference |
| Control heights | 32, 36, 48 | 36, 44 field, 46 button, 50 large | Reference |
| Motion | Background color in 120ms | Lift 1px on hover, press to .98, 150ms | Reference, off with reduced motion |
| Tabs | Folder tabs | Pill segmented control, underline tabs | Underline tabs by default, `rl-segmented` for pills, folder tabs in classic |
| Table | Heavy head rule, black head text | Small soft head, thin rows | Reference |
| Screen pieces | None for metrics, plans, shells, timelines, empty states, charts | Present in the mockups | New optional file `ristrel-screens.css` |
| Site | Documentation layout with captures as pictures | Rounded panels, pill nav, live previews | Phase B, drawn only with the package |
