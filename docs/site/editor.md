# Editor extension

Ristrel for Visual Studio Code. It knows every class, data attribute and custom property of the library, so you stop switching to the documentation to check a name.

@@demo@@

[Install from the Marketplace](https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel), or run `code --install-extension disgmetidev.ristrel`.

## Why use it

- **You type less.** Type `rl-` inside a class attribute and the list of Ristrel classes opens, components first, then utilities. Type `data-rl-` and each attribute offers its values.
- **You stop guessing.** Hover a class, a data attribute or a custom property to read its description, its declaration or its default, with a link to its page.
- **Typos show up while you write.** An unknown name is underlined with the closest known one, and the quick fix replaces it.
- **Whole components in one word.** `rl:form`, `rl:dialog`, `rl:tabs` and 18 more, 21 snippets in all, insert markup that the tests of the extension check against the package.
- **Icons without leaving the editor.** The icons of the icon package are built in, with their solid variants. Their names are completed after the `#` of a sprite reference, hover shows the drawing, `Ristrel: Insert icon` opens a picker with drawings and asks for the form to write, and `Ristrel: Show icon gallery` opens a searchable panel that works offline. See [Using icons](icons.md).
- **It matches your project.** The status bar shows the version of Ristrel installed in your project. When the versions differ, the message says both.
- **It stays out of the way.** No dependencies, no network, and no code of your project is run: the installed package is read as text.

## What it looks like

@@gallery@@

## Where it works

HTML, PHP, Handlebars, Razor, Vue, Svelte, Astro, Twig, Nunjucks, Liquid, ERB and EJS, plus `class`, `className`, `:class`, `class:list` and `ngClass`. Custom properties and classes are also completed in CSS, SCSS and Less.

## What it does not do

- A class name built by a template, such as `rl-gap-${size}`, is neither completed nor checked.
- It cannot tell whether your generated utilities file contains a given utility.
- The extension was tried in Visual Studio Code 1.151 on Windows. Other versions and systems have not been tested.

## Get it

- [Ristrel on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=disgmetidev.ristrel)
- [Source and changelog](https://github.com/disgmetidev/ristrel/tree/main/vscode)
