# Design references

Read on 2026-12-20 in Edge (text and a 1280px capture of each page). A reference teaches a principle.
No palette, typeface, icon, or recognizable composition was copied.

| Id | Source | What the page shows | Decision for Ristrel | Reason from function or identity |
|---|---|---|---|---|
| R1 | GOV.UK, type scale: https://design-system.service.gov.uk/styles/type-scale/ | A short scale with clear jumps; new components reuse a point of it | Headings move to 36, 24 and 19px against 16px body | The old 28 / 23 / 19 did not separate page, section and block |
| R2 | GOV.UK, focus states: https://design-system.service.gov.uk/get-started/focus-states/ | Focus has to read on every surface it can land on | One ring, 3px accent with offset, on every operable element; the focused skip link spans the page so nothing shows behind it | Focus is one of the three jobs color has in Contour |
| R3 | IBM Carbon, spacing: https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview | Small steps build a component, large steps set the density between them | Inside components 4 to 16px; between blocks 32 to 48px; grid rows 32px against 8px inside a block | A block of name, address and action has to read as one thing |
| R4 | Atlassian, spacing: https://atlassian.design/foundations/spacing | Proximity and similarity make groups; one token per step | A label sits 4px from its `progress` or `meter`; breadcrumb and navigation items group tighter than their lists | Distance says which label belongs to which bar |
| R5 | GitHub Primer, color usage: https://primer.style/product/getting-started/foundations/color-usage/ | Base, functional and component tokens; base values are only referenced | Three levels of custom property: palette and scales, roles, component hooks | Theming needs a place to change a role without repainting the palette |
| R6 | Adobe Spectrum, states: https://spectrum.adobe.com/page/states/ | A fixed progression from rest to hover, down and focus; a disabled text field keeps its outline | Every action gets a hover and a pressed fill; a disabled field keeps a full outline, dashed and even | A solid button did not change on hover, and the heavy dashed bottom read as an error |
| R7 | Material 3, states: https://m3.material.io/foundations/interaction/states/overview | The same state looks the same across components | Buttons, tabs and accordion headers share the hover fill; solid buttons shift toward the page color | A state learned once applies everywhere |
| R8 | Apple HIG, buttons: https://developer.apple.com/design/human-interface-guidelines/buttons | A custom button always has a press state; few prominent buttons; room to hit | Pressed state on every button; one solid button per group; link targets in `nav` rows are at least 32px | Without a press state a button feels dead; page numbers were 8px wide |
| R9 | U.S. Web Design System, typography: https://designsystem.digital.gov/components/typography/ | Body at 16px or more, flush left, controlled line length | Unchanged: 16px, flush left, 70ch. Tables keep text at the start and numbers at the end | Orders and terms are read and compared |
| R10 | Practical Typography, line length: https://practicaltypography.com/line-length.html | 45 to 90 characters per line | 70ch stays, and applies to notices too | A long message across a wide page is read twice |
| R11 | Stripe documentation: https://docs.stripe.com/payments/quickstart | A fixed side column beside flexible content | `rl-sidebar`: flexible content, fixed side, either order, stacks by its own width | A summary or filters keep their width while the content changes |
| R12 | Nord, table: https://nordhealth.design/components/table/ | Table styling wraps a native `table`; narrow screens are a stated case | `rl-table` stays on native markup; outer cell padding is zero so the table aligns with its heading | The indent broke the shared left line that the Column layout depends on |

Looked at and not adopted: Linear's method page (https://linear.app/method) uses a display headline and
large empty fields to set a mood. Ristrel is for working screens, where that space costs content.

## Documentation site

Pages fetched 2026-12-20.

| Ref | Source | Rule taken | Decision |
|---|---|---|---|
| R13 | Diataxis: https://diataxis.fr/ | Keep tutorial, how-to, reference and explanation apart | Separate groups: start, guides, components and variables, approach |
| R14 | WCAG 2.2, reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | No two-way scrolling at 320px; sticky navigation should not block content | Navigation becomes a popover; wide tables scroll inside their own region |
| R15 | Practical Typography, line length: https://practicaltypography.com/line-length.html | 45 to 90 characters per line | Prose keeps the library measure |
| R16 | WCAG 2.2, focus not obscured: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | A sticky header must not hide the focused element | `scroll-padding-block-start` |
| R17 | ARIA combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ | `aria-expanded`, arrows move into the list, Escape closes | Search dialog |
| R18 | GOV.UK tabs: https://design-system.service.gov.uk/components/tabs/ | Tabs switch related sections, never pages | Package manager and Preview/Code only |
| R19 | GOV.UK skip link: https://design-system.service.gov.uk/components/skip-link/ | First focusable thing on the page | `rl-skip` before the header |
| R20 | web.dev, color scheme: https://web.dev/articles/prefers-color-scheme | Follow the system and let the person override | Stored theme applied in the head |
