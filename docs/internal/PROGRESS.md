# Progress: 0.12.1, the panel of a game server host, 2027-01-01

State: written, built and tested in the work tree. Nothing committed, pushed or published. The commands are in PUBLISHING.md.

### Decisions

- D249. The recipe is one page with the whole panel: servers, dashboard, console, files, plugins, players and backups. The brand, the names and the photos are ours; no game and no other host is named.
- D250. No look had what a game panel has: near black, round cards, thin edges and one yellow. A recipe has no CSS of its own, so the look goes in the package as `arcade`, and the package goes to 0.12.1. It is dark by design. In the light the recipe shows `clean-saas`, as the other dark recipes do.
- D251. A theme can name its tone `ok` (`ok.bg` and `ok.ink`). The others make it from the accent, and a yellow "Online" reads as a warning.
- D252. `data-rl-scrim="fade"` ends in `--rl-raised`, so the photo and the card are one surface in light and in dark. From 60% of the height down the veil is at least 92%: the text and the accent keep 4.5:1 over black and over white in every look.
- D253. `data-rl-size="small"` on `rl-meter` is 6px thick. The size of the others does not change.
- D254. `scripts/capture-recipes.js` takes the names of the pages to capture, so one new recipe does not write the other forty pictures again.
- D255. `classic` wrote its own duration over the zero of the core for `prefers-reduced-motion: reduce`. The axe run of the examples found it: with `arcade` just before, the button was measured between yellow and green. The fix is in the look, and the test of the examples is the same.
- D256. The work was numbered 0.13.0 and it goes out as 0.12.1: 0.12.0 is from the day before. 0.13.0 was never published, pushed or tagged. Nothing in the files of the package changes but the number.

### Results

- `npm test`: 1376 tests, 1375 pass, 0 fail, 1 skipped, and the tarball installs and builds the site.
- `ristrel check docs/recipes/server-panel.html`: 0 errors, 0 warnings, 0 notes, no CSS of its own.
- `ristrel-all.min.css`: 28,663 B gzip. `npm pack`: 117 files, 209.8 kB, without tests or internal docs.

### Not verified

- The recipe with the files of the CDN: 0.12.1 is not there until it is published. The tests serve the local build.
- A real phone. The recipe was seen at 390 px in an emulated window.
- Firefox and Safari: this run used Edge only.

# Progress: the site renewed with the parts of 0.9 to 0.12, 2027-01-01

State: written, built and tested in the work tree. Nothing committed, pushed or published. The commands are in PUBLISHING.md.
It is an update of the site only. No file of the three packages changes, so there is no npm release and no extension.

### Decisions

- D239. The site is made with 0.12.0 as it is published. The new parts are on the pages themselves (large type, cut bands, tints, bento, stage, masks, sideways section, hover and entry effects) and not only in their documentation. What 0.12.0 does wrong is avoided and written below.
- D240. Each area has an opening of its own, with a color: `AREAS` in `web/src/front.js`. The same color marks the area in the cells of the home page. Inside the documentation each group of pages has its color, `TINTS` in `web/src/build.js`, and the components have the one of their index.
- D241. The looks of the home page are tiles that change `data-rl-look` on `html`. The page a visitor reads is the sample. The five panels with a small screen each are gone. Without JavaScript the tiles are hidden.
- D242. Each component has a drawing made with the component, in `web/src/minis.js`. They are `inert` and hidden from assistive technology, because the name and the text of the card say the same. The index of components is in 8 groups.
- D243. What is new takes its names from the vocabulary of the package, and a test asks that each one is in the section of its version in the changelog.
- D244. Color is on the head of each group and not under the drawings. A tint on the first child of `rl-example` is mixed with the plane and looks muddy.
- D245. A live preview is as tall as what it holds, up to 84rem. It was cut at a fixed height, and one that was loaded before the script kept its first height.
- D246. The theme builder shows its themes drawn, with the CSS of each one in an accordion.
- D247. The search opens with six pages to begin with, and finds the twenty recipes one by one.
- D248. `web/src/site.css` has four new rules: the line height of the title of the home page, set with the property of the package, the width of the tiles, the room of the drawings, and names of classes that are not broken in two. None has a color, a border or a shape. The round head of a documentation page is an `rl-surface` with the tint of its group.

### Results

- New tests, `web/tests/renewal.test.js`. They found two faults that were corrected: two regions of the home page with the same name, and two releases of the changelog, with no change of a marked kind, that did not come back with the filter "All".
- The tests that were there found six more, all corrected: a large figure that went out of its drawing and made `motion-module.html` scroll sideways, a code drawing that scrolled with no way to reach it, a checkbox of 20 px in a drawing, the second row of icons under the first window at 1280 by 900, the note of the recipes page that put the first card under the first window, and the versions of the changelog with other markup, where the selector of the test changed.
- The home page has no fault of axe and no sideways scroll in the 13 looks, in light and in dark, at 320 and 1280 px.
- Tests of the old home that were taken out because what they measured is gone: the five panels of looks and the cards of the hero. Their place is taken by the tests of the tiles and of the first window. No test of accessibility was changed.
- `npm test`: 1,365 tests, 1,363 pass, 1 fail, 1 skipped. The one that failed read the version in the headings of the changelog, whose markup had changed; the markup was corrected and not the test. After that the whole suite was not run again: the tests that build the site were, 246 of 246.

### Mistakes of 0.12.0 found here, for the next version

- `data-rl-bleed` on `rl-hscroll` itself does nothing; it works on a parent.
- `rl-chip`, and the head of `rl-code`, in a band with `data-rl-fill="accent"`: the text has the color of the ground.
- `data-rl-tint` on the first child of `rl-example` is painted with the mix of the plane.
- `rl-mask` inside a surface on a tinted band, in dark: the shape takes the dark mix and is almost lost.
- `rl-inspector` at 320 px: the five sizes of `rl-icon-preview` are 26 px wider than the sheet, which then scrolls sideways. It is so in the published site too.
- `rl-mega` with `data-rl-fit` takes its size from the nearest container: in an `rl-surface`, which is not one, it is as large as the column.
- `rl-scroll-row` with `data-rl-hint="fade"` is animated with reduced motion.
- The ones of the recipes, below, are still there.

### NOT verified

- The new pages in Firefox and in WebKit. The captures and the tests were in Chromium (Edge).
- Screen readers and a real phone.
- The published site: `npm run links -w web` and `scripts/verify-published.js` are run after publishing.

# Progress: the twenty recipes with the parts of 0.9 to 0.12, 2027-01-01

State: written, built and tested in the work tree. Nothing committed, pushed or published. The commands are in PUBLISHING.md.
It is an update of the site. No file of `dist/` or `behavior/` changes, so there is no npm release.

### Decisions

- D231. The recipes load 0.12.0 from the CDN, which is published and cannot change, so a recipe uses only what that version has. Two things that 0.12.0 does wrong are avoided in the pages and written below, not corrected.
- D232. Each recipe keeps its look, its title, its content and what its tests use, and gets parts of its own. The measure is how many different classes and attributes the twenty use together, not how many each one has.
- D233. No new photo. The places that had `rl-placeholder` have a photo that was in `docs/photos` already, a shape made with `rl-mask`, or text. The column "Used in" of ASSETS.md has the new uses.
- D234. The home page of the agency says "quiet brands" and not "quiet companies": at 768 px the longer word was broken in two.
- D235. The photos that fill half of a page on a wide screen ask for 80vw on a phone. With a screen of two pixels per point it is the 640 px copy. Without it `agency.html` was 506 KB and `store.html` 668 KB; the limit is 500.
- D236. `data-rl-hint="fade"` is not in the recipes. Its fade is an animation tied to the scroll, and the test of reduced motion asks for none.
- D237. The component pages name the recipes that use each part. Seven named a recipe that no longer has it, and 14 named none. The list was compared with the markup.
- D238. `llms.txt` and `llms-full.txt` change because they list the recipes with one line each. The site serves the new ones now and npm gets them with the next version.

### Results

- Different classes of the vocabulary in the recipes: 124 to 146 of 225. Different `data-rl-` attributes: 54 to 63. Placeholders: 9 to 0.
- First time in a recipe: `rl-meter`, `rl-tooltip`, `rl-button-group`, `rl-multiselect`, `rl-inspector`, `rl-icon-grid`, `rl-scroll-row`, `rl-chart-line`, `rl-chart-bar`, `rl-hero-stack`, `rl-release`, `rl-sidebar`, `rl-features`, `rl-addon`, `rl-skeleton`, `rl-spinner`, `rl-float`, `rl-stretched`, `data-rl-reveal`, `data-rl-areas`, `data-rl-surface`, `data-rl-filled`.
- `ristrel check` on the twenty: 0 errors, 0 warnings, 0 lines of CSS.
- New tests: the scripts of the dashboard, the bookings, the inbox, the board, the shop and the settings, and the contrast of what is typed in every field. The last one failed with the letter of `news.html` on an accent band, which axe had passed, and the band was changed.
- `npm test` on the final tree: 1,355 tests, 1,354 pass, 0 fail, 1 skipped. The package installed from its tarball: pass. The recipes alone: 129 of 129.
- Every file of 0.12.0 on the CDN is the one of the repository. No broken link in the site.

### Mistakes of 0.12.0 found here, for the next version

- `data-rl-tint` on `rl-marquee`: in dark the words have almost the color of the ground. The page of the component says that the attribute works there.
- `rl-timeline` in a band with `data-rl-fill="accent"`: the dots have the color of the band.
- `rl-input` in a band with `data-rl-fill="accent"`: the text has the color of the field. It was known; the correction is in `git stash`.
- A band with `data-rl-cut` as the last one of `main` goes over the footer: the space is given to the next sibling and the footer is not one.

### NOT verified

- The twenty pages with the published CDN after the site is updated, in Firefox and in WebKit. The captures and the tests were in Chromium (Edge).
- Screen readers and a real phone.

# Progress: Ristrel 0.12.0, Part 17 (pages written by an AI)

State: written, built and tested in the work tree. Nothing committed, pushed or published. The commands are in PUBLISHING.md.
To resume: "Lee la Parte 17 en docs/internal/PROGRESS.md y PUBLISHING.md; la 0.12.0 esta terminada y falta publicar".

### Decisions

- D220. Version 0.12.0, not 0.11.1. The work adds an attribute to `rl-masonry` and new behavior to `rl-mask` and `rl-bento`, and new checks. By D67 that is a minor release while the major is 0. The extension goes with it, because a test asks for one version everywhere. The icons do not change: 0.3.0.
- D221. The patterns of `llms-full.txt` are files, `docs/patterns/*.html`. `scripts/llms.js` checks each one with `checkHtml` and throws on an error or a warning, so a wrong fragment stops the build. Notes do not stop it. The fragments are apart from `docs/anatomy`, whose list is fixed by its own test and shows only how parts nest.
- D222. The request said that `toastQueue` needs `initApps`. The code says that it does not. The mistake was ours: the description of `rl-toast-queue` in `vocabulary.json` said so. The description is corrected and the pattern says that it needs neither.
- D223. The cap of `ristrel-stage.min.css` goes from 3,560 to 3,800 B gzip. The file is 3,675 B: the photo cell of the bento, the mask on a block, the columns of masonry and the measure of the large title in a hero.
- D224. The photo cell of a bento is chosen by its markup (`rl-media` as the child or as the only child of it), with no new attribute. The pages of the repository were compared with the published 0.11.0, box by box, and none changes. Without a `data-rl-scrim` the text has a dark ground of its own; with one, the one of the author is used.
- D225. Masonry counts one, two and three items in CSS, and not more. A photo is not split between columns, so photos of the same height leave a column empty with four in three columns, and with five, six or nine in four. A rule for five and six was tried and taken out: it changed three pages of the site that were right. The way out is `data-rl-cols`, and it is written in the documentation.
- D226. The number of `data-rl-cols` is read from any element, not only from `rl-grid`. It only sets `--_cols`, which `rl-grid` and `rl-masonry` use.
- D227. Five corrections that the shop needed and the request did not name: the measure of `rl-mega` in a hero, `rl-ratio rl-media` with the shape of the ratio, the title of an `rl-tile` with an upright photo, the ground of an icon button over a photo, and the line numbers of `ristrel check` after a `style` or a `script`. Each has a test that failed before.
- D228. The check of fixed colors is silent with no look, and with one `data-rl-theme` on `html` and no button to change it: there the page has one mode and a fixed color is not lost.
- D229. `shop.html` is the reference. It uses `kinetic`, as `kinetic.html` does: the recipes no longer have one look each since there are more recipes than looks. It has its own script for the bag, with `toastQueue`, because `simulation.js` has a counter and not a list of quantities.
- D230. The test with a model is `docs/internal/ai-smoke.md`. The request named two places; this one is out of the package and next to the other internal notes. It is done by hand and has no results. The prompt was written from the description of the first test, whose exact words were not in the repository.

### Results

- `npm test`, last run on the final tree: 1,349 tests, 1,348 pass, 0 fail, 1 skipped. The package installed from its tarball: pass.
- Browser tests of the package (11 files, 658 tests) in Firefox 162.0.1, WebKit 27.2, Firefox 132.0 and WebKit 18.2: 0 fail in the four; 623, 621, 621 and 619 pass and the rest are skipped.
- The first run of the new tests in Firefox and WebKit had failures of the tests and not of the CSS: a face that is narrower in Firefox, `-0` against `0`, and no `OffscreenCanvas` in WebKit.
- Pages of the repository against the published 0.11.0: 252 pages by width, 18,097 elements, box and colors of each, 0 differences.
- `shop.html`: `ristrel check` 0 errors, 0 warnings, 0 notes, 0 lines of CSS. At 390, 768 and 1280 px, light and dark: axe 0, no error in the console, no sideways scroll, no broken picture.
- Sizes in bytes, and with gzip level 9. `llms-full.txt` 117,163 (29,888) to 139,002 (36,984). `llms.txt` 12,872 (4,077) to 14,149 (4,547). `ristrel-stage.min.css` 13,919 (3,384) to 15,147 (3,675). `ristrel-columns.min.css` 6,972 (928) to 6,763 (946). `ristrel-patterns.min.css` 12,111 (3,114) to 12,353 (3,194). `ristrel-all.min.css` 153,831 (28,046) to 155,092 (28,381). The core does not change.

### NOT verified

- That a model writes a right page with this file. It is the test of `ai-smoke.md`, by hand.
- The addresses of 0.12.0 on the CDN: they exist after publishing.
- The pages of the site in Firefox and WebKit: this time only the tests of the package ran there.
- Screen readers and a real phone.

### Known and not changed

- A hero is as tall as its photo at the width of the window. An upright photo gives a hero taller than the screen. It is written in the documentation; changing it would change published pages.
- `data-rl-fit` measures the band, the page or the text of a hero, not a column of `rl-grid` or `rl-split`.
- The field of a newsletter on an accent band is not readable. The correction is in `git stash`, "Ristrel 0.11.1 en pausa", and is not part of this version.

## After Part 16: the example of the login page, 2026-12-28

- D217. `web/gallery/login-looks.html`: a login page on two bands, in the 14 looks. It is the 62nd example made for the site, 78 in the list, 2 in Looks. The options of its list are compared by a test with the values in `ristrel-themes.css`.

- D218. The same example has only the code of the video: no list of looks, no button for the mode, no script and no mark. `whole: true` in `web/src/gallery-data.js` shows the whole file as its code, with the head, because without `data-rl-look` on `html` a copy would look different. For a wide window the two bands have `data-rl-width="narrow"` and the form is an `rl-grid` of one column in place of an `rl-stack`: the title, the fields and the button share their sides. These three are the only differences with the video. Its kind is now Forms, and it takes the whole line. The address `#login-looks` stays, because the video links to it.

- D219, 2026-12-30. `web/gallery/camp-page.html`: the page of the short that begins as plain HTML, exactly as in the video. The 63rd example made for the site, 79 in the list, 3 in Layout. It is shown whole, like the login page. Its camp and its prices are made up: the card says it, in place of `data-rl-sample`, so the code stays the one of the video. It has a height of its own, because the whole page is about 1900 px high.

# Progress: Ristrel, Part 16 (the Examples page with 0.11.0, only the site)

State: done and verified, 2026-12-26; what is left is to publish the site. Nothing committed, pushed or published: the owner does it with the commands of the final report.
To resume, say: "Lee docs/internal/PROGRESS.md y continua la Parte 16 desde lo que figura como pendiente".

### How the page is made (step 0)

- `npm run site` runs `web/src/build.js`, which writes `web/dist`. The body of the page comes from `examplesBody()` in `web/src/gallery.js`.
- The first 16 examples are the files of `packages/ristrel/examples`. They are placed in the page itself: `web/src/snippets.js` puts a prefix before their ids and drops their scripts, and `web/src/site.js` calls `init` once.
- The filters are buttons with `data-filter`, made from the kind of each example; `site.js` hides the cards of the other kinds.
- "View code" is a `details` with `codeBlock()` of `web/src/blocks.js`; its Copy button is served by `site.js`.
- The search (Ctrl K) reads `assets/search.json`, which `build.js` writes from the contents of every page. An entry takes extra words in `keywords`.
- The page loaded no optional module besides `init`. `lib/behavior` is copied whole, so `apps.js` and `motion.js` were already served: each new example imports what it needs in its own frame.

### What changed

- `web/gallery/`: 61 new examples, each a whole page. `web/src/gallery-data.js`: kind, text, keys and height of the 77, in the order of the page.
- `gallery.js` counts the examples, reads the title of each from its file and works out the "Needs" line from the class names, the attributes and the imports.
- `site.js` gives each frame the height of its content, between 14 and 48 rem, or the one its entry says.
- `web/tests/examples.test.js`: 31 tests of the files, the page and the use of each example.

### Decisions

- D204. The new examples run in a frame with `loading="lazy"`. A shortcut on the document, a look on `html`, ids that repeat and motion that follows the scroll need a page of their own. The 16 of before stay as they were, inside the page. The height of the frame is set by `site.js`: no CSS was added.
- D205. Six photos of the list were changed. All 19 answered 200, but these show a brand or a person: 1695668548342 (audio maker and a logo), 1783419752280 (server maker), 1620188467120 (brand on the plates), 1599058917212 (a person that can be recognised, and a brand), 1541534741688 (a person and a brand), 1521805103424 (brand on the plate). In their place: 1544197150-b99a580bb7a8, 1551703599-6b3e8379aa8c, 1590487988256-9ed24133863e, 1638536532686-d610adfc8e5c, 1591291621164-2c6367723315 and 1544033527-b192daee1f5b, each requested and looked at in full size.
- D206. `ristrel check` warns of each photo from another site (57 warnings, code `remote-image`). They are expected and left as they are; any other warning fails the test. The page says that the photos are from Unsplash, only for the demonstration, and the footer that the browser asks Unsplash for them.
- D207. No "Copy link" button. The only one in the site is that of the theme builder, which copies a theme and not a place of a page. The title of each example is a link to its own anchor.
- D208. The look and the mode of "The five looks of 0.11.0" change `data-rl-look` and `data-rl-theme` on the `html` of the frame, as a page would. The rest of the site does not change.
- D209. The reading progress runs in its frame, so it has its own bar and follows its own scroll. The request asked to use the bar of the site, which has none on this page.
- D210. The utilities by size (`rl-sm-*`, `rl-md-*`, `rl-lg-*`) are shown as markup, command and result. The classes are not in the published files, so live markup would draw nothing and `check` would warn. A test runs the command and compares its output with the text.
- D211. The example of avatars and empty state of the package cannot change without touching `packages/`. The wider one, with photos, is a new example.
- D212. `sitemap.xml` has the page of examples. The 61 pages of the frames are left out, as the demos of the documentation are.
- D213. "Needs" lists every file that styles something in the example, not only the one of its component. `ristrel-all.min.css` holds them all, and the page says so.
- D214. The tests answer the requests to `images.unsplash.com` with a drawing of the size of the photo, so they do not depend on another site. One test blocks them. The addresses were requested apart, one by one.
- D215. The photos over which there is text keep it dark in both modes with `data-rl-theme="light"` on the band of the hero: orange paper needs dark letters by day and by night.

- D216. `web/tests/next.test.js` opens the examples without photos with the rules of every page. Those with photos ask Unsplash for them, which that test forbids, so `examples.test.js` opens them. A region that scrolls sideways has to show a hint there: for `rl-hscroll`, `rl-kanban` and the tabs it is the next block cut at the edge, which the test measures, or a line of text named by `aria-describedby`. The test found that at 1280 px the third block of `rl-hscroll` was just out of sight, so both examples with it have that line. The focus and the name are asked of all of them, as before.

### Results

- 77 examples, counted from the list: Apps 13, Stage 10, Motion 6, Looks 1, Images 14, Icons 12, Overlays 6, Navigation 6, Content 2, Feedback 2, Forms 2, Layout 2, Tables 1. 61 are new.
- `ristrel check` on the 61: 0 errors, 57 warnings, all of them `remote-image`.
- Tests of the site in Edge: 220, 220 pass. The library and the extension: 1067, 1065 pass, 0 fail, 2 skipped.
- The 61 pages at 390, 768 and 1280 px, light and dark: 0 findings of axe, no sideways scroll, no console error.
- 41 addresses of 19 photos: 41 answered 200. With `images.unsplash.com` blocked every box keeps its size and every alt is there.
- Contrast of the icons, lowest: 4.93 to 1 in light, 7.78 in dark. Over the real photo with the dark scrim, against the least favorable pixel: 10.82 in both.
- Broken links and anchors in the site: 0. The page weighs 48.9 kB gzip.
- `packages/` and `dist/` have no change in `git status`.

### NOT verified

- The licence of each photo. The pages of unsplash.com answer an automated browser with a check for robots. What is known: each is served from `images.unsplash.com` and not from `plus.unsplash.com`.
- Any screen reader. The names, roles and focus were checked with axe and with the keyboard.
- The new examples in Firefox and WebKit: they were tried in Edge (Chromium). The components they use have their own tests in the three engines from Part 14.
- A real phone: the widths were emulated.

---

# Progress: Ristrel 0.11.0, Part 14 (agencies, motion, complex apps)

State: every phase is done and verified on 2026-12-25; what is left is to publish. Nothing committed, pushed or published: in this part the commit is made by the owner with the commands of the final report and of `PUBLISHING.md`.
To resume, say: "Lee docs/internal/PROGRESS.md y continua la Parte 14 desde lo que figura como pendiente".

- Phase 0, audit: done. The six references are in `docs/internal/refs/` with NOTAS.md; none is missing.
- Phase 1, composition and looks: done. `ristrel-stage.min.css`, five looks, three ratios, three font tokens.
- Phase 2, motion: done. `ristrel-motion-scroll.min.css`, `behavior/motion.js`, `docs/site/external-canvas.md`.
- Phase 3, applications: done. `ristrel-apps.min.css`, `ristrel-content.min.css`, `behavior/apps.js` and its modules, methods.
- Phase 4, recipes: done. Six and the case study that Studio links to.
- Phase 5, site, docs and extension: done.
- Phase 6, verification: results below.

Decisions: D167 to D201 in `docs/internal/DECISIONS.md`, each with the reference it comes from.

### Results

- `npm test` in Edge (Chromium): 1249 tests, 1248 pass, 0 fail, 1 skipped, and the package installed from its tarball.
- WebKit 27.2, all the browser tests: 759, 721 pass, 0 fail, 38 skipped. WebKit 18.2: 719 pass, 0 fail, 40 skipped.
- Firefox 162.0.1, all the browser tests before the correction of the message queue: 758, 722 pass, 0 fail, 36 skipped. Firefox 132.0 in the same run: 716 pass, 4 fail, 38 skipped. The four are resolved (D200, D201 and a test that clicked a block still entering).
- After the correction, the tests of applications, recipes and site in Firefox 162.0.1 and 132.0: 315 in each, 292 pass, 0 fail, 23 skipped. The rest of the files were not repeated in Firefox.
- A run of WebKit 27.2 next to Firefox stopped answering, its browser gone. Alone it ended in 31 minutes. The cause is not known.
- Extension: 90 tests pass, 0 fail, and the checks inside a real VS Code pass. `ristrel-0.11.0.vsix`: 27 files, 99.09 KB.
- `npm pack --dry-run`: core 0.11.0, 117 files, 195.7 kB, 864.1 kB unpacked. Icons 0.3.0 have no change.
- 19 recipe pages read, 0 problems. 124 pages in the site, no broken links.

### Performance of the recipes with motion

`node benchmarks/compare/motion.js`, results in `benchmarks/results/motion.json`: Studio, its case study, Kinetic and Scrollstory, at 390 and 1280 px, with the processor at full speed and slowed four times. Read from the start to the end with the wheel: cumulative layout shift 0.0001 at most, no task over 50 ms while reading, and one of 62 to 64 ms in the load of Kinetic with the processor slowed.

### Sizes, gzip level 9, bytes

| File | 0.10.0 | 0.11.0 | Change |
|---|---:|---:|---:|
| `behavior/apps.js` | - | 393 | new |
| `behavior/carousel.js` | 1328 | 1371 | +43 |
| `behavior/collapse.js` | 598 | 672 | +74 |
| `behavior/combobox.js` | - | 2756 | new |
| `behavior/command.js` | - | 1703 | new |
| `behavior/datagrid.js` | - | 3418 | new |
| `behavior/datepicker.js` | - | 3067 | new |
| `behavior/dismiss.js` | 596 | 596 | 0 |
| `behavior/emit.js` | 203 | 368 | +165 |
| `behavior/events.js` | 690 | 690 | 0 |
| `behavior/index.js` | 385 | 397 | +12 |
| `behavior/invokers.js` | 455 | 455 | 0 |
| `behavior/kanban.js` | - | 2275 | new |
| `behavior/menu.js` | 852 | 852 | 0 |
| `behavior/methods.js` | - | 552 | new |
| `behavior/motion.js` | - | 3432 | new |
| `behavior/parts.js` | - | 1351 | new |
| `behavior/scroll.js` | 492 | 492 | 0 |
| `behavior/splitpane.js` | - | 1362 | new |
| `behavior/spy.js` | 1319 | 1319 | 0 |
| `behavior/stepper.js` | - | 1446 | new |
| `behavior/tabs.js` | 1155 | 1329 | +174 |
| `behavior/theme.js` | 834 | 897 | +63 |
| `behavior/toast.js` | 475 | 482 | +7 |
| `behavior/toastqueue.js` | - | 1320 | new |
| `behavior/tooltip.js` | 807 | 807 | 0 |
| `behavior/tree.js` | - | 1978 | new |
| `behavior/validation.js` | 1277 | 1355 | +78 |
| `dist/behavior.cjs` | 7501 | 8283 | +782 |
| `dist/ristrel-all.min.css` | 20776 | 28046 | +7270 |
| `dist/ristrel-apps.min.css` | - | 2952 | new |
| `dist/ristrel-columns.min.css` | 933 | 928 | -5 |
| `dist/ristrel-content.min.css` | - | 950 | new |
| `dist/ristrel-extras.min.css` | 802 | 795 | -7 |
| `dist/ristrel-interactive.min.css` | 2344 | 2326 | -18 |
| `dist/ristrel-labels.min.css` | 1429 | 1429 | 0 |
| `dist/ristrel-motion-scroll.min.css` | - | 1179 | new |
| `dist/ristrel-motion.min.css` | 786 | 782 | -4 |
| `dist/ristrel-overlay.min.css` | 1056 | 1065 | +9 |
| `dist/ristrel-patterns.min.css` | 3128 | 3114 | -14 |
| `dist/ristrel-primitives.min.css` | 1529 | 1672 | +143 |
| `dist/ristrel-screens.min.css` | 3115 | 3101 | -14 |
| `dist/ristrel-stage.min.css` | - | 3384 | new |
| `dist/ristrel-surfaces.min.css` | 520 | 520 | 0 |
| `dist/ristrel-themes.min.css` | 2759 | 4029 | +1270 |
| `dist/ristrel-utilities.min.css` | 775 | 775 | 0 |
| `dist/ristrel.min.css` | 7136 | 7119 | -17 |

### Not verified

- Screen readers, physical phones and touch screens, Safari on Apple hardware.
- The CDN, npmjs.com, the Marketplace and the published site for this version: it is not published.
- Forced colors outside Chromium.
- Motion on slow graphics hardware: the processor was slowed, the graphics card was not. Long tasks and layout shift are measured in Chromium only.
- The looks with the fonts of macOS and Linux.
- The dragging of cards with a finger. The menu and the keyboard do the same.

### Inventory before Part 14 (do not write again)

- Layout: `rl-page`, `rl-band` (size, fill, width), `rl-stack`, `rl-row`, `rl-grid` with `data-rl-cols`, `data-rl-span`, `data-rl-start`, `data-rl-rows` and `data-rl-order`, `rl-sidebar`, `rl-section`, `rl-split`, `rl-shell`, `rl-docs-layout`, `rl-scroll-row`.
- Motion: `data-rl-hover`, `-transition`, `-enter` (with stagger on load), `-reveal` (rise, fade, scale on scroll), entry of dialogs, popovers and toasts.
- Looks: 8 and classic. Behavior: 14 modules, events `rl:open`, `rl:close`, `rl:change`, no methods. `toast()` shows one at a time.
- Base sizes, gzip level 9: `docs/internal/sizes-0.10.0.json`. Core 7136 B, all 20776 B, so all may reach 28047 B (35 percent).

# Progress: Ristrel 0.9.0 (icons, light and dark, effects, responsive)

State: ready to publish, committed locally and not pushed. To resume, say: "Lee docs/internal/PROGRESS.md: la 0.9.0 esta lista; comprueba lo publicado con scripts/verify-published.js".

- `npm test`: 1,010 tests, 1,009 pass, 1 skipped, and the package tests pass. Firefox and WebKit, current: 539 tests, 515 pass, 24 skipped each. WebKit older: 513 pass, 26 skipped. Firefox 132: 512 pass, 26 skipped, 1 failed: the test turned the wheel once, and that version moves one window for each event. The test was fixed and the recipes file run again there.
- Not verified: screen readers, physical phones, Safari on Apple hardware, the published CDN and site.

- Package: menu and theme buttons as icons, `rl-icon`, `rl-icon-button`, `data-rl-hover`, `-transition`, `-enter`, `-reveal`, `initTheme`, `data-rl-spy` in a header, `--rl-gutter`. Decisions D144 to D153.
- Recipes: `docs/recipes/theme.js`, the button beside "All recipes", icons, the navigation marks the section being read.
- Site: icons, six parts on the home, light and dark pictures of the recipes, previews that stay in their frame, changelog without its lead, no manual scripts on the accessibility page, the side navigation in the menu under 56rem.
- Tests: `tests/icons-motion.test.js`, `web/tests/polish.test.js` and two in `tests/recipes.test.js`.

# Progress: Ristrel 0.8.0 (whole pages without own CSS)

To resume, say: "Lee docs/internal/PROGRESS.md y continua la Parte 12 desde la Fase 5".

- Phase 0, audit: done. `docs/internal/AUDIT-0.8.md`, with the same landing measured before and after.
- Phase 1, package: done. Columns by size, navigation written once, tooltip, carousel, steps, button group, close button, dialog parts, switch, seven new parts of the behavior with events.
- Phase 2, recipes: done. Twelve pages rewritten, all from the CDN address of 0.8.0, checked by `scripts/recipes-check.mjs`.
- Phase 3, site: done. Home with a real page, footer of four columns, margin and empty state of Icons, examples in boxes that are containers. The 231 icons were drawn and looked at one by one in a sheet: all inside the 24 by 24 grid. `star` and `star-filled` share a path and differ in the fill.
- Phase 4, README, npm, repository and extension: done.
- Phase 5, gate: results below.

Decisions: D114 to D143 in `docs/internal/DECISIONS.md`.

### Gate

- `npm test`, with `test:package`: 981 tests, 980 pass, 1 skipped (a case for one engine only).
- `npm run test:engines`: Firefox 162.0.1 and 132.0, WebKit 27.2 and 18.2, all pass.
- `node scripts/recipes-check.mjs`: 12 recipes, 0 problems. `npm run links -w web`: no broken links.
- `npm run vscode:test`: 87 pass. `npm run vscode:host`: 12 checks in a real Visual Studio Code, all pass.

### Not verified

- The CDN serves 0.8.0 only after the publication. Until then the recipes and the page of the README were tried with the local build in the place of the CDN. `node scripts/recipes-check.mjs --published` compares them.
- Screen readers, physical phones, Safari on Apple hardware.
- Forced colors outside Chromium.
- How the README looks on npmjs.com and on the Marketplace, and the badges, which need the network.
- The social image as the social networks show it.
- That a reader finds the pages better than the same pages made with another library: only weight, markup and geometry were measured, on one landing.

# Progress: Ristrel 0.7.0 (visual direction)

To resume, say: "Lee docs/internal/PROGRESS.md y continua la Parte 11 desde la fase B".

## FASE A COMPLETA (package)
`node --test tests/*.test.js vscode/tests/*.test.js`: 682 tests, 680 pass, 0 fail, 2 skipped. `npm run test:package`: pass. Five or six tests of `web/tests/next.test.js` fail because they describe the old site and its own stylesheet; phase B replaces both, so the gate was taken on the package and that is the one deviation from A7.

Weights, gzip level 9, bytes:

| File | 0.6.0 | 0.7.0 | Cap |
|---|---:|---:|---:|
| ristrel.min.css (core) | 6,046 | 6,879 | 6,600 target, 7,100 (D83) |
| patterns | 2,111 | 2,118 | 2,500 |
| themes (8 looks and classic) | 1,785 | 2,759 | 3,072 |
| screens | - | 2,327 | 3,072 |
| motion | - | 327 | 900 |
| ristrel-all.min.css | 12,210 | 15,758 | - |
| npm tarball | 77,812 (38 files) | 99,400 (51 files) | +45 KB for examples; they add 2,128 |

## Phase B (site): in progress

# Progress: Ristrel 0.5.0 (patterns for AI-built sites)

Read this first when resuming. Source of the task: the master prompt (parts 0 to 6), run in the order of blocks A, B, C.
Rules: no push, no publish, no emojis, no CI, one final report after block C, commits local only.

## Block A: parts 0, 1, 2 (ships as 0.4.2)
- Part 0: done. `diagnosis/ai-store/REPORT.md` (H1 to H8), `render.mjs`, `harness.mjs`, `vocab-check.mjs`, `width-control.mjs`. Captures are in `diagnosis/ai-store/captures/` and are not committed (ignored).
- Part 1: done. `scripts/files.js` (table of files, `cdnProblems`), table written by `scripts/build.js` into both READMEs and `docs/getting-started.md`, Installation page section, "Load:" line on the optional component pages, `dist/ristrel-all.min.css` (D58).
- Part 2: done. Fix for the collapse (D59, `inline-size: 100%` on page, band, form), `tests/nesting.test.js` (fourteen nestings and the width control, run in the four engines through `scripts/test-engines.js`), `data-rl-justify` (D60), Layout guide (Pages and bands, width of a child of a stack).
- Version: 0.4.2 (core only). Icons and the extension are not bumped. `vscode/data/ristrel.json` has the new data (the 0.4.0 extension does not know `data-rl-justify` and `ristrel-all`).
- Open at the end of block A: screenshots regenerated, full `npm test`, engine matrix, local commit.

## Block B: parts 3, 4, 5: in progress
### Part 3.1 budget table (written before the CSS; confirm or discard each)
| Pattern | Est. gzip | Variables (--rl-*) | Decision |
|---|---:|---|---|
| a. header (rl-header, rl-brand) | 330 | header-height, header-gap, header-bg, header-line, header-layer, header-nav-margin, brand-size, brand-weight, brand-tracking, brand-case | keep |
| b. mobile menu (rl-menu-button + rl-dialog start) | 180 | data-rl-collapse small / large (a media condition cannot read a variable: attribute instead) | keep, no JS: invokers |
| c. hero (rl-hero on rl-media) | 150 | hero-height, hero-align, hero-measure, scrim-strength (exists), data-rl-justify | keep |
| d. card (rl-card) | 380 | card-bg, card-border, card-radius, card-padding, card-lift, zoom, data-rl-hover lift or zoom | keep |
| e. tile (rl-tile on rl-media) | 120 | tile-ratio, tile-size, zoom | keep |
| f. toolbar (rl-toolbar) | 120 | toolbar-gap, toolbar-search; rl-pill and rl-group are reused | keep |
| g. split (rl-split) | 220 | split-min, split-bg, split-height, split-padding, data-rl-order | keep |
| h. features (rl-features) | 110 | features-min, features-align | keep |
| i. subscription | 0 | rl-group + data-rl-justify (documented) | no new CSS |
| j. footer (rl-footer) | 90 | footer-min | keep |
| k. cart panel | 0 | rl-dialog data-rl-side end (documented) | no new CSS |
| l. placeholder (rl-placeholder) | 140 | placeholder-tint | keep |
Estimated total 1,500 B gzip against the cap of 2,500 B. First measurement of the prototype: 1,485 B.

## Block C: part 6 (version 0.5.0): pending

## Measurements so far
- Core gzip: 5,893 B -> 5,897 B (+4). primitives 1,135 -> 1,198 (collapse fix +6, justify +57). all-in-one 9,739 B vs 11,460 B for the six files.
- Nesting fixtures before the fix: 6 of 12 failed (page in band, page in page, page in stack, page in grid cell, page in row, band in row); form in row and form in grid cell failed before it too. After: 14 of 14.
- Default `justify-self: start` for stack buttons would change 1 existing button (Hill Mill menu panel, 303 px to 75 px); the attribute changes none.

## Part 8 (added mid-run): v4 and defects D1 to D9
- v4 files (diagnosis/ai-store/v4-ia-externa.html, v4-shots/) were NOT in the repo when this part arrived. Everything in 8.0 that needs the file (line counts, link check, class and attribute audit, own-CSS table, why v4 beats v2/v3 with evidence, baseline captures at 360/600/736/1024/1280 in diagnosis/reference/) is NO verificado until the file is there. Work continues from the observations of the message.
- D1 to D9 are folded into block B together with the patterns (card grid, catalog mobile, placeholder, hero in two columns, footer, link color on dark bands, card rhythm, dark surface contrast, newsletter width, display scale).
- Weight caps in force: core <= 6,600 B gzip, patterns <= 2,500 B gzip. If D1 to D8 do not fit, report the shortfall with the measurement and propose the new cap; do not raise it silently.
- Block A engine matrix (Edge full npm test earlier; Firefox 162.0.1: 388 pass, 0 fail; WebKit 27.2: 388 pass, 0 fail; Firefox 132.0: 386 pass, 0 fail; WebKit 18.2: 386 pass, 0 fail). Run on commit 0b16468.
- Unexplained: on a cold first load of docs/recipes/agency.html in Edge, the submit button of the contact form had a background-color transition running (axe read white on #f0f0f0); not reproducible on later loads. tests/recipes.test.js waits for animations before axe. Not root-caused; listed as NO verificado.

## Block B progress (patterns, D1 to D9, vocabulary, check)
- Done and tested: `css/patterns.css` (1,8xx to 2,0xx B gzip; cap 2,500), tests/patterns.test.js, tests/recipes.test.js, docs/recipes (store, agency, saas, blog; each its own look, 0 lines of own CSS), docs/components/patterns.md and docs/examples/patterns.html, `scripts/llms.js` (llms.txt, llms-full.txt, AGENTS.md generated), tests/vocabulary.test.js, `packages/ristrel/cli/check.js` and tests/check.test.js, web/scripts/freedom.js (design freedom), `group` minimum width (D8, core +14 B gzip).
- D1: a catalog (rl-catalog) with a count-aware column rule; data-rl-orphan="span" did not cover it (it only handles two columns on a phone). Measured: 2 to 13 cards at 360, 390, 600, 736, 1024, 1280: no lone card in the last row.
- D2: header with menu (keyboard open/close, 44 px), tiles that scroll on a phone, catalog in two columns on a phone with the picture under 300 px; touch size 44 px.
- D3: rl-placeholder (tonal, theme colors, light and dark); hero as rl-split; hero default height 56vh (was a variable of 70vh in the first prototype).
- D4: footer: one column under 36rem, brand row plus up to three link blocks to 56rem, brand column plus links from 56rem; counts 2, 3 and 4 tested at six widths.
- D5: the footer links take the text color; accent on ground, plane and raised measured in all 8 looks, light and dark: minimum 6.57:1 (after D7), AA is 4.5.
- D6: price and button in one rl-stack with data-rl-anchor="end": same top for the price and same bottom for the button in a row with and without rating (test).
- D7: raised on plane was 1.05 to 1.08 in seven looks; planes adjusted so every look and mode is at least 1.10 (tokens/themes.json; test surfaceFailures). The accent on the new planes: minimum 6.57:1.
- D8: rl-group min-inline-size min(100%, 24rem) (--rl-group-min).
- D9: no change. rl-display at 1280 is 80 px (5rem cap) and the hero 36rem (576 px) maximum: 14% of the height; the first prototype (hero 70vh at 900) was the empty look; with the 56vh default the headline fills the box. No before/after capture justified a change of rl-display.
- Design freedom (web/scripts/freedom.js, docs/internal/FREEDOM.md): looks differ by 46.6 to 70.5% of pixels, three sets of variables on one look by 13.8 to 50.6%.
- Open: Part 5 (blind test with fresh agents), site pages (Patterns, Recipes, AI guide, Installation and home links), version 0.5.0, extension data, changelog, final report. Weights now: core 5,911 B (cap 6,600), patterns about 2,0xx B (cap 2,500).

## Part 5: blind test (six pages, fresh agents, no repository access)
Measured with tests/ai-brief/measure.mjs after fixing the library (see "found"). All six: 0 files not found, 0 unknown names, 0 collapsed text, 0 axe serious or critical (1280 and 390), 0 text over a picture under 4.5:1, no overflow at 390 and 360.
| Page | Own CSS lines | CSS loaded, gzip |
|---|---:|---:|
| A store, strict | 0 | 11,150 B |
| A store, flexible | 9 | 11,529 B |
| B agency, strict | 0 | 11,150 B |
| B agency, flexible | 4 | 11,307 B |
| C SaaS, strict | 0 | 11,150 B |
| C SaaS, flexible | 5 | 11,424 B |
Found by the test, before the fixes: (1) both store pages overflowed 42 px at 390 (a header with a Search link, a Cart button and a Menu button); fixed in patterns.css (the header wraps under 30rem) with a test; (2) the first text-over-picture probe reported a badge and a tile as low contrast: the probe, not the library (it sampled a border and a button edge); (3) the newsletter group in the store pages is tiny because the agent put it in an rl-form, whose label column is narrow; documented in the equivalence table instead of changed in CSS (not fixed in the library: NO verificado that a wider default would be right).
Gaps the agents reported in the documentation: no markup example of a header with search/cart count, of a label over a card picture, of rl-footer link lists with headings, of rl-toolbar children, of rl-tile with overlay; pricing has no pattern; it is not said whether behavior/index.js is needed for command/commandfor (all four that used the menu loaded it); rl-accordion on a wrapper or on each details is ambiguous; the recipes were not in the kit, so no agent could copy one. These are documentation gaps, not fixed in this pass, listed in the final report.
Visual check (12 points): looked at 2 of 30 captures (store strict 1280 light, SaaS strict 390 dark): structure sound, no overlap; the store's newsletter box is tiny (item: forms); the other 28 captures were not viewed (NO verificado). Comparison against v1 not made: the v1 file is a different kind of artifact (image-heavy, own CSS) and the same metrics were not run on it in this block.

### Review of the blind-test captures and comparison with v1
Looked at 24 of the 30 captures (1280 light and dark, 390 light and dark of each of the six pages, as contact sheets). The six 360 px captures were not looked at (the overflow probe found no overflow at 360). Findings, with the state after the fixes of this block:
1. The newsletter box was tiny in both store pages (a 38 px stack at 390). Root cause found: `.rl-center` (margin auto, max width) shrink-wrapped inside a band and, as the form is a size container, its content width was 0. Fixed in primitives.css (`inline-size: 100%`), with a test; the subscription field is now 512 px at 1280 and the full width at 390.
2. A long e-mail address in a footer column was broken mid-word at 1280. The footer now uses `overflow-wrap: normal` from 36rem, so an address overflows into the gap instead (a test counts the lines of the link at 1280, 1024 and 736).
3. A card without a label has its title higher than its neighbors in the same row (the store pages): D6 is only solved when every card has the same rows. Not fixed; it needs a reserved meta row and is listed in the final report.
4. A badge used as an eyebrow in a stack stretches to a full-width bar in one page (agent did not use data-rl-justify="start"); the documentation says it, the agent did not read it.
5. A hero with `rl-center` leaves its text left-aligned next to a centered badge: `rl-center` centers the box, not the text; a documentation point, not a CSS defect.
6. No overlap, no clipped text, no broken contrast seen in the other captures; tiles scroll sideways on a phone as designed; cards are two columns on a phone; the dark mode keeps surface separation.
v1 (diagnosis/ai-store/v1-custom-css.html) with the same metrics, against the current library: 821 lines of own CSS, 1 unknown name (data-rl-look="nova-boutique"), 4 axe serious, 0 collapse, no overflow at 390 and 360, 9,465 B gzip loaded. The corrected v2 and v3 (v2b, v3b): v2b 0 own lines, 0 unknown names, 0 axe, 11,497 B; v3b 92 own lines, 8 warnings (nesting), 0 axe, 12,136 B. The six new pages: 0 to 9 own lines, 0 unknown names, 0 axe, 0 warnings. v1 is a different artifact (it was written with its own CSS and remote photos), so the comparison is of metrics, not of design quality.

### Transition on first load (cold start): not resolved, NO verificado
What it is: in about half of the cold starts of a new browser process, the solid submit button of docs/recipes/agency.html (below the fold, in a band with data-rl-fill="plane") runs a background-color transition from rgb(240, 240, 240) (the value of --rl-plane, which is also the hover and the disabled background of rl-button) to the accent, 100 to 1,200 ms after navigation. Tested: it is the same without the behavior script, without data-rl-look, with and without a viewport option; getComputedStyle at DOMContentLoaded already returns 240; the button is neither :hover nor :disabled nor :active at that moment; prefers-reduced-motion: reduce removes it (the library's own rule), so it is not seen by those users. Not found: what makes the first computed style the plane color. It is harmless to see (one button, 150 ms) but it made the axe contrast check flaky; the recipes test waits for the animations to finish. Not fixed.

## Block C
- Full `npm test` (Edge, after the fixes of the blind test): 609 tests, 608 pass, 0 fail, 1 skipped. After the last test-only edits: tests/*.test.js 383 tests, 381 pass, 0 fail, 2 skipped; screenshots current.
- Four-engine matrix (scripts/test-engines.js, with patterns and recipes tests added): Firefox 162.0.1 430 tests, 419 pass, 0 fail, 11 skipped; WebKit 27.2 430, 419, 0, 11; Firefox 132.0 and WebKit 18.2: 1 failure each, in my own menu test (it imported the behavior module from another origin and raced it). Fixed the test (same-origin page, wait for the module, wait for the native close) and reran patterns and recipes on the four engines: 27 of 27 in each, patterns 3 of 3 times in WebKit 18.2. The whole matrix was not rerun after that test-only edit: the other tests did not change.
- Packages: `npm pack --dry-run` core 0.5.0, 34 files, 66,460 B packed (68 KB tarball), 286,599 B unpacked: README, LICENSE, CHANGELOG, behavior/, cli/ (check.js, ristrel.js, utilities.js), dist/ (all css and min css, behavior.cjs, css.d.ts), llms.txt, llms-full.txt, package.json, tokens/tokens.json. No diagnosis/, docs/internal/, tests/, .env or captures. The extracted tarball runs `ristrel check` (0 errors on a recipe). Icons package: no change since 0.2.0 (git log shows its last commit is 0.4.1's), not republished.
- URLs: 68 jsDelivr addresses in README, package README, getting-started, llms.txt, llms-full.txt and AGENTS.md checked against the packed file list at 0.5.0 (min and not min): 0 problems.
- Weights (gzip level 9, read from dist/): core 5,911 B (cap 6,600; 0.4.2 was 5,897), primitives 1,200, labels 1,094, surfaces 528, overlay 989 (cap 1,000), patterns 2,082 (cap 2,500), themes 1,755 (cap 3,072), utilities 141, behavior module 239, ristrel-all 11,138 (the six files separately: 11,138 plus the layer lines).

## Part 9

Decisions are D67 to D80 in DECISIONS.md. Summary of what was done and measured.

### Weights (gzip level 9, read from dist/ and behavior/)
- core 6,046 B (cap 6,600; was 5,919 before Part 9: +127 B for the grid options); extras 818 (cap 900); patterns 2,111 (cap 2,500); overlay 1,015 (the file cap of Part 8 was 1,000: see below); primitives 1,228; labels 1,114; surfaces 552; themes 1,785 (cap 3 KB); utilities 806 (cap 1,200); all.min 12,210 (core, the eight optional files and the static utilities).
- Overlay is 15 B above 1,000: the part-9 cap list says "overlay <= 1,000". The overflow comes from the scroll row focus rule. Recorded, not trimmed: removing the rule would break keyboard scrolling of the tile row (tested). NO verificado whether a different rule gets under 1,000.
- Behavior (all modules, benchmark): 4,892 B raw, 1,940 B gzip. Recipe scripts: motion.js 1,404 B gzip (cap 1,500), simulation.js 1,656 B gzip (loads motion.js).
- Blind-test finding fixed: `rl-visually-hidden` had no inline-start inset and widened the page by 28 px when it sat inside a scroll region (dashboard blind page overflowed at 390 and 360). It now has `inset-inline-start: 0`. Utilities file 775 -> 806 B.

### Recipes (12), measured on a 390x844 phone emulation, processor slowed 4x, scrolled to the end (scripts/measure-pages.mjs, benchmarks/results/pages.json)
| page | LCP | CLS load/scroll | blocking | requests | transfer | errors |
|---|---|---|---|---|---|---|
| home | 300 ms | 0/0 | 0 ms | 20 | 138 KB | 0 |
| agency | 380 ms | 0/0 | 0 ms | 14 | 141 KB | 0 |
| blog | 280 ms | 0/0 | 0 ms | 15 | 387 KB | 0 |
| conference | 268 ms | 0/0 | 0 ms | 14 | 140 KB | 0 |
| cooking | 280 ms | 0/0 | 0 ms | 15 | 316 KB | 0 |
| courses | 252 ms | 0/0 | 0 ms | 15 | 220 KB | 0 |
| dashboard | 264 ms | 0/0 | 0 ms | 10 | 21 KB | 0 |
| hosting | 280 ms | 0/0 | 0 ms | 15 | 244 KB | 0 |
| news | 212 ms | 0/0 | 0 ms | 15 | 224 KB | 0 |
| restaurant | 284 ms | 0/0 | 0 ms | 15 | 316 KB | 0 |
| saas | 280 ms | 0/0 | 0 ms | 11 | 50 KB | 0 |
| settings | 208 ms | 0/0 | 0 ms | 10 | 21 KB | 0 |
| store | 288 ms | 0/0 | 0 ms | 19 | 490 KB | 0 |
All under 500 KB (tests/recipes.test.js checks it). Before the `sizes` fix store was 831 KB and blog 649 KB: the picture tiles and card pictures declared 100vw/50vw and the browser fetched the 800 px copy; `sizes` now matches the layout and the two largest masters were recompressed (quality 0.6). Times are from a local server: they show blocking and layout shift, not network latency. LCP on real networks: NO verificado.

### Photographs
66 webp files (33 masters and 33 640 px copies) in docs/photos, 66 rows in ASSETS.md with author, license, source, date and SHA-256; JPEG masters deleted. AVIF not produced (NO verificado: no encoder checked). None of the photographs or recipes is in the npm tarball (tests/package-contents.test.js; `npm pack --dry-run`: 38 files, 77,812 B packed).

### Blind test 2 (two new briefs, agent with only llms.txt and the recipes)
- Hosting: 6 uses of invented `rl-*` hook classes (rl-price-month, rl-price-year); 0 collapsed, axe 0, no overflow, 0 own CSS lines, CSS 12,228 B.
- Dashboard: check 0/0 (before), axe serious 4 (a button with aria-label "Account menu" holding the initials "AM": label-content-name-mismatch), overflow at 390/360 (traced to rl-visually-hidden, not to the table, which was in a labelled region), 0 own CSS.
- The six earlier pages: 0 own CSS lines (strict store), axe 0, no overflow. So the two new pages are not as clean: unknown class names and one axe rule. Changes made: `check` already flags unknown classes; a new warning `table-region` (a table outside role=region); the llms files now say a hook for script takes no `rl-` prefix, a table goes in a labelled region and a button holding only initials keeps visible text in its aria-label; rl-table description in the vocabulary says so. Not re-run with a new agent: NO verificado that the notes remove the errors.
- Gaps the agents reported and what was done: billing switch, hide-side-nav-on-phone and examples for toolbar, list group and avatar are covered by the dashboard, settings and hosting recipes (linked from llms.txt); a dedicated guide page for each was not written (limitation).

### Utilities (9.4)
Short documented list (static file, 806 B gzip). The strict store of the earlier blind test with the flexible variant's 9 own CSS lines now needs 0 lines when the utilities file is added (tests/utilities-proof.test.js: check clean, axe 0, no overflow, CSS 12,228 B vs 12,607 B).

### Version desync 0.4.1 / 0.5.0 (9.7)
The generated pages of gh-pages (commit "Publish Ristrel 0.5.0") name 0.5.0 on home and Installation. The 0.4.1 reading came from a cached copy of the live server. NO verificado on the live server. tests/versions.test.js now fails if any page, README, snippet, changelog, extension data or AI file names another version.

### Compatibility (9.8)
tests/support.test.js: command/commandfor native or fallback per engine, RTL of the eight looks on store, restaurant and dashboard at 360 and 1280, print, forced colors (Chromium only), focus, reduced motion. The feature table is written to benchmarks/results/support.json and shown in Browser support. Four-engine matrix: see Block C below for the final run.

### Tooltip (9.5)
Not shipped: a CSS-only tooltip cannot be dismissed with Escape nor reached by touch, and the popover route duplicates `rl-popover`. Documented as unsupported (D70).

### NO verificado
Live-server cache; AVIF; LCP on real networks; Safari on Apple hardware; forced colors outside Chromium; screen readers; touch devices other than emulation; overlay file 15 B over 1,000; whether the new llms notes remove the blind-test errors.

### Seven gaps
Closed with evidence: 1 (one starter, version test), 2 (layout guide and grid options), 3 (audit rules, 6), 4 (utilities proof), 5 (components: dropdown, toast, progress, spinner, pagination, list group, carousel; tooltip unsupported), 7 (compat table, versions). Partial: 6 (recipes and blind test: 12 recipes, check clean and axe clean, but the second blind test left 6 invented classes and 4 axe issues in two pages).

## 0.7.0, minimal corrections (2026-12-23)

- D106 to D110 applied: form and layouts by container width, hero headline and stacking, version checked against package.json, touch targets under 48rem, logo fill in WebKit.
- npm test (includes test:package): 871 tests, 870 pass, 1 skipped. npm run test:engines: Firefox and WebKit, current and older, all pass. Home and examples at 1440 and 390: CLS 0, no sideways overflow.
- Not verified: visual quality against the missing home and recipes mockups; the blind test with two briefs was not run.

### Blind test of 0.7.0 (briefs f-library and g-releases)

- Two agents with no context, given only llms-full.txt, the examples and the screens. Pages in tests/ai-brief/results/f-library and g-releases.
- Both: 0 unknown classes or attributes, `check` 0 errors and 0 warnings, 0 own CSS lines, axe 0 serious or critical at 1280 and 390, no overflow at 390 and 360.
- Seen in the screenshots: the hero of f-library runs to the edge and does not line up with the column of the page; in g-releases the side navigation stacks above the content on a phone and the h2 headings sit close to the block before them.
- Documentation gaps both agents reported, not fixed: no anatomy example for header with mobile menu, footer, split, hero, release and code block; how rl-shell and rl-docs-layout behave on a phone; rl-segmented with data-rl-tabs; ids that data-rl-validate expects; whether command/commandfor needs init. Candidates for 0.7.1.

## 0.10.0 and ristrel-icons 0.3.0, Part 13 (2026-12-25)

State: all phases done and committed locally. Nothing pushed or published. The commands are in PUBLISHING.md.
To resume: "Lee docs/internal/PROGRESS.md y PUBLISHING.md; la Parte 13 esta terminada y falta publicar".

- Decisions: D154 to D166 in DECISIONS.md. Identity of the icons: D154. Line: D155. Limit between two icons: D157.
- Audit, passes and figures: AUDIT-ICONS.md. Sheets: `icons/before`, `icons/after`, `icons/before-after.png`.
- npm test: 1,023 tests, 1,021 pass, 1 skipped, 1 failed: a test that read the drawings of 0.2.0. After the fix its file and `browser.test.js` pass, 357 of 357. The whole suite was not run again after that.
- test:package, the extension in a real editor, the links of the site and the recipes: pass.
- Engines: WebKit 27.2 and 18.2 pass, 551 tests each. Firefox 162.0.1 and 132.0 had one failure, 43.999996 px where the test wanted 44; the test now allows 0.01 px and that file passes in the four engines.

Not verified:

- Screen readers, touch devices, displays other than one.
- That no icon resembles one of another set.
- The Vue and Svelte snippets were not compiled, and the React one was not run in an application.
- The CDN addresses of 0.3.0 and 0.10.0: they exist after publishing.
- The film of the extension is the one of 0.4.0 and shows the earlier icons.
