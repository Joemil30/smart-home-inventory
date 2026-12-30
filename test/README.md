# Tests

## Stocked review

Run `node test/stocked-review.cjs` from the project root. Use Node, Git with the `stocked-v66` tag, Playwright and Chrome. The runner honors `PLAYWRIGHT_MODULE` and `CHROME_PATH`. It also looks for the bundled Codex runtime and the normal Windows Chrome installation. The command checks the local workflow files, parses the app, builds one offline Everyday preview, prints its SHA-256 and runs the upgrade, independent restore, Everyday, shelf and checkout suites. It exercises both intercepted source files and the standalone document in disposable profiles. Missing dependencies or a changed preview fail the run.

This command checks behavior. Codex coordinates the independent review separately using [the project instructions](../AGENTS.md#stocked-review-workflow) and [the named reviewer](../.codex/agents/stocked_reviewer.toml).

1. For a first encounter run `node test/stocked-review.cjs --preview`. Give the reviewer just the offline path, digest, isolated browser setup and household task. Keep the build fixed while the reviewer works. Use a fresh 390 × 844 context with external traffic and service workers blocked. Start the data reviewer separately for changes that affect saved records.
2. After the first attempt, compare against [the product guide](../docs/stocked/product.md) and the expected household outcome. Reproduce reported problems. Check the route through the item's name, the checkbox and an independent entry such as Inventory. Count what actually remains after reopening. Check an unrelated purchase as a control.
3. Rebuild after repairs. Run the full command and repeat failed tasks plus a variation on the same digest. Use the wider suites below for regressions and the simulated four-member test for sync. Keep browser traces and fixtures with personal content outside this public repository. Record the reviewer path, observed results and gaps in the handoff.

The checkout suite covers the historical Everyday checks in the project runner. The sample’s photo, receipt and date examples are local simulations. Assess first-time comprehension and camera reliability separately with consenting participants and real devices.

## Shelf scans and search

Run `node test/shelf-test.js` with the same browser dependencies. It serves the actual scanner and OCR assets on loopback. A generated EAN and a package date travel through a canvas video track. The real decoders run without opening a physical camera or contacting a provider. The checks include multiple dates on one camera session, stopping the camera on background, cancel, barcode lookup, partial save and retry, egg units, a second location, search and duplicate prevention. Keep `STOCKED_SCREENSHOTS` outside the repository. The offline review file uses sample inputs. Try glossy, curved and faint dates on a physical phone separately.

## Phone release checks

Run `node test/phone-release.cjs chromium` and `node test/phone-release.cjs webkit` with Playwright, Git and the `stocked-v68` tag available. The WebKit run requires Playwright’s matching WebKit browser. Both use a fresh mobile context, an allowlisted loopback site and a local proxy that refuses external requests. The test serves the actual prior shell, checks the refresh prompt and compares seven stored sections after updating. Then it cuts the local connection and finishes an interrupted purchase. Set `STOCKED_SCREENSHOTS` to a private directory for screenshots. Native phone controls still require a separate trial.

Run `node test/mixed-checkout.cjs` for v66 and current browser clients on the same synthetic shared cart. The real adapter talks to an in-memory revision checker. Test interrupted cartons, level-based milk, competing split quantities, conflict review and reopening. Also run the separate PostgreSQL household suite. A successful simulation provides no evidence about live provider availability.

Only after a release is authorized, set `STOCKED_LIVE_SMOKE=1` and run `node test/release-smoke.js`. It compares deployed assets and tests the public shell in a fresh browser with disposable device data. Never sign into a real household for this check.

## Everyday shopping

List photos are covered by `node test/checkout-test.js` and the isolated four-member `node test/kitchen-sync-test.js`. Check both Catalog entry points, a past product without stock, cancellation, list and cart integrity, wrong store, invalid image, metadata removal, duplicate imports and fresh-device sync. For a scale check use generated thumbnails and a synthetic store. Never commit a real photo pack. The pack is a JSON object with `format` set to `stocked-list-photos/1`, the visible `store` name and a `photos` array. Each object supplies an exact `name`, a JPEG data URL in `photo` and an optional boolean `similar` (defaults to true). Limits are 12 MB, 200 entries, 640 px per side and 450,000 characters per photo. Match existing names only. Reopening a pack skips prior saves.

Run `node test/checkout-test.js` for the Everyday audit regression scenarios, including request and carton math, dates, matched scans, interruptions, stock by location, substitutions and the yogurt task. The source run intercepts requests on loopback and replaces recognition with controlled results. Run `node test/checkout-test.js local-review/everyday/Stocked-Everyday.html` after building the demo to exercise the same tasks offline with the sample recognition controls. Both runs use fresh browser contexts. They do not measure real image recognition, camera permissions on iOS or usability by new shoppers.

Run `node test/everyday-test.js` from the repository root with Chrome and Playwright configured as below. The test uses the actual app, intercepted loopback requests and a disposable database. It covers search and scoping, two locations, cancel, interrupted checkout and reload, double add, finish and Undo, a second store, General, checked history, map, errands, 220+ products, ranking, different barcodes, different pack sizes, mobile widths and text scaling. The history assumptions that changed are recorded in [ADR-003](../docs/ADR-003-SHOP-AND-STOCK.md).

Run `node test/kitchen-sync-test.js` separately with PGlite. Keep the four-member test for a request placed in At home, seen in Catalog, picked up elsewhere and put away from a different session. It also checks that an unselected cart line survives. Open location groups should allow refresh. An open edit or checkout dialog should defer it.

Run `node test/everyday-preview.cjs` to generate `local-review/everyday/Stocked-Everyday.html` from the current app, inline stylesheet, bundled recipe art and a synthetic fixture. On the review machine, the 16 local product images are numbered 0 through 15 in `local-review/costco-demo/pictures`. Other checkouts use neutral initials when images are absent. The generated document has a dedicated database and starts on the sample Costco list. Reopening preserves edits where the browser supports file storage. Use a disposable profile for a clean run.

## Household preview

From the repository root run `node test/preview.cjs` to build two portable HTML copies under the ignored `local-review/v64/` folder. `node test/household-preview-test.js` rebuilds both and uses a disposable, offline Chromium context. It exercises the sample kitchen, a quantity shortfall, location filtering, the cart, partial checkout, receipt choices, rejection of an occupied restore, fresh restore and the optional six-location setup. These tests do not use live providers, a real iPhone or a shared household. Use `PLAYWRIGHT_MODULE` and `CHROME_PATH` to select local installations.

## Isolated restart walkthrough

`node test/restart-review.js` uses Playwright to exercise a synthetic kitchen, record observed values in `observations.json` and capture 49 screen states. Set `STOCKED_SCREENSHOTS` to a dedicated output directory (files with the same names will be replaced). Set `PLAYWRIGHT_MODULE` and `CHROME_PATH` as needed. Optional `AXE_PATH` points to a local `axe.min.js` (reviewed with axe-core 4.10.3). No remote host or browser profile is required. Workers are blocked for this walkthrough. Run the regular worker and upgrade tests separately.

This diagnostic is deliberately separate from the pass/fail runner. It records product contradictions instead of asserting them as desired behavior. The shelf-photo intent test stubs only the recognition result, receipt review uses constructed rows, and some secondary views open via app functions. Read [the findings and proposed acceptance tests](../docs/RESTART.md) before interpreting its results. Dates, ordering and counts on screen can vary by run.

## Existing suites

The unreleased account foundation has separate suites:
`accounts-ui-test.js` (actual browser UI, simulated Supabase transport) and
`accounts-db-test.js` (actual embedded PostgreSQL, synthetic auth identities).
See [account test setup and limits](../docs/ACCOUNT_SETUP.md). These do not prove
production email delivery or live multi-device sync. The database suite requires
PGlite. Run both account suites separately before an account release; the regular
browser runner covers the deployed pantry application, not these staged features.

`account-security-db-test.js` checks server MFA enforcement and transactional
account deletion. `account-deletion-function-test.js` executes the actual Edge
Function handler against controlled upstream responses (requires Node 22.13+).
The three `hosted-*-test.js` scripts are opt-in staging tests that write synthetic
data and delete their disposable test accounts. They are never included in the
ordinary local runner. See `docs/ACCOUNT_SETUP.md` for credentials, sequencing,
cleanup and the limits of hosted verification.

```sh
sh test/run.sh
```

Every suite serves the repo over a local HTTP server, opens the real
`index.html` in headless Chromium, and calls the app's **own** functions.
Nothing is mocked. A test can only pass if the shipped code behaves — which is
why these have caught real bugs rather than describing intentions.

Off this machine, point them at your own install:

```sh
PLAYWRIGHT_MODULE=playwright CHROME_PATH=/path/to/chrome sh test/run.sh
```

| suite | what it protects |
|---|---|
| `verify` | the broad one — boot, barcode round-trip, receipts, expiry, voice, date OCR, sync, backup, search |
| `aisle-test` | aisle grouping and per-store walk order, recipe match ratios, week-based planning |
| `cat-test` | `guessCat` — 72 real product names, each asserted into the right aisle |
| `sheet-test` | full-screen sheets + back arrow, drag-reorder, photo framing, the photos/compact toggle |
| `catalog-test` | the shared catalog spine and per-store lists |
| `home-test` | the Home dashboard and its counts |
| `import-test` | the `my-list.json` seed: merges without overwriting a real household |
| `backup-test` | export/restore round-trips, including the self-contained HTML snapshot |
| `sw-test` | **the update path** — installs, ships a new build, asserts it's noticed, applied, and still works offline |
| `update-test` | the Settings update card, and that a clean reinstall never eats your data |
| `theme-test` | light/dark override beating the phone, and the status-bar colour following the app |
| `ai-test` | model auto-pick, dead-model healing, quota-error wording |
| `history-test` | per-store history, the confirm layer, and editing/merging history records |
| `insights-test` | the eaten/wasted maths, rankings, date windowing, and the spending guard |
| `map-test` | zones-as-locations, pin placement, and that the map maintains itself |
| `shop-test` | the missed band, low-stock thresholds, and the running total |
| `storemap-test` | the aisle map, per-store aisle names, and store colour/badge |
| `recipe-test` | JSON-LD import, the CORS fallback, ratings and times-cooked |
| `calendar-test` | month-grid layout maths, day tinting, and list progress |
| `urlaction-test` | URL actions, the share target, and that links can only *add* |
| `latest-test` | buying rhythm, unified search, plain lists, sharing, low-stock chip, impact, translation |
| `recipe-pro-test` | scaling, units, nutrition, cooking mode, recipe imports and organization |
| `household-test` | v61 upgrade preserving all eight stores with 500 items; four responsive sizes; local and uploaded covers; broken-image fallback; recipe tabs and shopping context |

The household upgrade suite requires Git and the `stocked-v61` tag (`git fetch --tags`
in a shallow/new checkout). Its fixture is synthetic and runs in a disposable
browser context; it never opens or changes the production household. Screenshots
go to `STOCKED_SCREENSHOTS` or the workspace's `outputs/stocked-v62` directory.

Test servers must serve `.css` as `text/css` and `.webp` as `image/webp`.
The app now has a separate design stylesheet and locally bundled food imagery;
testing only inline HTML no longer verifies its actual presentation.

`syntax-check` runs first and is not a browser suite: it parses `index.html`'s
inline script, `sw.js` and the manifest, and reports a real file line. Without
it a stray bracket surfaces as every suite failing with `S is not defined`,
which points at nothing.

`genlist.js` is not a test — it regenerates `my-list.json` from the shopping
list in its header, by driving the app's own `addStore`/`addToList`/
`recordCatalog` so the records are exactly the shape the app produces.

## Adding one

Copy the header of any suite (server + browser boot), then drive the app
through its real functions and assert on real DOM. Two habits worth keeping:

- **Read computed styles while the element is still attached.** Detaching
  first resets them and you'll chase a phantom failure.
- **Derive versions and cache names from the source**, never hardcode them —
  `verify` and `sw-test` read `CACHE` out of `sw.js`, because hardcoding it is
  exactly how a suite ends up asserting against a version the app dropped.
# Cloud kitchen tests (unreleased)

Run `node test/kitchen-db-test.js` for the private/shared database protocol, and
`node test/kitchen-sync-test.js` for real browser/IndexedDB + PostgreSQL integration.
Use the same `PGLITE_MODULE`, `PLAYWRIGHT_MODULE` and `CHROME_PATH` environment
variables as the account suites. These are separate from `test/run.sh` because
they require the extra PGlite development dependency.

Auth is synthetic in the integration test; SQL/RLS, storage, outbox, transfer and
the app are real. This is not a substitute for hosted JWT/email or concurrent
PostgreSQL tests. Fixtures never touch the live app's browser data. See
`docs/ACCOUNT_SETUP.md` for hosted gates and rollback.

## Review 3 regression walkthrough

Run `node test/review3-test.js` with the same Playwright and Chrome settings as the other suites. Keep the `stocked-v66` tag available. The test intercepts browser requests, uses disposable profiles and compares v66 with the checkout using the same synthetic kitchen. It saves before and after screenshots under the ignored `local-review/review3/` directory. It also checks an independent JSON restore, interrupted checkout, Undo across reload, store-specific quantities, old recipe records, quantity deductions, mocked photo recognition, narrow layouts and keyboard entry. The enlarged text check overrides selected font sizes. Device text scaling and screen readers still need separate testing.
