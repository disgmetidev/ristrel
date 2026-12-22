# Publishing 0.6.0

State when this file was written (2026-12-22; npm view showed 0.5.0 as latest):

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.5.0 | 0.6.0 (recipes, extras, utilities, layout options) |
| `@disgmetidev/ristrel-icons` | 0.2.0 | 0.2.0, no change since: not published again |
| Extension `disgmetidev.ristrel` | 0.5.0 (check the Marketplace) | 0.6.0 (data for the new classes, attributes and utilities) |
| `main` on GitHub | behind | the local commits of this work |
| Site on `gh-pages` | the 0.5.0 build | rebuilt from this work |

Nothing here has been run by the tools that wrote the code. Every command is yours, from the repository root, in this order: npm first, then the extension, then the site (the site and the extension name 0.6.0 and the new files, which must exist on the CDN first). Stop at the first error. Where a step says CODE, the tool asks you for a one-time code or a token, and you type it.

## 1. Before anything leaves the machine

```powershell
git status --short
```
Expected: nothing listed.

```powershell
npm test
```
```powershell
npm run test:package
```
```powershell
npm pack --dry-run -w packages/ristrel
```
Expected: 38 files, no `diagnosis`, `docs/internal`, `tests` or `.env`.

```powershell
node -e "for (const f of ['packages/ristrel/package.json','vscode/package.json','web/package.json']) console.log(f, JSON.parse(require('fs').readFileSync(f,'utf8')).version)"
```
```powershell
Select-String -Path package-lock.json -Pattern '"version": "0.6.0"' | Select-Object -First 3
```
```powershell
Select-String -Path README.md,packages/ristrel/README.md,docs/getting-started.md,packages/ristrel/CHANGELOG.md,vscode/CHANGELOG.md -Pattern '0\.6\.0' | Select-Object -First 8
```

## 2. git

```powershell
git push origin main
```
```powershell
git tag -a v0.6.0 -m "Ristrel 0.6.0"
```
```powershell
git push origin v0.6.0
```
No tag for the icons package (unchanged) or for the extension.

## 3. npm (CODE: the one-time code of your two-factor authentication)

```powershell
npm publish --access public -w packages/ristrel
```
```powershell
npm view @disgmetidev/ristrel version dist-tags
```
Expected: 0.6.0 and `latest: 0.6.0`.

```powershell
npm view @disgmetidev/ristrel@0.6.0 dist.fileCount files
```
Expected: 38 files, including `llms.txt`, `llms-full.txt`, `cli/check.js` and `dist/ristrel-patterns.min.css` and `dist/ristrel-extras.min.css`.

## 4. CDN (read only)

```powershell
node -e "const f=['ristrel.css','ristrel.min.css','ristrel-all.min.css','ristrel-primitives.css','ristrel-primitives.min.css','ristrel-labels.css','ristrel-labels.min.css','ristrel-surfaces.css','ristrel-surfaces.min.css','ristrel-overlay.css','ristrel-overlay.min.css','ristrel-patterns.css','ristrel-patterns.min.css','ristrel-themes.css','ristrel-themes.min.css','ristrel-utilities.min.css','ristrel-extras.css','ristrel-extras.min.css'];(async()=>{for(const n of f){const r=await fetch('https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.6.0/dist/'+n);console.log(r.status,n)}for(const p of ['behavior/index.js','behavior/toast.js','behavior/scroll.js','tokens/tokens.json','llms.txt','llms-full.txt']){const r=await fetch('https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.6.0/'+p);console.log(r.status,p)}})()"
```
Expected: 200 on every line. If one is slow to appear, purge it (no login needed) and run it again after a minute:

```powershell
Invoke-WebRequest -UseBasicParsing https://purge.jsdelivr.net/npm/@disgmetidev/ristrel@0.6.0/dist/ristrel-patterns.min.css | Select-Object -ExpandProperty Content
```
(Replace the file name for another file. An address without a version, `@latest`, is cached for longer: purge `https://purge.jsdelivr.net/npm/@disgmetidev/ristrel/dist/ristrel-all.min.css` if you use it.)

## 5. Extension (CODE: your Marketplace token and your Open VSX token, typed by you)

The extension changed (data for the pattern classes, `data-rl-justify`, `data-rl-collapse`, `data-rl-hover`, `data-rl-order`; changelog), so it takes the new version 0.6.0, already set in `vscode/package.json` and `vscode/CHANGELOG.md`.

```powershell
npm run vscode:package
```
```powershell
npx --yes @vscode/vsce@4.1.1 publish --packagePath vscode/ristrel-0.6.0.vsix
```
(CODE: `vsce` asks for or reads your Personal Access Token.)

```powershell
npx --yes ovsx publish vscode/ristrel-0.6.0.vsix
```
(CODE: `ovsx` needs your Open VSX token, through `-p` or the `OVSX_PAT` variable that you set yourself.)

## 6. Site

The pages load the CDN address of 0.6.0, so this comes after step 3.

```powershell
npm run build -w web
```
```powershell
node -e "const fs=require('fs');const s=fs.readFileSync('web/dist/sitemap.xml','utf8');console.log((s.match(/<loc>/g)||[]).length+' addresses in the sitemap');for (const f of ['llms.txt','llms-full.txt','recipes/index.html','docs/ai.html','lib/dist/ristrel-all.min.css']) console.log(fs.existsSync('web/dist/'+f)?'ok  ':'MISSING', f)"
```
Expected: 95 addresses and no line says MISSING.

```powershell
git -C ..\ristrel-pages config user.email "disgmetidev@users.noreply.github.com"
```
```powershell
robocopy web\dist ..\ristrel-pages /MIR /XD .git /XF .git
```
(`robocopy` returns 0 to 7 when it worked.)
```powershell
git -C ..\ristrel-pages status --short
```
```powershell
git -C ..\ristrel-pages add -A
```
```powershell
git -C ..\ristrel-pages commit -m "Publish Ristrel 0.6.0"
```
```powershell
git -C ..\ristrel-pages push origin gh-pages
```

After a minute:

```powershell
node -e "(async()=>{for(const p of ['llms.txt','llms-full.txt','recipes/','docs/ai.html','components/patterns.html','docs/installation.html']){const r=await fetch('https://disgmetidev.github.io/ristrel/'+p);console.log(r.status,p)}})()"
```
Expected: 200 on every line.

## 7. Checks after publishing (read only)

```powershell
node scripts/verify-published.js
```
```powershell
npm run links -w web
```
```powershell
npm view @disgmetidev/ristrel dist-tags
```

## If something goes wrong

- A version on npm cannot be replaced. If 0.6.0 has a mistake, fix it and publish 0.6.1.
- `npm deprecate @disgmetidev/ristrel@0.6.0 "reason"` marks a version without removing it.
- The site is rebuilt and pushed again as often as needed; nothing else depends on it.
