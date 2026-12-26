# Brand files

- `ristrel-logo.svg`: symbol and name on a light ground. Ink `#15181A`, bar `#00616B`, ground `#F3F4F2`.
- `ristrel-logo-dark.svg`: the same for a dark ground. Ink `#ECEFF1`, bar `#4FD6DE`, ground `#121417`.
- `ristrel-mark.svg`: the symbol alone, for the favicon.
- `favicon.ico`: the symbol at 16, 32 and 48 px, for what asks for that address.
- `page.jpg`: the store recipe in a browser, for the README.
- `social.jpg`: 1280 by 640, for the social preview of the repository and of the site.

- `icons.svg` and `icons.png`: a sample of the icon set, for the READMEs, made from the drawings of the package.
- `icon-template.svg`: the grid, the safe area and the key shapes for drawing an icon. `packages/ristrel-icons/ICON-DESIGN.md` explains them.

`node packages/ristrel-icons/scripts/brand.mjs` makes the pictures of the icons again. `node scripts/capture-brand.js` makes `page.jpg`, `social.jpg` and `favicon.ico` again. The photograph in them is in `ASSETS.md`.

The name is outlined, so the files need no font. The site draws its header logo from `ristrel-logo.svg`, as one
cached file whose ink follows the text and whose bar follows the accent, and builds its favicon from
`ristrel-mark.svg`.

The bar and the accent of the site are one value in each mode: `#00616B` in light and `#4FD6DE` in dark. Both
keep 4.5:1 as text and 3:1 as a boundary on every surface of the site (`web/tests/next.test.js`). On the site the bar reads
`--rl-accent`, so the two cannot drift apart. The library keeps its own defaults, `#00656E` and `#55DBE3`.
