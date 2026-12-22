# For AI agents

How to have an AI agent build a page with Ristrel and check what it wrote.

## What to give the agent

- `llms.txt` is a short file: what the library is, the rules and the links. It is at the root of the site and in the package.
- `llms-full.txt` lists every class, every attribute with its values, every custom property, every look and every file of the package, with the address of each. It is generated from the build, so it cannot name something that does not exist.
- `AGENTS.md`, in the repository, holds the rules and the table of what to use for what for an agent that works inside a project.

The rules are the same in the three files: link only the files of the table of files, load `ristrel-all.min.css`, set the look with `data-rl-look`, use `rl-page` and `rl-band` as the documentation says, and keep custom CSS to a few lines in `@layer user`.

## Check the page

```sh
npx @disgmetidev/ristrel check page.html
```

The command reads one file and reports a link to a file that is not in the package, a class or an attribute that does not exist (with the closest name), a value that is not valid, a nesting that collapses, a navigation hidden on a narrow window with no menu, a picture from another site, and the lines of CSS of your own. It writes nothing, opens no connection and does not follow a link out of the folder of the file. The exit code is 1 when there is an error.

## Recipes

The [recipes](../recipes/index.html) are four complete pages made by following these rules, each with a different look and no CSS of its own. They are the starting point for an agent: copy one and change the content.

## Limitations

The check finds names and structures. It does not see the page: whether a layout looks right is measured by the tests of the repository, not by the command.
