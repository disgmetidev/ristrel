# Publishing 0.7.0

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.6.0 | 0.7.0 (new visual direction, screens and motion files, examples) |
| `@disgmetidev/ristrel-icons` | 0.2.0 | 0.2.0, no change: not published again |
| Extension `disgmetidev.ristrel` | 0.6.0 (check the Marketplace) | 0.7.0 |
| Site on `gh-pages` | the 0.6.0 build | rebuilt from this work |

Every command is yours, from the repository root, in this order: tests, git, npm, extension, site. The package goes before the site because the site and the examples name 0.7.0 on the CDN. Stop at the first error. Where a step says CODE, the tool asks you for a one-time code or a token, and you type it.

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

```powershell
git add -A
```
```powershell
git status --short
```
Read the list before the commit. `diagnosis/visual` holds 8 MB of captures: leave it out with `git restore --staged diagnosis/visual` if you do not want it in the history.

```powershell
git commit -m "Ristrel 0.7.0: new visual direction, screens and motion, examples in the package"
```
```powershell
git push origin main
```
```powershell
git tag -a v0.7.0 -m "Ristrel 0.7.0"
```
```powershell
git push origin v0.7.0
```

## 3. npm (CODE: the one-time code of your two-factor authentication)

```powershell
npm publish --access public -w packages/ristrel
```
```powershell
npm view @disgmetidev/ristrel version dist-tags
```
Expected: 0.7.0 and `latest: 0.7.0`.

```powershell
Invoke-WebRequest -UseBasicParsing -Method Head https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.7.0/dist/ristrel-all.min.css | Select-Object StatusCode
```
Expected: 200.

## 4. Extension (CODE: your Marketplace token and your Open VSX token, typed by you)

```powershell
npm run vscode:package
```
```powershell
npx --yes @vscode/vsce@4.1.1 publish --packagePath vscode/ristrel-0.7.0.vsix
```
```powershell
npx --yes ovsx publish vscode/ristrel-0.7.0.vsix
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
git -C ..\ristrel-pages commit -m "Publish Ristrel 0.7.0"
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

- A version on npm cannot be replaced. If 0.7.0 has a mistake, fix it and publish 0.7.1.
- `npm deprecate @disgmetidev/ristrel@0.7.0 "reason"` marks a version without removing it.
- The site is rebuilt and pushed again as often as needed; nothing else depends on it.
