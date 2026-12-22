# Progress: Ristrel 0.5.0 (patterns for AI-built sites)

Read this first when resuming. Source of the task: the master prompt (parts 0 to 6), run in the order of blocks A, B, C.
Rules: no push, no publish, no emojis, no CI, one final report after block C, commits local only.

## Block A: parts 0, 1, 2 (ships as 0.4.2)
- Part 0: done. `diagnosis/ai-store/REPORT.md` (H1 to H8), `render.mjs`, `harness.mjs`, `vocab-check.mjs`, `width-control.mjs`. Captures are in `diagnosis/ai-store/captures/` and are not committed (ignored).
- Part 1: done. `scripts/files.js` (table of files, `cdnProblems`), table written by `scripts/build.js` into both READMEs and `docs/getting-started.md`, Installation page section, "Load:" line on the optional component pages, `dist/ristrel-all.min.css` (D58).
- Part 2: done. Fix for the collapse (D59, `inline-size: 100%` on page, band, form), `tests/nesting.test.js` (fourteen nestings and the width control, run in the four engines through `scripts/test-engines.js`), `data-rl-justify` (D60), Layout guide (Pages and bands, width of a child of a stack).
- Version: 0.4.2 (core only). Icons and the extension are not bumped. `vscode/data/ristrel.json` has the new data (the 0.4.0 extension does not know `data-rl-justify` and `ristrel-all`).
- Open at the end of block A: screenshots regenerated, full `npm test`, engine matrix, local commit.

## Block B: parts 3, 4, 5: pending
## Block C: part 6 (version 0.5.0): pending

## Measurements so far
- Core gzip: 5,893 B -> 5,897 B (+4). primitives 1,135 -> 1,198 (collapse fix +6, justify +57). all-in-one 9,739 B vs 11,460 B for the six files.
- Nesting fixtures before the fix: 6 of 12 failed (page in band, page in page, page in stack, page in grid cell, page in row, band in row); form in row and form in grid cell failed before it too. After: 14 of 14.
- Default `justify-self: start` for stack buttons would change 1 existing button (Hill Mill menu panel, 303 px to 75 px); the attribute changes none.
