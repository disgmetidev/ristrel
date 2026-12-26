# Ristrel for Visual Studio Code

Completion, hover documentation, snippets, diagnostics and an icon picker for [Ristrel](https://disgmetidev.github.io/ristrel/), a CSS library built on native HTML. The names come from the package: classes that start with `rl-`, data attributes that start with `data-rl-`, and custom properties that start with `--rl-`.

The extension has no dependencies and runs no code from your project.

![The extension at work: class completion, the values of an attribute, hover documentation, a misspelled class and its quick fix, a snippet and the icon gallery](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/demo.gif?v=3)

The film is drawn from the data of extension 0.11.0: the names, the documentation, the messages and the icons in it are its own. The pictures below are captures of Visual Studio Code.

## A complete page

The snippet `rl-starter` inserts this page, with the version of the package the extension was built from:

<!-- starter:start -->
```html
<!DOCTYPE html>
<html lang="en" data-rl-look="clean-saas">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/dist/ristrel-all.min.css">
</head>
<body>
  <main>
    <section class="rl-band">
      <h1>My page</h1>
      <p>Replace this with your content.</p>
      <div class="rl-row">
        <a class="rl-button" data-rl-emphasis="solid" href="https://disgmetidev.github.io/ristrel/">Documentation</a>
      </div>
    </section>
  </main>
  <!-- Optional: tabs, form messages and the command attribute in older browsers.
  <script type="module">
    import { init } from 'https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.11.0/behavior/index.js';
    init(document);
  </script>
  -->
</body>
</html>
```
<!-- starter:end -->

## Features

**Completion**

![The list of Ristrel classes while typing rl-bu in a class attribute, with the documentation of rl-button](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/completion.png)

- Classes inside `class`, `className`, `:class`, `class:list` and `ngClass`, in the quoted strings of the value. Components first, then utilities.
- Data attributes inside an opening tag, with the values of each one as a choice: `data-rl-emphasis` offers `solid` and `quiet`.
- Values of a data attribute. In a list by size, such as `data-rl-cols="1 sm:2 lg:4"`, each part is completed and checked alone.

![The values of data-rl-cols while typing the part for a large container](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/columns.png)

- Custom properties in stylesheets, in `var()` and in `style` attributes, with the effect and default of each.

![The list of --rl-space properties inside var() in a stylesheet](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/properties.png)

- Classes after a dot in `css`, `scss` and `less`.

**Hover**

![Hover on rl-button showing its description and a link to its page](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/hover.png)

Hover a class, a data attribute or a custom property. A component shows the sentence of its documentation page and a link to the page. A utility shows its declaration. A custom property shows its level, its effect and its default.

**Snippets**

![The rl:form snippet expanded into a form with a field and a submit button](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/snippet.png)

![The rl:carousel snippet expanded into a carousel with its buttons and dots](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/snippet-carousel.png)

Type `rl:` in an HTML-like file (the languages of the `ristrel.languages` setting).

| For | Snippets |
|---|---|
| A whole page | `rl:recipe-studio`, `rl:recipe-kinetic`, `rl:recipe-scrollstory`, `rl:recipe-taskboard`, `rl:recipe-inbox`, `rl:recipe-booking-admin` |
| Parts of a page | `rl-starter`, `rl:page`, `rl:header`, `rl:hero`, `rl:band`, `rl:split`, `rl:footer`, `rl:skip` |
| Layout | `rl:columns`, `rl:span`, `rl:grid`, `rl:sidebar`, `rl:ratio` |
| Forms | `rl:form`, `rl:field`, `rl:choice`, `rl:switch`, `rl:group`, `rl:float` |
| Over the page | `rl:modal`, `rl:side-panel`, `rl:dialog`, `rl:menu`, `rl:popover`, `rl:tooltip`, `rl:toast` |
| Content | `rl:card`, `rl:plan`, `rl:table`, `rl:carousel`, `rl:accordion`, `rl:tabs`, `rl:code`, `rl:empty`, `rl:notice` |
| Places and progress | `rl:trail`, `rl:pagination`, `rl:steps`, `rl:progress`, `rl:spy`, `rl:toggle` |
| Studio and portfolio | `rl:stage`, `rl:stage-cells`, `rl:mega`, `rl:cut`, `rl:mask`, `rl:marquee`, `rl:bento`, `rl:masonry`, `rl:stack-cards`, `rl:hscroll`, `rl:case` |
| Motion | `rl:motion`, `rl:scene`, `rl:sequence`, `rl:read-line`, `rl:split-text` |
| Application | `rl:command`, `rl:combobox`, `rl:multiselect`, `rl:datepicker`, `rl:date-range`, `rl:data-table`, `rl:kanban`, `rl:tree`, `rl:split-pane`, `rl:stepper`, `rl:toast-queue`, `rl:apps` |
| Controls | `rl:button`, `rl:button-group`, `rl:icon`, `rl:icon-inline`, `rl:icon-named`, `rl:icon-module`, `rl:icon-button`, `rl:stretch`, `rl:behavior` |

They come first in the list, ahead of Emmet abbreviations. Each snippet is checked against the package by the tests of this extension, so it uses only names that exist.

**Diagnostics**

![rl-buton underlined with the message Did you mean rl-button](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/diagnostic.png)

![The quick fix menu offering Change to rl-button](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/quick-fix.png)

A name that starts with `rl-`, `data-rl-` or `--rl-` and is not in Ristrel is reported, with a quick fix to the closest name when there is one. A value that a data attribute does not take is reported too: `data-rl-emphasis="bold"`.

**Icons**

The icons of [`@disgmetidev/ristrel-icons`](https://disgmetidev.github.io/ristrel/icons/) are built into the extension, with their solid variants, so they work without the package installed and without a connection.

![The list of icon names after the # of a sprite reference, with a drawing of truck beside the list](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/icon-completion.png)

- Names are completed after the `#` of `<use href="...#">` and inside the braces of an import from `@disgmetidev/ristrel-icons`. Each entry shows a drawing and its category. Aliases and tags are searched too: `trolley` finds `cart`.
- Hover an icon name, or an exported name such as `truckIcon`, to see the drawing, the aliases, the tags and the solid variant if there is one.

![Hover on truck inside a sprite reference showing its drawing, its category and its module export](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/icon-hover.png)

- `Ristrel: Insert icon` opens a picker with a drawing for each icon, asks for the form and writes it at the cursor: a reference to the sprite, an inline `svg` with the class `rl-icon`, the whole SVG, or a call for the ES module. The form that suits the language of the file is the first.

![The Insert icon picker listing icons with a drawing, a category, aliases and tags](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/icon-picker.png)

![The four forms of an icon: sprite, inline with rl-icon, whole SVG and ES module](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/icon-form.png)

- `Ristrel: Show icon gallery` opens every icon in a panel with search. It shows the aliases of the chosen icon, and copies its name or the form chosen in the list, or inserts it. The panel loads nothing from the network.

![The icon gallery panel beside the editor](https://raw.githubusercontent.com/disgmetidev/ristrel/main/vscode/images/icon-gallery.png)

- Snippets: `rl:icon` for the sprite, `rl:icon-inline` for the drawing in the page, `rl:icon-named` for an icon that means something alone, `rl:icon-module` for the ES module and `rl:icon-button` for a button that has only an icon and an accessible name.
- `rl-icon`, the values of `data-rl-size` and `data-rl-stroke`, and `--rl-icon-size` and `--rl-icon-stroke` are known to completion and diagnostics.

**Commands**

Open the command palette and type `Ristrel`:

- `Ristrel: Open documentation` opens the page of the name under the cursor, or lists the pages.
- `Ristrel: Open example` lists the running examples.
- `Ristrel: Show version` compares the extension's names with the installed package.
- `Ristrel: Check open files again`.
- `Ristrel: Insert icon` and `Ristrel: Show icon gallery`, described above.

`Ristrel: Open documentation` on an icon name opens that icon on the Icons page.

## Versions

This extension carries the names of one Ristrel version, written in its changelog. It also reads the package your project has installed (`node_modules/@disgmetidev/ristrel`, found the way Node finds it) and shows its version in the status bar.

- If the versions match, an unknown name is reported at the level of the `ristrel.diagnostics` setting.
- If they differ, an unknown name is reported as information, with both versions in the message. A class that the installed package has but this extension does not know is accepted and completed without documentation.
- A component class that this extension knows and the installed package lacks is reported as a warning: the package is older than the markup.

The package is read as text. Nothing in it is run.

## Settings

| Setting | Default | Effect |
|---|---|---|
| `ristrel.diagnostics` | `warning` | `off`, `information`, `warning` or `error` |
| `ristrel.classAttributes` | `class`, `className`, `:class`, `class:list`, `ngClass` | Attributes whose value is a list of classes |
| `ristrel.icons.insertAs` | `ask` | What Insert icon writes: `sprite`, `class`, `inline` or `module`. `ask` shows the four forms, and `auto` is `module` in JavaScript and TypeScript and `sprite` elsewhere |
| `ristrel.icons.spritePath` | `/sprite.svg` | The address of your sprite file, used by the `sprite` form |
| `ristrel.languages` | HTML-like languages, scripts, `css`, `scss`, `less` | Languages the extension works in. Reload the window after a change |

The extension also turns on `editor.quickSuggestions` for strings in `html`, `vue`, `svelte`, `astro`, `javascriptreact`, `typescriptreact` and `php`, so the list opens while you type inside a class value. Change it in your settings if you prefer otherwise.

## Limits

- Utility classes other than three are generated by the package command `npx ristrel utilities`. The extension completes and documents all of them, and its hover says where they come from. It cannot tell whether your generated file contains a given one.
- Classes are read from literal strings. A name built by a template, such as `rl-gap-${size}`, is neither completed nor checked.
- A class list written outside the attributes in `ristrel.classAttributes`, such as the argument of a function call, is not read. Add the attribute name to the setting if your framework uses another one.
- Custom properties that you define yourself with the `--rl-` prefix are reported, because that prefix belongs to the library.
- Icons are completed after the # of a `use` element or an `.svg#` address, and in an import from `@disgmetidev/ristrel-icons`. Other places, such as a CSS `url()` or a template that builds the name, are not read.
- The icon preview uses a fixed gray stroke, so it reads on light and dark themes; it does not follow your theme colors.
- The data comes from the documentation of the package. A class that the documentation names only in passing has a short description.

## Development

Source is in the [`vscode`](https://github.com/disgmetidev/ristrel/tree/main/vscode) folder of the Ristrel repository. The names are generated from the package by `npm run data`, and a test fails when the file is stale.

MIT license.
