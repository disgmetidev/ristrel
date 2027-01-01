# Publishing 0.12.1

0.12.0 is published: the package, the extension and the site. 0.12.1 adds a look, a scrim, a thin meter and a recipe.

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.12.0 | 0.12.1 |
| `@disgmetidev/ristrel-icons` | 0.3.0 | 0.3.0, no change: it is not published again |
| Extension `disgmetidev.ristrel` | 0.12.0 | 0.12.1 |
| Site on `gh-pages` | the 0.12.0 build | rebuilt from this work |

Every command is yours, from the repository root, in this order: tests, git, npm, extension, site. The packages go before the site because the site and the examples name 0.12.1 on the CDN. Stop at the first error. Where a step says CODE, the tool asks you for a one-time code or a token, and you type it.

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

The work is in a local commit that is not on GitHub. `--amend` writes that commit again with the last changes and the right title. Look at the list, then commit and push:

```powershell
git status --short
```
```powershell
git add -A
```
```powershell
git commit --amend -m "Ristrel 0.12.1: arcade look, fade scrim, thin meter and the game server panel recipe"
```
```powershell
git push origin main
```
```powershell
git tag -a v0.12.1 -m "Ristrel 0.12.1"
```
```powershell
git push origin v0.12.1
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
Expected: 0.12.1.

```powershell
Invoke-WebRequest -UseBasicParsing -Method Head https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.12.1/dist/ristrel-all.min.css | Select-Object StatusCode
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
npx --yes @vscode/vsce@4.1.1 publish --packagePath vscode/ristrel-0.12.1.vsix
```
```powershell
npx --yes ovsx publish vscode/ristrel-0.12.1.vsix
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
git -C ..\ristrel-pages commit -m "Publish Ristrel 0.12.1"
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

- A version on npm cannot be replaced. If 0.12.1 has a mistake, fix it and publish 0.12.2.
- `npm deprecate @disgmetidev/ristrel@0.12.1 "reason"` marks a version without removing it.
- The site is rebuilt and pushed again as often as needed; nothing else depends on it.
