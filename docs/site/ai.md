# For AI agents

How to have an AI agent build a page with Ristrel and check what it wrote.

## What to give the agent

- [`llms.txt`](../llms.txt) is a short file: what the library is, the rules and the links. It is at the root of the site and in the package.
- [`llms-full.txt`](../llms-full.txt) has markup to copy for a header, a hero, categories, a product card, a bag in a side panel and messages, the common mistakes and the icons. Then it lists every class, every attribute with its values, every custom property, every look and every file of the package, with the address of each. It is generated from the build, so it cannot name something that does not exist.
- [`AGENTS.md`](https://github.com/disgmetidev/ristrel/blob/main/AGENTS.md), in the repository, holds the rules and the table of what to use for what for an agent that works inside a project.

The rules are the same in the three files: link only the files of the table of files, load `ristrel-all.min.css`, set the look with `data-rl-look`, use `rl-page` and `rl-band` as the documentation says, and keep custom CSS to a few lines in `@layer user`.

## Check the page

```sh
npx @disgmetidev/ristrel check page.html
```

The command reads one file and reports a link to a file that is not in the package, a class or an attribute that does not exist (with the closest name), a value that is not valid, a nesting that collapses, a navigation hidden on a narrow window with no menu, a picture from another site, and the lines of CSS of your own. It also warns about a header whose links have no list, a large title with more characters than its `data-rl-fit`, an `rl-grid-data` with no table, and fixed colors on a page with a look. It notes a picture with no `width` and `height`, and how many `!important` there are. It writes nothing, opens no connection and does not follow a link out of the folder of the file. The exit code is 1 when there is an error.

## Recipes

The [recipes](../recipes/index.html) are {{count}} complete pages made by following these rules, with no CSS of their own. They are the starting point for an agent: pick the one closest to the page you need, copy it and change the content.

{{recipes}}

Each recipe has an address of its own, listed with a one-line description in `llms.txt` and `llms-full.txt`, so an agent can read the HTML of one page without the rest.

> **Tell the agent this.** Copy the HTML of the recipe, replace the text and the numbers, replace the pictures with ones you may use, and remove the simulation notice at the top and the demonstration script at the bottom. The photographs and the recipes are not in the npm package, so a project that installs Ristrel does not have them: the pictures of a recipe are only in the repository, each with its license in `ASSETS.md`.

- Every recipe says at the top that it is a **simulation**: the buttons, links and forms do nothing, and nothing is sent or saved. Pressing one shows a message that says so.
- Some things do move, so the pages feel alive: filters and search, a bag counter, a billing switch, a price slider, quantities that follow the servings, figures that change by themselves. That is `simulation.js` and the `data-sim-*` attributes, a small file of the demonstration and not part of Ristrel. A page of your own does not need it: delete the script, the attributes and the notice.
- The pictures are photographs in the public domain or under CC0, in `docs/photos`. Each one has its author, source and license in `ASSETS.md`. For a page of your own, use an address the user gave you or a file of the project, never an address that you made up; `rl-placeholder` is there for a picture that does not exist yet.

## Limitations

The check finds names and structures. It does not see the page: whether a layout looks right is measured by the tests of the repository, not by the command.
