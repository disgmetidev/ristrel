# Development dependencies

Pinned to exact versions. None is a runtime dependency.

| Package | Version | Declared in | Why it is needed |
|---|---|---|---|
| `playwright-core` | 1.66.1 | root | Behavior and accessibility tests in the installed browser; downloads none |
| `typescript` | 7.1.2 | root | Type-checks a consumer of the hand written declarations in `npm run test:package` |
| `axe-core` | 4.14.1 | root | Automated accessibility rules |
| `bootstrap` | 5.3.9 | benchmarks | The object of the comparison |
| `@popperjs/core` | 2.11.8 | benchmarks | Peer dependency of Bootstrap; part of its JavaScript cost |
| `postcss` | 8.5.35 | benchmarks | Parses CSS for the audit counts |
| `postcss-selector-parser` | 7.2.1 | benchmarks | Counts classes and specificity |
| `sass` | 2.2.0 | benchmarks | Tests whether Bootstrap's source compiles with the current Sass |
| `sass-v1` (alias of `sass`) | 1.109.0 | benchmarks | Compiles the Bootstrap subset and counts deprecation warnings |
| `esbuild` | 0.28.2 | benchmarks | Bundles the Bootstrap module subset; minifies both libraries with one tool |
| `@fontsource/ibm-plex-sans`, `-sans-condensed` | 5.3.1 | web | Latin WOFF2 files the site serves itself; OFL-1.1 |
| `@fontsource/ibm-plex-mono` | 5.3.2 | web | Same, for code |
| `playwright-old` (alias of `playwright-core`) | 1.49.1 | root | Drives Firefox 132 and WebKit 18.2, which lack invoker commands and anchor positioning |

Run through `npx` at a fixed version, not installed: `@vscode/vsce` 4.1.1 packages the extension in `vscode/` (needs Node 22 or later). The extension itself has no dependencies of any kind; a test checks it.
