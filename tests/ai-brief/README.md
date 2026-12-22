# Blind test of the documentation

Three fixed briefs (`briefs/`), two modes each, six pages in `results/`. Every page was written by an agent that had no access to this repository or to earlier conversation: it received only `llms.txt`, `llms-full.txt` and the documentation pages (`node tests/ai-brief/make-kit.mjs <folder>` builds that kit), and could not render the page.

- Strict: zero CSS of its own (no `<style>`, no `style=""`).
- Flexible: at most 80 lines of CSS, in `@layer user`.

`node tests/ai-brief/measure.mjs <page.html> [--shots <folder>]` measures a page: files not found at the CDN address (the CDN is answered from `packages/ristrel`), unknown names (`ristrel check`), collapsed text, axe serious or critical at 1280 and 390, overflow at 390 and 360, contrast of text over a picture (5th percentile of the pixels under the text against its color, 4.5 needed), lines of own CSS and gzip weight of what the page loads. Pictures from another site would be answered with a generated picture; none of the six pages has one. `wide.mjs` lists the elements that stick out of the window.

Results of the run are in `docs/internal/PROGRESS.md` (Part 5).
