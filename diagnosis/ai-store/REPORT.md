# NOVA WEAR attempts: reproduction

Evidence: `v1-custom-css.html` (1,735 lines), `v2-solo-ristrel.html` (373), `v3-ristrel-y-capa-user.html` (633).
They are stored as received and not modified. `v2b-names-fixed.html` and `v3b-names-fixed.html` differ from v2 and v3
only in the five stylesheet names (`diff` shows five changed lines each).

Method: `render.mjs` loads each file in Edge (Chromium) at 1280 and 390 px, light and dark, with reduced motion. The CDN is answered
from `packages/ristrel/dist` of this repository (version 0.4.1, the one the pages request), so a name that is not in the package is a real 404.
Unsplash photos are replaced by pictures generated in code (`harness.mjs`, hue and shapes from a hash of the address) and the web fonts are
refused, so the pages use the system faces. No request leaves the machine. Captures: `captures/`.

| Id | Result | Measurement |
|---|---|---|
| H1 | Confirmed | v2 and v3 request 5 stylesheets that return 404: `primitives.css`, `labels.css`, `surfaces.css`, `overlay.css`, `themes.css`. v1 requests 0 missing files. The package names are `ristrel-<name>.min.css`. |
| H2 | Confirmed in v3b | The `.rl-page` inside the editorial band is 37 px wide and the one in the footer 37 px, in a band 987 px wide. Text is one letter per line; the page is 14,388 px tall at 1280 (`captures/v3b-names-fixed-1280-light.png`). Cause: see D58. |
| H3 | Confirmed | v3 uses 18 `rl-` classes and 8 `data-rl-` attributes and none is unknown (`vocab-check.mjs`). It writes its own side panel (`.cart-dialog`, 15 lines) although `rl-dialog[data-rl-side]` exists, and uses none of `rl-pill`, `rl-badge`, `rl-rating`, `rl-nav`, `rl-group`, `rl-section`, `rl-sidebar`, all of which exist in the package. |
| H4 | Confirmed | In v3b everything sits inside `main.rl-page` (1,024 px of 1,280), the header has no separation of its links, and the product card has no hierarchy or aligned action. See the capture. |
| H5 | Confirmed | In v3b the product buttons are 311 px wide (the full card), the newsletter button 608 px and its field 512 px: children of `rl-stack` stretch. |
| H6 | Confirmed | At 390 px the `nav` of v3 and v3b has `display: none` and nothing replaces it. v2 keeps its row of links. |
| H7 | Partly confirmed | The photo address for "Blusa Moderna" is `photo-1564257577-7e8c6d6f6c8b` in v1 and `photo-1564257577-6a9c7e7a7b2d` in v2 and v3; "Bolso Minimalista" is `photo-1548036328-c9fa89d128fa` in v1 and `photo-1584917865442-de89df76afd3` in v2 and v3. So v2 and v3 agree with each other, v1 differs. Whether any of these addresses exists was not checked (no network). |
| H8 | Confirmed | The newsletter of v3 stacks the field, the button and the message in one column; `rl-group` is not used. |

Not reproduced: nothing. The "images that do not load" of the outside review is the substitution of that render, not a defect of v3.

## Notes
- The files were not in `diagnosis/ai-store/` when the work started; they were copied from `Downloads` (the three the message attached) and the line counts match (1,735, 373, 633).
- The probe for collapsed text (`collapseProbe`) flags a paragraph or link with fewer than 8 characters per line or under 90 px. On v3b it flags the button of the editorial band (41 px, 8 characters) and the text beside it; v1, v2, v2b and v3 flag nothing (v3 hides the problem because its stylesheets do not load).
