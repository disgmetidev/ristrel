# Patterns

The pieces a page is made of, in a file of their own: a header with a menu, a hero, a card and a catalog of cards, category tiles, a toolbar, a split band, a row of benefits, a footer and a picture placeholder.

Example: [patterns.html](../examples/patterns.html). Four complete pages built from these pieces with no CSS of their own are in `docs/recipes/`.

## Anatomy

`ristrel-patterns.min.css` is imported after the main stylesheet and after the files it builds on (primitives, labels, overlay). The main stylesheet does not contain it. `ristrel-all.min.css` holds all of them.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/primitives.css';
@import '@disgmetidev/ristrel/labels.css';
@import '@disgmetidev/ristrel/overlay.css';
@import '@disgmetidev/ristrel/patterns.css';

@layer user {
  .rl-card { --rl-card-radius: 0; }
}
```

Use `all.css` alone when you want every file; it already contains the patterns.

- `rl-header`: the top bar. Children: `a.rl-brand`, a `nav.rl-nav`, then a `div.rl-row` of actions. It stays at the top while the page scrolls. Under 48rem the navigation is hidden and the `rl-menu-button` inside the actions shows; that button opens the navigation itself, which has `popover` (see [Navigation bar](navbar.md)), or an `rl-dialog` with `data-rl-side="start"` that holds other links too.
- `rl-hero` next to `rl-media`: a picture, a scrim and the text in an `rl-overlay`. A hero that has no picture yet takes an `rl-placeholder` in the place of the picture. It is as tall as the photo at the width of the window: use one of 3:2 or wider.
- `rl-card`: a `li` or `article` with an `rl-ratio` that holds the picture (a badge may sit in it), then an `rl-stack` with the text. When a button is over the photo, such as a favorite, the box is `rl-ratio rl-media` and the button is in an `rl-overlay`: the shape gives the height, and an `rl-icon-button` there has a ground of its own. Wrap the price and the button in one `rl-stack` with `data-rl-anchor="end"`: the pair goes to the bottom, so the cards of a row line up whether they have a rating or not.
- `rl-catalog`: a `ul` of cards. Two columns on a phone, three from 40rem and four from 56rem, measured on the nearest `rl-band` or `rl-page`. A count that three divides and four does not, such as six, stays in three. A count that would leave one card alone in the last row uses one column fewer, and a lone card in two columns spans both.
- `rl-tiles`: a `ul` of `rl-media rl-tile` links with a title in the overlay. It scrolls sideways on a phone and is a grid from 40rem. Give it `tabindex="0"` and an `aria-label`, as with `rl-scroll-row`. For tiles of different sizes, put each `rl-tile` in a child of `rl-grid` that has `data-rl-span`: it fills the row.
- `rl-toolbar`: the search field takes the room, the pills follow, the last child goes to the end.
- `rl-split`: a picture and a text block side by side that fill the width. A heading of the class `rl-display` is smaller here, because it has half the width.
- `rl-features`: a `ul` of short statements with a rule between them.
- `rl-item`: a picture beside its text at any width, for a story, a dish or a person. The picture is the first child; `data-rl-size="large"` makes it wider.
- `rl-footer`: the columns of a footer that is an `rl-band`. The first child is the brand and takes a row, or a wider column from 56rem; the others are link blocks. It is built for one to four link blocks.
- `rl-placeholder`: a block made from the colors of the theme, for a picture that does not exist yet. It fills an `rl-ratio`, an `rl-media` or the picture side of a split. Give it `role="img"` and an `aria-label` that names the picture.

```html
<header class="rl-header">
  <a class="rl-brand" href="/">Brand</a>
  <nav class="rl-nav" id="menu" popover aria-label="Main"><ul class="rl-row"><li><a href="/" aria-current="page">Home</a></li></ul></nav>
  <div class="rl-row">
    <button class="rl-button" type="button" command="show-modal" commandfor="cart">Bag</button>
    <button class="rl-button rl-menu-button" type="button" popovertarget="menu">Menu</button>
  </div>
</header>
```

## Variants

- `data-rl-collapse` on `rl-header`: `small` (under 36rem) or `large` (under 64rem). Without it the navigation collapses under 48rem. It is an attribute, not a variable, because a media condition cannot read a custom property.
- `data-rl-hover` on `rl-card`: `lift` raises the card, `zoom` scales the picture. Nothing moves with reduced motion, or without a pointer that hovers.
- `data-rl-order="reverse"` on `rl-split`: the picture goes last, only for the eye. In the markup the picture is still first, so a screen reader reads it before the text. Do not use it when both sides have controls.
- `data-rl-justify` on the `rl-overlay` of an `rl-hero`: `start`, `center` or `end` places the text and its button horizontally.

## States

- A card with `data-rl-hover` changes under the pointer; the others do not change.
- The current link of the header carries `aria-current="page"` and is drawn by `rl-nav`.
- The menu panel closes with `Escape` or with its own button.

## Properties

Set on any ancestor or on the element: `--rl-header-*`, `--rl-brand-*`, `--rl-hero-*`, `--rl-card-*`, `--rl-hover-zoom`, `--rl-catalog-gap`, `--rl-tile-*`, `--rl-tiles-*`, `--rl-toolbar-*`, `--rl-item-*`, `--rl-split-*`, `--rl-features-*`, `--rl-footer-*`, `--rl-placeholder-tint`, `--rl-touch`. Defaults and effects in [VARIABLES.md](../VARIABLES.md). The look of a page changes with `data-rl-look` and with these properties, not with new CSS.

## Tokens

`ground`, `plane`, `raised`, `line`, `ink`, `accent`, `radius-soft`, `edge-thin`, `font-heading`, `space-2` to `space-12`, `control-large`, `duration-state`, `ease-state`.

## Accessibility

- A menu button must not be the only way to reach the links with the navigation hidden: the menu holds the same list. A page that hides its navigation on a narrow window and shows nothing in its place is reported by `ristrel check`.
- The controls of a header, a card and a toolbar are 44 px high on a narrow window or a touch screen.
- A placeholder is a picture: name it. A row that scrolls sideways needs `tabindex="0"` and a name so a keyboard can scroll it.
- A catalog keeps its reading order; the columns only change how many fit in a row.
- In forced colors the placeholder keeps its border and the scrim of the media box is replaced by the system colors.

## Keyboard

- `Enter` or `Space` on the menu button opens the panel; `Escape` closes it. The focus returns to the button.
- `Tab` reaches every link of the header, the cards and the footer in the order of the page.

## Limitations

- The columns of a catalog and of a footer are chosen by the width of the nearest `rl-band` or `rl-page`, not by the window. Outside both, the catalog stays at two columns and the footer at one.
- The footer and the catalog balance their columns for the counts they are built for: one to four link blocks, any number of cards.

## Related

The recipes use this component with no CSS of their own: [Cooking](../recipes/cooking.html), [News](../recipes/news.html), [Shop](../recipes/shop.html), [Store](../recipes/store.html). Copy the page that is closest to yours and change its content.

[Primitives](primitives.md), [Labels](labels.md), [Overlay](overlay.md), [Navigation](navigation.md), [Dialog](dialog.md).
