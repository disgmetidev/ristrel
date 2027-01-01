# Publishing 0.12.0

0.12.0 is published: the package, the extension and the site, on 2026-12-31. What is left is the first part of this file, an update of the site with the new recipes. The second part is the release, kept as it was done.

## The recipes of 2027-01-01: only the site

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.12.0 | 0.12.0. `llms.txt`, `llms-full.txt` and the README have new lines about the recipes; they go to npm with the next version |
| `@disgmetidev/ristrel-icons` | 0.3.0 | 0.3.0, no change |
| Extension `disgmetidev.ristrel` | 0.12.0 | 0.12.0. The snippets made from six recipes are new; they go with the next version |
| Site on `gh-pages` | the 0.12.0 build | rebuilt from this work |

Every command is yours, from the repository root, in this order. Stop at the first error.

### Site update, 1. git

```powershell
git status --short
```
```powershell
git add -A
```
```powershell
git commit -m "Recipes: new parts of 0.9 to 0.12 in the twenty pages"
```
```powershell
git push origin main
```

### Site update, 2. site

```powershell
npm run build -w web
```
```powershell
robocopy web\dist ..\ristrel-pages /MIR /XD .git /XF .git
```
(`robocopy` returns 0 to 7 when it worked.)

```powershell
git -C ..\ristrel-pages add -A
```
```powershell
git -C ..\ristrel-pages commit -m "Recipes with the new parts"
```
```powershell
git -C ..\ristrel-pages push origin gh-pages
```

### Site update, 3. checks after publishing (read only)

```powershell
node scripts/verify-published.js
```
```powershell
npm run links -w web
```

## The release of 0.12.0, done

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.11.0 | 0.12.0 |
| `@disgmetidev/ristrel-icons` | 0.3.0 | 0.3.0, no change: it is not published again |
| Extension `disgmetidev.ristrel` | 0.11.0 | 0.12.0 |
| Site on `gh-pages` | the 0.11.0 build | rebuilt from this work |

Every command is yours, from the repository root, in this order: tests, git, npm, extension, site. The packages go before the site because the site and the examples name 0.12.0 on the CDN. Stop at the first error. Where a step says CODE, the tool asks you for a one-time code or a token, and you type it.

## 1. Tests

```powershell
npm test
```
```powershell
npm run test:package
```
```powershell
npm pack --dry-run -w packages/ristrel
```
Expected: no `diagnosis`, `docs/internal`, `tests` or `.env` in the list.

## 2. git

Nothing is committed. Look at the list, then commit and push:

```powershell
git status --short
```
```powershell
git add -A
```
```powershell
git commit -m "Ristrel 0.12.0: patterns for AIs, photo cells, columns for masonry and new checks"
```
```powershell
git push origin main
```
```powershell
git tag -a v0.12.0 -m "Ristrel 0.12.0"
```
```powershell
git push origin v0.12.0
```

## 3. npm (CODE: the one-time code of your two-factor authentication)

```powershell
npm login
```
```powershell
npm publish --access public -w packages/ristrel
```
```powershell
npm view @disgmetidev/ristrel version
```
Expected: 0.12.0.

```powershell
Invoke-WebRequest -UseBasicParsing -Method Head https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.0/dist/ristrel-all.min.css | Select-Object StatusCode
```
Expected: 200. The CDN can take some minutes. Then compare every file of the CDN with the build, and the recipes with the rules:

```powershell
node scripts/recipes-check.mjs --published
```

## 4. Extension (CODE: your Marketplace token and your Open VSX token, typed by you)

```powershell
npm run vscode:package
```
```powershell
npx --yes @vscode/vsce@4.1.1 publish --packagePath vscode/ristrel-0.12.0.vsix
```
```powershell
npx --yes ovsx publish vscode/ristrel-0.12.0.vsix
```

## 5. Site

```powershell
npm run build -w web
```
```powershell
git -C ..\ristrel-pages config user.email "disgmetidev@users.noreply.github.com"
```
```powershell
robocopy web\dist ..\ristrel-pages /MIR /XD .git /XF .git
```
(`robocopy` returns 0 to 7 when it worked.)

```powershell
git -C ..\ristrel-pages add -A
```
```powershell
git -C ..\ristrel-pages commit -m "Publish Ristrel 0.12.0"
```
```powershell
git -C ..\ristrel-pages push origin gh-pages
```

## 6. Checks after publishing (read only)

```powershell
node scripts/verify-published.js
```
```powershell
npm run links -w web
```

## If something goes wrong

- A version on npm cannot be replaced. If 0.12.0 has a mistake, fix it and publish 0.12.1.
- `npm deprecate @disgmetidev/ristrel@0.12.0 "reason"` marks a version without removing it.
- The site is rebuilt and pushed again as often as needed; nothing else depends on it.
