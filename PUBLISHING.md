# Publishing

State when this file was written (2026-12-22):

| Item | Published | In the repository |
|---|---|---|
| `@disgmetidev/ristrel` | 0.4.0 | 0.4.1: only `themes.css` changes |
| `@disgmetidev/ristrel-icons` | 0.2.0 | 0.2.0, unchanged |
| Extension `disgmetidev.ristrel` | 0.4.0 or earlier | 0.4.0, unchanged (the themes did not change its data) |
| `main` on GitHub | df45ad6 | the 0.4.1 work is committed locally, not pushed |
| Site on `gh-pages` | the 0.4.0 build | rebuilt from this work |

Nothing here has been published by the tools that wrote the code. Every command is yours to run, from the repository root, in this order. Stop at the first error.

## 0. The email in the history (decide before the first push)

Every commit made so far carries the author and committer email of an institutional address, and `main` and `gh-pages` are already on GitHub with it. The repository now commits with the GitHub no-reply address (`git config user.email`, set for this repository only). To use the form GitHub shows in Settings, Emails ("Keep my email addresses private"), run `git config user.email "<id>+disgmetidev@users.noreply.github.com"` before committing again.

To rewrite the commits already made, so that no commit shows the old address, from a clean tree:

```powershell
git filter-branch -f --env-filter "export GIT_AUTHOR_NAME=disgmetidev GIT_AUTHOR_EMAIL=disgmetidev@users.noreply.github.com GIT_COMMITTER_NAME=disgmetidev GIT_COMMITTER_EMAIL=disgmetidev@users.noreply.github.com" -- --all
```
```powershell
git log --all --format="%an <%ae> | %cn <%ce>" | Sort-Object -Unique
```
Expected: one line, with the no-reply address.

```powershell
git push --force-with-lease origin main gh-pages
```

What this does not remove: a clone, a fork or a cache made earlier keeps the old commits; GitHub keeps commits reachable by their old hash until its own garbage collection (a request to GitHub support removes them sooner); and the registry of npm shows the email of the npm account for versions already published (`npm view @disgmetidev/ristrel maintainers`). That cannot be edited on a published version. For future versions, change the email of the npm account in its settings before publishing. The extension and the packages carry only `disgmetidev` as author.

### Alternative: delete the GitHub repository and upload it again

Cleaner for GitHub: the old commits stop existing there, so no hash, pull request view or cached page of the repository shows the old address. It costs issues, stars, watchers and the Pages settings, and the package pages on npm that point to the repository keep pointing to the same address, which works again once the repository is back with the same name. Clones and forks made before stay as they are.

1. In the browser: Settings of the repository, Danger Zone, Delete this repository. Then create a new empty repository with the same name `ristrel` (no README, no license).
2. Rewrite the local history as in the command above (`git filter-branch ... -- --all`), or start from one commit if you do not want the old history at all:

```powershell
git checkout --orphan fresh
git add -A
git commit -m "Ristrel 0.4.1"
git branch -M main
```
3. Push to the new repository:

```powershell
git push -u origin main
```
4. The site: in `..\ristrel-pages`, do the same (rewrite with the same `filter-branch` command, or an orphan branch named `gh-pages` with one commit), then `git push -u origin gh-pages`. In the repository Settings, Pages, choose the branch `gh-pages` again.
5. Check that no commit shows the old address: `git log --all --format="%ae" | Sort-Object -Unique`, and on GitHub open the commits page.

Neither route changes the email that the registry of npm shows for 0.4.0 and for icons 0.2.0: it belongs to the published versions and is not edited, and `npm unpublish` of a version older than 72 hours is not allowed. The only way to stop showing it in the future is to change the email of the npm account (Account, Profile, and set the public email to none) before the next `npm publish`.

## 1. Checks before anything leaves the machine

```powershell
git status --short
```
Expected: nothing listed. The work is in local commits.

```powershell
npm test
```

```powershell
npm run test:package
```

```powershell
npm pack --dry-run -w packages/ristrel
```

It lists the stylesheets in `dist`, `behavior`, `cli`, `tokens/tokens.json`, the README, the changelog and the license.

## 2. Push main

```powershell
git push origin main
```
(If you rewrote the history in step 0, this is already done by the force push.)

## 3. npm package

You are asked for the one-time code of your two-factor authentication.

```powershell
npm publish --access public -w packages/ristrel
```
```powershell
npm view @disgmetidev/ristrel version
```
Expected: 0.4.1. The icons package and the extension do not change and are not published again.

## 4. Site

The pages load the CDN address of 0.4.1, so this comes after step 3.

```powershell
npm run build -w web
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
git -C ..\ristrel-pages commit -m "Publish Ristrel 0.4.1"
```
```powershell
git -C ..\ristrel-pages push origin gh-pages
```
(The commit in `..\ristrel-pages` uses the identity of that checkout: run `git -C ..\ristrel-pages config user.email "disgmetidev@users.noreply.github.com"` first.)

## 5. Checks after publishing (read only)

```powershell
node scripts/verify-published.js
```

It asks the registry for both versions, installs both packages in an empty temporary folder and resolves every export, asks the Marketplace for the version of the extension, requests every page in the sitemap and checks that the home page shows the version.

By hand:

```powershell
npm view @disgmetidev/ristrel dist-tags
```
```powershell
npm run links -w web
```

## If something goes wrong

- A package published by mistake can be deprecated with `npm deprecate`, and unpublished within 72 hours; a published version number is never reused.
- A site published by mistake is reverted with `git -C ..\ristrel-pages revert HEAD` and a push.
