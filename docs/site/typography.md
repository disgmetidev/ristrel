# Typography

The library styles three heading levels, paragraphs and links. The smaller titles, quotes and rules are in an [optional file](content.md).

## Typefaces

{{fonts}}

The stacks list system faces, so the library loads no font and makes no request for one.

## A pair of your own

Three properties set the faces, on `html` or on any element with a look:

| Property | For |
|---|---|
| `--rl-font-display` | The titles, the display type and `rl-mega` |
| `--rl-font-body` | The text and the controls |
| `--rl-font-mono` | Code and keys |

Without a look, the titles take `--rl-font-heading`; a look makes it the same as `--rl-font-display`.

Put the file of the face in your own site and declare it. `woff2` is enough for every browser in use. A variable face is one file with every weight: write the range in `font-weight`.

```css
@font-face {
  font-family: 'My Display';
  src: url('/fonts/my-display-variable.woff2') format('woff2');
  font-weight: 200 900;
  font-display: swap;
}

@layer user {
  :root {
    --rl-font-display: 'My Display', Impact, sans-serif;
  }
}
```

- Load it before the first paint when it is in the first window: `<link rel="preload" href="/fonts/my-display-variable.woff2" as="font" type="font/woff2" crossorigin>`.
- Keep system faces after yours. They are what is read while the file arrives and if it does not.
- `size-adjust` in a second `@font-face` over a local face makes the first text as wide as the final one, so the lines do not move.
- For `rl-mega` with `data-rl-fit`, set `--rl-mega-ratio` to the mean width of a capital of the face, in em.
- Read the license of the face: it says whether it can be served from a site.

## Headings

`h1`, `h2` and `h3` use the heading typeface, condensed, in the heading weight, with balanced line breaks. `h4`, `h5` and `h6` have a style in `ristrel-content.min.css`; with the core alone they keep the one of the browser.

{{sizes}}

## Paragraphs

A paragraph is no wider than `--rl-prose-width`, which defaults to `--rl-measure-prose`, and breaks lines to avoid a single word on the last line.

## Links

A link takes the accent color and an underline set off from the text. Hovering thickens the underline. A link without a class and marked `aria-current` inside a `nav` is drawn as plain text in the heavy weight, because the current page is not something to operate.

## Scales

{{scales}}

## Not styled

Lists, `dl`, `strong`, `em`, `small`, `mark` and inline `code` keep the style of the browser. Lists inside `rl-stack`, `rl-row` and `rl-grid` lose their markers and spacing. A key is `rl-kbd`; a block of code is `rl-code`, see [Code block and key](code.md).

## Custom properties

{{properties:body,h1,h2,h3,heading,prose,link,font}}

## Accessibility

- Sizes are in `rem`, so they follow the size the user chose in the browser.
- `rl-text-*` changes the size only. Use the heading element for a heading.

## Related

[Base styles](base-styles.md), [Tokens](tokens.md), [Utilities text](utilities-text.md).
