# Typography

The library styles three heading levels, paragraphs and links. Everything else in running text keeps the style of the browser.

## Typefaces

{{fonts}}

The stacks list system faces, so the library loads no font. Set `--rl-font-body`, `--rl-font-heading` or `--rl-font-code` to use another.

## Headings

`h1`, `h2` and `h3` use the heading typeface, condensed, in the heading weight, with balanced line breaks. `h4`, `h5` and `h6` are not styled.

{{sizes}}

## Paragraphs

A paragraph is no wider than `--rl-prose-width`, which defaults to `--rl-measure-prose`, and breaks lines to avoid a single word on the last line.

## Links

A link takes the accent color and an underline set off from the text. Hovering thickens the underline. A link without a class and marked `aria-current` inside a `nav` is drawn as plain text in the heavy weight, because the current page is not something to operate.

## Scales

{{scales}}

## Not styled

Lists, `blockquote`, `hr`, `dl`, `strong`, `em`, `small`, `mark` and inline `code` keep the style of the browser. Lists inside `rl-stack`, `rl-row` and `rl-grid` lose their markers and spacing. A key is `rl-kbd`; a block of code is `rl-code`, see [Code block and key](code.md).

## Custom properties

{{properties:body,h1,h2,h3,heading,prose,link,font}}

## Accessibility

- Sizes are in `rem`, so they follow the size the user chose in the browser.
- `rl-text-*` changes the size only. Use the heading element for a heading.

## Related

[Base styles](base-styles.md), [Tokens](tokens.md), [Utilities text](utilities-text.md).
