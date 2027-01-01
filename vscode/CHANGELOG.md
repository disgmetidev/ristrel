# Changelog

## 0.12.1

Names are those of Ristrel 0.12.1. Icons are those of @disgmetidev/ristrel-icons 0.3.0.

- New: the look `arcade` and the value `fade` of `data-rl-scrim`, in completion, hover and checks.
- Change: the descriptions of `rl-meter` and `data-rl-size` name the thin bar.

## 0.12.0

Names are those of Ristrel 0.12.0. Icons are those of @disgmetidev/ristrel-icons 0.3.0.

- Change: the descriptions of `rl-bento`, `rl-masonry`, `rl-mask`, `rl-nav`, `rl-toast-queue`, `data-rl-cols` and `data-rl-fit` say what each one is for and where it goes.
- Change: the snippet `rl:masonry` writes the number of columns.

## 0.11.0

2026-12-25. Names are those of Ristrel 0.11.0. Icons are those of @disgmetidev/ristrel-icons 0.3.0.

- New: completion, hover and checks for the classes, attributes and properties of `stage.css`, `motion-scroll.css`, `apps.css` and `content.css`, the five new looks and the utilities by width.
- New: whole pages as snippets, `rl:recipe-studio`, `rl:recipe-kinetic`, `rl:recipe-scrollstory`, `rl:recipe-taskboard`, `rl:recipe-inbox` and `rl:recipe-booking-admin`, with placeholders where the recipe has photographs.
- New: snippets for a stage, a cut band, large type, a marquee, a bento, masonry, stacked cards, a sideways section, masks, a case study and the motion of a page.
- New: snippets for a command palette, a combobox, a date picker, a data table, a board, a tree, a split pane, a form in steps and a message queue. `rl:apps` loads their module.

## 0.10.0

Names are those of Ristrel 0.10.0. Icons are those of @disgmetidev/ristrel-icons 0.3.0.

- Change: the icons are the new set, with circles and curves. The solid variants are in the lists, as `star-solid`.
- New: `Ristrel: Insert icon` asks how to write the icon: sprite, inline with `rl-icon`, whole SVG or ES module. `ristrel.icons.insertAs` keeps one form; its default is now `ask`.
- New: the gallery has a list for the form that is copied or inserted, and shows the aliases of the chosen icon.
- New: hover shows the aliases, the tags and the solid variant of an icon apart. An earlier name, such as `visible`, leads to the icon that replaced it.
- New: snippets `rl:icon-inline`, `rl:icon-named` and `rl:icon-module`.
- New: completion for `data-rl-stroke` and the sizes `sm`, `md`, `lg` and `xl`.

## 0.9.0

Names are those of Ristrel 0.9.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0.

- New: completion and hover for `rl-theme-button`, `rl-icon`, `rl-icon-button`, `data-rl-theme-toggle`, `data-rl-enter`, `data-rl-transition` and the new values of `data-rl-hover` and `data-rl-reveal`.
- New: snippets `rl:theme` and `rl:icon-button`.

## 0.8.0

Names are those of Ristrel 0.8.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0. Version 0.7.1 was not published.

- New: 23 snippets: header, band, hero, split, columns, span, card, plan, footer, modal, side panel, menu, tooltip, carousel, steps, button group, spy, toggle, pagination, progress, toast, empty state and switch.
- New: a value that is a list by size, such as `data-rl-cols="1 sm:2 lg:4"`, is completed and checked one part at a time.
- Fix: the classes of the optional files, such as `rl-band`, were reported as missing from the installed package. Only the core file was read.
- Fix: `rl:button` and `rl:grid` inserted the text of a placeholder, because a choice cannot have an empty option.
- The pictures of the README are new. The film is the one of 0.4.0.

## 0.7.0

Names are those of Ristrel 0.7.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0.

- Completion, hover and checks know the classes, attributes and properties of `screens.css` and `motion.css`, and the look `classic`.
- New snippets from the examples of the package.
- No other change: the film and the gallery are those of 0.4.0.

## 0.6.0

Names are those of Ristrel 0.6.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0.

- Completion, hover and checks know `data-rl-wide`, `data-rl-weights`, `data-rl-span`, the new values of `data-rl-columns`, the utility classes of the short list, the classes of `extras.css` (`rl-toast`, `rl-spinner`, `rl-pagination`, `rl-list-group`) and `data-rl-scroll`.
- New snippet `rl-starter`: a complete page.
- No other change: the film and the gallery are those of 0.4.0.

## 0.5.0

Names are those of Ristrel 0.5.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0.

- Completion, hover and checks know the pattern classes (`rl-header`, `rl-brand`, `rl-menu-button`, `rl-hero`, `rl-card`, `rl-catalog`, `rl-tiles`, `rl-toolbar`, `rl-split`, `rl-features`, `rl-footer`, `rl-placeholder`) and their properties, `data-rl-justify`, `data-rl-collapse`, `data-rl-hover` and `data-rl-order`.
- No other change: the film and the gallery are those of 0.4.0.

## 0.4.0

Names are those of Ristrel 0.4.0. Icons are those of @disgmetidev/ristrel-icons 0.2.0.

- Completion, hover and checks know the classes, attributes and properties of `primitives.css`: `rl-band`, `rl-center`, `rl-display`, `rl-lead`, `data-rl-width`, `data-rl-shape`, `data-rl-align`, the portrait ratios and 17 properties; and of `labels.css`: `rl-badge`, `rl-pill`, `rl-rating`, `data-rl-value` and 26 properties; and of `surfaces.css`: `rl-surface`, `data-rl-elevation`, `data-rl-surface` and 9 properties; and of `overlay.css`: `rl-media`, `rl-overlay`, `rl-scroll-row`, `data-rl-scrim` and 8 properties; and of `themes.css`: `data-rl-look` with its eight values.
- Completion, hover and checks know `rl-avatar`, `rl-rule`, `rl-quote`, `data-rl-orphan`, `data-rl-hint` and their properties.
- The icon `star-filled` (231 icons now), with its drawing in hover and the gallery.
- The demo film no longer says the icon gallery has a search; it shows what the gallery does: copy the name, the markup or the SVG, or insert.

## 0.3.1

Names are those of Ristrel 0.3.1. Icons are those of @disgmetidev/ristrel-icons 0.1.0.

- The icon gallery keeps its buttons visible in the high contrast themes: they have a border, and the icon cells fall back to the contrast border when the theme has no panel border.
- The gallery shows keyboard focus on its buttons and its search box.
- The extension was run in Visual Studio Code 1.90.0, the version in `engines.vscode`, and its 12 host checks passed.
- The demo film shows the icon features.

## 0.3.0

Names are those of Ristrel 0.3.1. Icons are those of @disgmetidev/ristrel-icons 0.1.0.

- Icon completion after the # of a sprite reference and inside an import from the icon package, with a drawing of each icon. Aliases and tags are searched.
- Hover on an icon name or an exported name shows its drawing.
- Commands `Ristrel: Insert icon` (a picker with drawings) and `Ristrel: Show icon gallery` (a panel with search and copy, offline).
- Snippets `rl:icon` and `rl:icon-button`.
- Settings `ristrel.icons.insertAs` and `ristrel.icons.spritePath`.
- `rl-icon`, the icon sizes of `data-rl-size`, `--rl-icon-size` and `--rl-icon-stroke` are known names. `rl-icon` is not reported when the installed core package lacks it, because it belongs to the icon package.
- `Ristrel: Open documentation` on an icon name opens it on the Icons page.

## 0.2.1

No change to the code. The README has a new 50 second film of the extension at work.

## 0.2.0

Names are those of Ristrel 0.3.1, which has the same names as 0.3.0.

- Snippet prefixes are now `rl:` (`rl:form`, `rl:button`), so a snippet is never listed next to a class of the same name inside a class attribute.
- Snippets come from the completion list, first and preselected, so Emmet does not take their place. They are no longer declared in the manifest.
- A class, attribute or property that is the start of a known name is not reported while the cursor is on it.
- Images of the extension at work in the README.

## 0.1.1

Names are still those of Ristrel 0.3.0.

- Fixed: the Features tab reported "Unknown language" for the snippets of vue, svelte, astro, twig, nunjucks, liquid, erb and ejs. Snippets are now contributed for html, php, handlebars and razor, and offered by the completion provider in the other languages.

## 0.1.0

First release. Names are those of Ristrel 0.3.0.

- Completion of `rl-` classes, `data-rl-*` attributes and their values, and `--rl-*` custom properties.
- Hover text for every one of those names, taken from the package documentation, with a link to its page.
- Snippets for the components, prefixed `rl-`.
- Diagnostics for names Ristrel does not have, with a quick fix to the closest name.
- Reads the Ristrel package installed in the project and reports when its version differs from the one the extension was built for.
- Commands: open documentation, open example, show version, check open files again.
