# Maintaining Stocked's release history

## Find a saved version

[GitHub history](https://github.com/Joemil30/smart-home-inventory/commits/claude/cold-room-pwa-mpph5h/) lists code checkpoints called commits. Editing a file does not automatically create one. A push sends local commits to GitHub. A tag labels a chosen checkpoint. A deployment publishes the application. Grocery edits stay in the device kitchen unless sync is already configured or you explicitly transfer them.

Open a version below to inspect its files without changing either installed copy. In the existing app use Profile → Settings → App version to check the cached version. The July comparison app at `/old/` is separate from these tags. Avoid opening old application code against a working kitchen.

Every production deployment must leave two records:

1. A section in `CHANGELOG.md` that explains the visible and technical changes.
2. A branch named `release/stocked-vNN` that preserves the exact deployed files.

## Preserved releases

| Version | Git tag / snapshot branch | Summary |
|---|---|---|
| [v69 publishing retry](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v69-r2) | `stocked-v69-r2` / `release/stocked-v69-r2` | Same app files as v69, published through an ARM Linux runner |
| [v69](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v69) | `stocked-v69` / `release/stocked-v69` | Shelf barcode and date scanning, cleaner Catalog names, local search and clearer updates |
| [v68](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v68) | `stocked-v68` / `release/stocked-v68` | List photos, photo conflict review and past lists in Catalog |
| [v67](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v67) | `stocked-v67` / `release/stocked-v67` | Everyday shopping, inventory, resumable checkout, pack counts and scan review |
| [v66](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v66) | `stocked-v66` / `release/stocked-v66` | Reusable checked items by store and owner invitation shortcut |
| [v65](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v65) | `stocked-v65` / `release/stocked-v65` | Home Screen sign-in for existing households, membership recheck after switching tabs |
| [v64](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v64) | `stocked-v64` / `release/stocked-v64` | Opt-in family accounts, shared store lists, checklist import and cart recovery |
| [v63](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v63) | `stocked-v63` / `release/stocked-v63` | Receipt review, quick kitchen checks and family starter guide. Accounts included but disabled |
| [v62](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v62) | `stocked-v62` / `release/stocked-v62` | Household design, local recipe imagery, clearer inventory and shopping, portable backup updates |
| [v61](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v61) | `stocked-v61` / `release/stocked-v61` | Recipe studio, serving scaling, conversions, cooking mode, light default |
| [v60](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v60) | `stocked-v60` / `release/stocked-v60` | Connected food experience |
| [v59](https://github.com/Joemil30/smart-home-inventory/tree/stocked-v59) | `stocked-v59` / `release/stocked-v59` | Baseline preserved before the connected-experience releases |

The log records shipped versions, not every keystroke or household-data edit.
Each Git commit retains its exact source changes. Never move a release tag to
different files after publishing it.

## Release procedure

1. Start from the current live deployment branch: `claude/cold-room-pwa-mpph5h`.
2. Make changes on a separate feature branch.
3. Update the cache version in `sw.js` so installed phones receive the release.
4. Add the new version to `CHANGELOG.md` before committing.
5. Run the full browser suite and phone-sized visual checks.
6. Commit the reviewed release and create `release/stocked-vNN` and tag `stocked-vNN` at that commit. Push both snapshots as well as the deployment branch.
7. Push the release commit to `claude/cold-room-pwa-mpph5h`.
8. Wait for the GitHub Pages workflow and smoke-test Home, Inventory, Recipes,
   recipe-to-shopping, refresh, and offline startup on the live URL.

## Rollback

If a critical flow fails after deployment, revert the release commit and push the
revert to the deployment branch. Do not rewrite the deployment branch's history.
The preceding `release/stocked-vNN` branch is the source of truth for the last known-good files.

Rollback triggers: the app cannot boot, an upgrade changes existing household
records, core capture/shopping/recipe flows fail, or the new shell cannot launch
offline after installation. A rollback must ship a changed service-worker cache
version so installed clients notice it. Never clear IndexedDB as a rollout fix.

This project has no production error-rate/latency telemetry or on-call system.
Do not report those metrics as nominal without evidence. The release gate is
local browser testing plus post-deploy checks; the current GitHub Pages workflow
publishes files but does not run the test suite. Real-device camera and shared
household concurrency remain separate validation work.

## Required release evidence

- Full test result
- Deployment workflow result
- Live URL and deployed commit
- Smoke-test result
- Any known limitations carried into the release
