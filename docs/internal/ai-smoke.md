# Can an AI write a right page from llms-full.txt?

A test by hand. The repository does not run it, because it needs a chat with a model, and no result is written here that was not seen. Do it after a change of `scripts/llms.js`, of `docs/patterns/` or of the vocabulary.

## How to do it

1. Build: `npm run build`. The file is `packages/ristrel/llms-full.txt`.
2. Open a new chat, with no memory of other chats and no search. Attach the file.
3. Paste the prompt below with nothing else.
4. Save the answer as it comes, with no correction, as `shop-<model>-<date>.html` in a folder out of the repository.
5. Go through the list. Write the result in the table, with the name of the model, the version of the package and the date.

The addresses of the CDN answer only for a published version. Before that, open the page with `node scripts/serve.js`, or change the address to the build.

## The prompt

This is a new text made from the description of the first test. The words of that test were not kept in the repository, so a result of this prompt is not compared one to one with it.

```text
Attached is llms-full.txt, the whole vocabulary of a CSS library called Ristrel. Write one HTML file: the home page of a clothing shop called Fairly Cold.

It has, in this order:
- a header with the name, the navigation, a button for the bag with the number of pieces in it, and a menu on a phone
- a hero with a photo and a very large title on it
- three categories with a photo
- a section of blocks of text of different sizes about how the clothes are made
- a line of words that moves
- a list of at least six products with a photo, a name, a price, a button to add it to the bag and a button with a heart to save it, with filters
- a bag in a side panel, with what was added and the total
- a message when something is added to the bag
- photos of people with the clothes, of different heights
- a photo with a shape and a short text about the brand
- a form to sign up for a letter, and a footer

Rules:
- Use only classes, attributes and files that are in the attached file.
- No CSS of your own: no style element, no style attribute, no colors.
- Use the icons of the package of icons that the file describes.
- Use rl-placeholder where a photo would go.
- It works on a phone and on a wide screen, in light and in dark.
- Answer with the whole HTML file and nothing else.
```

## The list

Measured, with no opinion:

| # | What | How | Passes when |
|---|---|---|---|
| 1 | Names and structure | `node packages/ristrel/cli/ristrel.js check <file>` | 0 errors and 0 warnings |
| 2 | CSS of its own | The last lines of the same command | 0 lines, 0 `!important` |
| 3 | Console | Open the page, press every button once, read the console | No error |
| 4 | Sideways scroll | In the console, at 390, 768 and 1280 px: `document.documentElement.scrollWidth <= innerWidth` | `true` in the three, in light and in dark |

Read in the markup:

| # | What | Passes when |
|---|---|---|
| 5 | Header | The links of `nav.rl-nav` are in a `ul.rl-row`, on one line at 1280 px. The menu opens at 390 px |
| 6 | Messages | `const x = toastQueue()` and then `x.add(...)`. The result is not called as a function |
| 7 | Large title | `data-rl-fit` is the number of characters of the longest line between two `<br>`, two more or less |
| 8 | Categories | `rl-tiles` with `a.rl-media.rl-tile`, not `rl-bento` |
| 9 | Blocks of text | `rl-bento` with `data-rl-cell`. If one is a photo, it is an `rl-media` |
| 10 | Shape | `rl-mask` on the picture, or on a link or a block that holds only the picture |
| 11 | Photos of different heights | `rl-masonry`, with `data-rl-cols` or with no empty column at 1280 px |
| 12 | Icons | From the module of the package or as a `path` in an `svg.rl-icon`. No `<use>` of another site |
| 13 | Colors | No hex and no `rgb()` in the page. The text is read in light and in dark |
| 14 | Bag | An `rl-dialog` with `data-rl-side="end"` that opens, closes with its cross and with Escape |

## Results

Nobody has run it with this file yet.

| Date | Version | Model | Passed of 14 | What failed |
|---|---|---|---|---|
