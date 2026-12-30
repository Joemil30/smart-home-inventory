# Stocked handoff

## Current checkpoint · v69 local review · 2026-12-30

The public site still serves v68. This is a local candidate with a new shell version. Do not publish it or change a household using historical permission. Follow [release history](docs/RELEASE_HISTORY.md) for an authorized rollout. Existing installations can check Profile → Settings → App version. Finish open edits and reopen from the same Home Screen icon after an update. A version change does not select a shared kitchen.

Start at Inventory → Scan a shelf for new stock or Scan dates for existing packages. Confirm each proposal. See [the interaction decision](docs/ADR-003-SHOP-AND-STOCK.md) and [tests](test/README.md). Barcode frames and date recognition stay local. An unfamiliar barcode can be looked up through Open Food Facts. Load the reader online first. The standalone practice file uses synthetic groceries and sample scans. Keep all real household data out of the preview and public sources.

Independent mobile review found stale list feedback, unsafe pack units, ambiguous date choices and a retry that allowed the amount to change after the first write. Retests covered the list after a suggested add, distinct store codes and sizes, date-only changes across two matching packages, renamed products, one counted carton and individual eggs, retry and reopen. No changes to origin, database schema, household membership or hosted data. Real iPhone focus, lighting, recognition accuracy and a live family trial are still unverified.

Local evidence includes all 30 runner suites, five additional account and database suites, all 63 simulated shared-kitchen checks, mixed-version checkout, 11 release rehearsal checks and a v68 → v69 offline upgrade in Chromium and WebKit preserving seven sections. Run `node test/stocked-review.cjs` and [the shelf and release suites](test/README.md) again before any follow-up. The final accessibility fix uses the visible Catalog title for the request action. The independent reviewer verified the two sizes, accessible actions and the request on reopen in WebKit. The original request or confirmation may still show the full recorded name. Search is local, with specific date and location patterns.

## Previous checkpoint · v68 published · 2026-12-29

The two Catalog entry points now include entries from checked imports. See [ADR-003](docs/ADR-003-SHOP-AND-STOCK.md). Shop supports individual list photos and a reviewed, additive import under List tools. The product, quantity, current stock and purchase record remain independent of list photography. Private files and household details stay outside the repository. No server or storage migration. Preserve the v67 snapshot and use a new cache version for any rollback.

Local verification covered all 29 runner suites, interrupted mixed checkout, a 90-image synthetic import, the 11-check release rehearsal, and v67 → v68 offline upgrades in Chromium and WebKit. All 63 simulated four-member checks passed on rerun. A prior run hit the intermittent conflict read in the personal-kitchen scenario. Recheck that separately before relying on that timing. The independent product reviewer repeated search, adding a past product, two stores and Profile on mobile WebKit. The integrity reviewer retested metadata removal, disabled Back during a write, competing photos, recovery choice, draft and reload. Run the [local checks](test/README.md) before changes. Physical iPhones, adoption, supplier pack identity and simultaneous live edits remain unverified.

[Pages run 52488966469](https://github.com/Joemil30/smart-home-inventory/actions/runs/52488966469) succeeded. The deployment branch, release snapshot and tag all matched [f082990](https://github.com/Joemil30/smart-home-inventory/commit/f0829909538f5eaba9249a7e841fe1290ea44c2a). All 11 public smoke checks passed on the [live site](https://joemil30.github.io/smart-home-inventory/), including file comparison and the installed v68 shell. A separate, owner-authorized photo import was acknowledged by cloud and checked after reopening. Before and after private exports verified unchanged requests, original catalog batches, household, inventory, log, meals and saved records. No private records belong in release files. Do not repeat this operation using previous permission.

## Previous checkpoint · v67 published · 2026-12-29

The release carries the Everyday workflow into the original app. See [the release log](CHANGELOG.md), [shopping and checkout](docs/ADR-003-SHOP-AND-STOCK.md), [phone checks](test/README.md#phone-release-checks) and [release procedure](docs/RELEASE_HISTORY.md). Keep the same app address and Home Screen icon. Finish open edits, go online and tap **REFRESH** when prompted. Under App version, choose **Check for updates** to check manually. Leave existing household membership and device storage alone.

The release rehearsal in Chromium and WebKit upgraded a v66 phone profile on loopback, compared all seven stored sections and finished an interrupted checkout without a server connection. Independent touch checks covered one carton, two dates, basement milk, a route change and a multipack. One WebKit run needed a second tap after editing a date. On short screens the fixed save area can require scrolling to see the next field. Check these on actual iPhones.

Mixed-version tests reproduced and corrected duplicate shelf writes when a v66 phone failed to close a v67 cart. A competing second carton now waits for the first package to resolve and requires review when the accepted purchase differs. The simulated four-member check passed all 61 checks. No hosted household access, record migration, provider change or data reset. Preserve the v66 snapshot. For critical failures revert through a new cache version as described in release history.

[GitHub Pages run 52484628540](https://github.com/Joemil30/smart-home-inventory/actions/runs/52484628540) succeeded. [Live Stocked](https://joemil30.github.io/smart-home-inventory/) matched [afb2284](https://github.com/Joemil30/smart-home-inventory/commit/afb22840920a392082441b5c1854478a585fdc07) on the checked application files. The deployment branch, `release/stocked-v67` and `stocked-v67` were verified at that commit. All 29 local suites passed, as did the five additional local account and database suites, mixed checkout and both phone release runs. All 11 live smoke checks passed in disposable Chrome, including the installed v67 shell, recipe to Shop, offline checkout and family entry. A separate live WebKit 375 × 667 test kept the basement shelf and date through reload, the original kitchen half, exactly one new purchase and unrelated requests. The tests never signed into a household. They cannot establish installed versions on physical phones, live camera or AI results, or the contents of a real kitchen.

## Previous checkpoint · Review Workflow v2 and Everyday 3 · 2026-12-29 · unreleased

Work on `development/stocked-household`. Follow [AGENTS.md](AGENTS.md#stocked-review-workflow) and [the product guide](docs/stocked/product.md). Run `node test/stocked-review.cjs` for the isolated build and browser checks. See [the test guide](test/README.md#stocked-review) for the separate independent review. A fresh Codex session discovered and invoked `stocked_reviewer`. Its Windows command sandbox could not open Chrome, so that agent critiqued supplied evidence. Two fresh agents using the installed role operated the offline preview independently. Both repeated tasks at 390 × 844 on the final build with SHA-256 starting `0f14920d70228429`.

The prior checkout could lose a draft on the way from a row to a checkbox and retry two 24-egg cartons as 79 eggs. The same interruption now leaves 55 eggs including the original seven, with both new dates and one purchase. Inventory, forgotten items and Catalog offer to resolve the existing request or keep separate stock. The downstairs milk purchase left the kitchen half untouched. Receipt and photo counts show the effect of each pack choice. Switching to ShopRite during a pending Costco yogurt save sends the next egg request to ShopRite. [ADR-003](docs/ADR-003-SHOP-AND-STOCK.md) records the rules.

All 29 suites in `test/run.sh` passed individually on Windows. Checkout passed 28 source scenarios and 30 offline document scenarios. The offline checks included both scan orders and recovery of the second package after a fresh restore. The Everyday suite exercised a delayed list write. Upgrade from v66 and the separate 61-check synthetic four-member run passed.

No live data, deployment, storage migration, service worker or provider changes. The released app remains v66. Keep the offline preview in a disposable profile. Before rollout, verify simultaneous checkout of the same request on separate devices and repeat captures after a trip closes. Test real recognition, consent and camera recovery on iPhones. An uncoached shopper still needs to interpret cartons, date choices and separate stock. Never infer household adoption from the browser checks.

## Previous checkpoint · Everyday audit · 2026-12-29 · unreleased

The development build now uses one purchase editor across list, cart, photo and receipt review. It includes device-local drafts, count reconciliation, multipacks, per-package expiration dates, optional substitutions and retry after partial writes. Catalog edits retain product IDs. At home groups batches by location. Cooking requires a deliberate ingredient match or a chosen substitute. See [ADR-003](docs/ADR-003-SHOP-AND-STOCK.md) and [testing](test/README.md).

Reproduced the audit on the previous offline document with disposable sample kitchens before editing. Both Costco routes now produce 31 eggs from seven, one individual egg produces eight, a matched milk receipt closes the cart request once and the omelet does not count peanut butter as butter. At 390 × 844 the first catalog cards moved from 368 to 237 px, with four visible above the navigation. The sample [offline build](local-review/everyday/Stocked-Everyday.html) uses a new review database and 16 local photos.

All 29 local suites passed, including the v66 upgrade and independent empty-profile restore. All 18 checkout scenarios also passed against the standalone HTML at mobile and desktop widths. The simulated four-member test passed all 61 checks on two consecutive runs after one intermittent failure reading the remote conflict in the earlier personal-kitchen case. Recheck before release. No live provider, camera hardware, physical phone or first-time human trial. A local draft cannot coordinate simultaneous checkout from independent devices. Next run the [uncoached yogurt task](docs/HOUSEHOLD_DIRECTION.md) and test concurrent checkout, separate captures and recovery on disposable devices.

No deployment, production access, database migration, worker update or household changes. The release remains v66. Keep review drafts out of backups and check recovery again before rollout.

## Previous checkpoint · Everyday shopping · 2026-12-29 · unreleased

The development checkout includes Review 3 and the new Shop views. See [ADR-003](docs/ADR-003-SHOP-AND-STOCK.md) before changing product matching, checkout or history. The visible destination scopes new requests. List tools now holds the map and aisle order. Use Catalog to browse by product or store. At home includes live food with no purchases. Inventory offers the same list action beside the stock controls. Checked imports remain distinct. General offers an all-store overview under List tools.

Build the [offline demo](local-review/everyday/Stocked-Everyday.html) with `node test/everyday-preview.cjs` as described in the [test guide](test/README.md). Use synthetic fixtures only. The old server at port 4173 is a different review. The release remains v66. No production access, deployment, worker change or schema migration. New optional fields record purchase trips, package and unit details, and layout preferences. Do not downgrade a profile with new edits. Follow the release and backup procedures before rollout.

All 28 local suites passed, including upgrade, independent empty-profile restore, interrupted checkout and 220+ product search. The separate simulated four-member run passed 61 checks after correcting a refresh guard that blocked updates while location groups were expanded. Opening a product editor or checkout still defers repaint. The offline document was exercised in Chrome with 16 product photos. Testing covered mobile widths 320, 390 and 430 and enlarged text. No physical iPhone, live account, hardware scan or uncoached household trial. Next verify pack interpretation, low stock and duplicate purchase decisions with a shopper. Older undated or ambiguous history remains available without contributing to Most bought. Separate receipt scans and simultaneous independent devices can still produce duplicates.

## Previous checkpoint · Review 3 · unreleased

Today, Inventory and item details use “Expires tomorrow” or a calendar date. Estimates retain an explicit label. The wording change preserves stored dates and confirmation flags. The current data model does not distinguish best-by, sell-by and use-by dates.

The changes live in `index.html` and `assets/household.css` on the development branch. The published release remains v66. The reference archive was compared with Review 2 and the current checkout. Do not copy its application, sample kitchen or embedded assets into the public app. The old localhost server on port 4173 still serves Review 2. Use the separate generated `local-review/review3/Stocked-Review-3.html` and `Comparison.html` for this review where available. The old Review 2 assembly script expects the v66 source.

Today now offers direct find, add and finish actions. Inventory tools are grouped. Finished items retain the previous quantity, location on the record and an event identifier for durable Undo. Discard and inventory corrections stay separate. Restocking is explicit and checks the destination list and cart. List tools groups Share and Paste. Availability, store-specific recipe quantities, shopping contributions, planned portions and cooking review share the same serving calculation. The Costco egg shortcut assumes a 24-pack and supports individual eggs at checkout. Verify other sizes manually. Photo recognition needs a configured provider, connectivity and consent, with a manual fallback.

No schema migration, origin change, deployment or household operations. Optional fields on new edits carry finish events, receipt units and recipe contributions. Old records remain readable. Avoid downgrading an occupied profile after new edits. Before a release, export and validate recovery in an empty isolated profile, check the device and shared paths separately and follow the normal shell and release procedure.

All 27 local suites passed. The v66 fixture test compared full stored items, shopping records and locations after upgrade and an independent empty-profile JSON restore. A separate synthetic four-member PostgreSQL run had one intermittent conflict-read failure, then passed all 58 checks in two consecutive runs. Repeat before release. No live service, physical camera, family device or uncoached user validation. Next evaluate the loop with a family member and verify actual package sizes.

## Previous checkpoint · v66 · 2026-12-27

**Local usability iteration 1 · Review 2** runs at http://localhost:4173/ via the ignored `local-review/stocked-app-demo/serve.cjs`. See that directory's README on the review machine. The demo uses a new synthetic database. No production code, household data or deployment changed. The previous build reproduced an overflowing thumbnail and an unchanged five-egg request. The revised build passed `usability.cjs --live` in disposable Chrome at 320, 390 and 430 px and `verify.cjs` offline. At 390 × 844 the first food starts at 248 px and seven rows fit. The omelet request changed from five to eight eggs on one line. Buying one Costco carton added 24 eggs. Package conversion is specific to this fixture. No hardware or hosted services were tested. Next collect independent review feedback before considering a release.

Use the full Stocked preview in the ignored local-review/stocked-app-demo/Stocked.html for shopping feedback. Its local build.cjs reads index.html, the preview seed and sample photos in local-review/costco-demo/pictures. The earlier standalone list mockup is superseded. The full preview keeps its own IndexedDB database and has cloud scripts disabled. Local verify.cjs exercised offline navigation, alias handling, checked history, checkout to multiple shelves, interrupted write and retry, partial purchase, reload, empty state and fresh demo. Physical devices and household sync remain untested for this prototype. See the [shopping trial](docs/HOUSEHOLD_DIRECTION.md#shopping-trial).

Owner invitation controls are reachable via Profile → Invite & manage family → Invite someone. Invitations remain one at a time. The optional **Keep checked items in history** setting in Shop → Paste list uses separate `checked-list` catalog batches by store. An imported checkmark provides no evidence of a purchase date or actual stock. Avoid treating these records as products in exports, suggestions or image lookup. No database schema migration. Keep private screenshots and notes outside the public repository.

Tested the optional import, duplicate handling, search, adding one item back and recovery after reopening with isolated fixtures. Simulated household checks cover four signed-in shoppers and a fresh installation. Physical iPhone testing is still needed.

## Previous checkpoint · v65 · 2026-12-27

The installed web app may start with its own storage. Use **Open my shared kitchen** directly inside the installation. This opens `account.html?open=shared` for existing users. Keep the storage and account boundaries intact. Recheck the household name and cloud status after a cold reopen. The pilot has live data now. Never use it as a test fixture.

All 26 local suites, account UI tests and 55 simulated sync checks passed. The fresh browser test went through the real returning-member UI with simulated authentication and a local PostgreSQL database, saw the existing store list and recovered it after closing. Physical iPhone behavior remains to be confirmed. Keep Notes until the family trial succeeds.

## Previous checkpoint · v64 family trial · 2026-12-26

The family setup route is `account.html?pilot=family`. Invitation links also enable the pilot in that browser. Ordinary visits keep local storage. The opt-in flag controls UI visibility only. Supabase checks email verification, session, household membership and ownership. See [hosted tests](docs/CLOUD_VERIFICATION.md) for email and database evidence and [trial steps](docs/ACCOUNT_SETUP.md#four-person-pilot). Signup may arrive in Spam as a confirmation link. Support both links and email codes.

Next verify the owner's account and one household, then independent sign-ins on physical phones. Keep Notes until a shared add, reopen, queued change, conflict and recovery all work on the actual devices. List versions are stored in the same database. Independent scheduled backup remains open. Avoid public launch until sender, abuse controls and recovery are ready.

## Historical checkpoint · before the v64 release

**Hosted pilot preparation** · Resumed the existing Stocked staging project on its current plan. Downloaded and verified the pre-resume archive outside Git. Ran a partial local restore of the five protected application tables and 17 routines with synthetic identities. The hosted preflight confirmed an empty application schema, no legacy sync table and the expected authorization helpers. Applied `supabase/household-lists.sql` to staging. Confirmed six RLS tables and tested four synthetic database members within a rolled-back transaction. See [verification evidence](docs/CLOUD_VERIFICATION.md). Account delivery setup and hosted end-to-end device tests remain open. Keep the public config disabled until the pilot signup, isolation and recovery paths are verified.


**Four-person pilot client, local only** · Foreground refresh, signed-in shopper attribution, remembered shared kitchen, queue status and owner-only list recovery are in the development branch. See [pilot steps](docs/ACCOUNT_SETUP.md#four-person-pilot) and [shared sync](docs/ADR-002-PRIVATE-KITCHEN-SYNC.md). The migration is installed on staging. No public deployment yet. Keep the service worker at v64 until the first v64 release. The published app is v63.

**Evidence** · The local kitchen integration test exercises four independent mobile-sized Chromium contexts with PostgreSQL and synthetic Auth, including concurrent adds, cart refresh during typing, offline reconnect, fresh-device recovery and restoring a selected removed line. The security suite checks owner access, MFA, 30-version retention and cleanup. Hosted activation, independent backup and restore, delivery of real account emails and four actual iPhones remain open. Household list text belongs outside the repository.


**Household readiness** · Shop → Paste list now reviews a one-time text copy. Select or enter the store, copy one item per line, review plain text explicitly, then save. Recognized completed entries are skipped. Repeated active or cart lines in the same store are skipped. This is not an Apple Notes connection. The older tracked `my-list.json` is static. Keep new household lists out of source control. Do not assume that device shopping lines transfer to a cloud kitchen. The transfer tool currently handles foods and recipes. Verify a shared list with four separate users, cold reopen, offline edits, reconnection, conflict recovery and a separate restore before retiring the shared note.

**Local v64 preview** · Branch `development/stocked-household`. Requested after the interviews. No live release or household trial. Run `node test/preview.cjs` to produce the [sample](local-review/v64/Stocked-sample.html) and [empty](local-review/v64/Stocked-personal.html) files locally. Each file uses its own database name, excludes account scripts, blocks network requests and bundles recipe artwork. Keep the normal device kitchen separate. The sample shopping screen offers a synthetic receipt. See [review notes](docs/HOUSEHOLD_DIRECTION.md#local-v64-preview) and [restore behavior](notes/05%20Backup%20and%20Restore.md).

**Preview verification** · All 26 local runner suites passed in the Windows review environment. The separate 49-state walkthrough recorded two units for milk, the correct freezer drawer, zero preselected cooking deductions, two missing eggs, a fresh Add action after using the camera for removal, and twelve calendar grids fitting the viewport. Synthetic data only. No hardware, retailer, physical phone, real account or hosted provider validation. The portable files use browser-local storage with a temporary fallback. Never assume they share records with an installed app.

**Published v63** · [App](https://joemil30.github.io/smart-home-inventory/) · [successful Pages deployment](https://github.com/Joemil30/smart-home-inventory/actions/runs/37570175721) · `c696a15536060ac00db278291ea2c83010f14e4a`. The default branch `claude/cold-room-pwa-mpph5h`, `codex/accounts-foundation`, tag `stocked-v63` and `release/stocked-v63` matched. The workflow publishes the repository root on push to that default branch or manual dispatch. No deployment was made in this review.

**Restart update** · The owner clarified that Stocked has never been used for real household tracking. Begin with [the product investigation, evidence and proposed roadmap](docs/RESTART.md). Desktop and phone data recovery is no longer a prerequisite. Neither installed copy has been inspected or modified. Keep both intact and follow [recovery](notes/05%20Backup%20and%20Restore.md) before any data changes. v63 restore can overwrite newer data.

**Next decision** · Compare the [two-shopper scenario](docs/HOUSEHOLD_DIRECTION.md#round-3) with a shared list and a competing app. A single-device test cannot establish that shoppers see each other's edits. The findings below describe v63 unless marked otherwise.

**Shopping follow-up** · In disposable 390 px Chromium with external requests blocked, adding Whole milk ×1 then whole milk ×2 to the same store via `addToList` kept one active line at ×1. Importing a matching synthetic receipt line via `addReceiptItems` put one milk in inventory while leaving the request active. Tapping the visible checkbox opened the Bought it dialog. No OCR, live sync or family devices were tested.

### Completed verification

- Matched public index, worker, guide, CSS, cloud config, cloud adapter, account page and script, kitchens page, manifest, privacy, old index and old worker to source after newline normalization. The opt-in release smoke passed in a disposable profile, including recipe to Shop, check and Undo, refresh, offline inventory/catalog/guide and disabled accounts.
- All 25 entries in `test/run.sh` passed individually on Windows with Node 24 and Chrome. This includes syntax and 24 browser suites. External browser hosts were blocked for local runs. Tests use synthetic records and the existing public seed fixture. Upgrade tests compared eight stores from v61 (500 items) and v62. Both a fresh restore and a stale restore were examined separately.
- Six additional local suites passed with PGlite 0.5.8 and simulated identities or transports where applicable. These cover accounts, kitchens, sync, account UI, MFA enforcement and deletion. October hosted results are [historical](docs/CLOUD_VERIFICATION.md). No hosted mutation or new backend policy verification occurred.
- Compared four views of each tagged version using the same six synthetic foods and four shopping lines in isolated Chromium at 390 px. The navigation proposal already shipped. Retain the four tabs and global add action while observing real use. No evidence yet that another redesign would improve retention.

### Implementation and evidence

Verified means the specific behavior was exercised. It does not establish reliability for a whole feature, physical phone, provider or household.

| Area | Verified behavior | Limits and status |
|---|---|---|
| Inventory and map | Local adds, quantity edits, pack decrement, levels, thresholds, fuzzy search, filters, photo upload, shelf/zone grouping and pin placement/removal. Kitchen check supports Still here, Gone, confirmation, stale edit checks and Undo. | Location photo workflows and routine item moves need physical validation. Check shows up to 80 matches at once. Gone removes an entire entry without logging consumption. No automatic visual reconciliation. |
| Capture | Two ZXing barcode samples, rapid tally and duplicate suppression, receipt review, routing, retry and repeat taps. | Camera, torch, scan accuracy, Open Food Facts coverage, multi-product shelf/counter and receipt recognition require separate device/provider trials. Review retry is distinct from matching the same groceries across two capture methods. |
| Dates | Estimates, parsed dates, calendar, date scanner dialog and opened flag. | Opening a test item shortened its confirmed date while leaving it marked confirmed. One expiry field conflates printed and adjusted dates. OCR assets load lazily. No verified cold offline OCR, continuous product association or full lifecycle history. |
| Shopping | Stores and plain lists, aisle grouping and order, store maps, shop history, stock context, low and missed items, purchase rhythm, totals, sharing text, cached translations and shopping to inventory. | Live translation, OS sharing and collaborative use unverified. Predictions use purchases. They cannot establish consumption. A batch put-away flow across sources remains proposed. |
| Cooking | Local recipes, missing ingredients to Shop, saving, cookbooks, plans, text parsing, structured HTML fixtures, scaling, units, steps and ratings. | Matching names and staples cannot guarantee sufficient amounts. Manual editor, dietary filtering and cooking deductions need end-to-end checks. Sites can block links. Photo import needs provider testing. No verified direct social-video ingestion or post-cook leftover workflow. |
| Automation and insights | Voice parsing and handlers, URL actions, provider fallback logic, light/dark choice, used/wasted rankings, price-based totals and impact arithmetic. | Real Siri, speech recognition, provider cost/quality, push delivery and actual savings remain unverified. Estimates are not measured outcomes. |
| Recovery and cloud | Device exports, standalone snapshot on isolated HTTP, offline shell, update persistence, scoped SQL checks and synthetic outbox/conflict handling. | Restore into an occupied kitchen is unsafe. Production accounts are off. Legacy configuration may still run. See recovery notes. |

### Known issues and recommended order

1. Preserve both originals. Next engineering change should preview conflicts including deletions and household layout, validate all records before writing, preserve a rollback copy, and commit or abort together. Test interrupted writes, unknown versions and repeated restores. Keep seed imports separate.
2. Review public materials before wider sharing. The repository and Pages expose a historical shopping seed (147 catalog records, 25 shopping lines, zero inventory items), generator and project history. Audit what belongs in public distribution. Restrict the Pages artifact to intended files after testing. Removing a file from Pages alone cannot make public Git history private.
3. Keep the pilot device-only. Old `supabase/schema.sql` grants overly broad access. The newer isolated account SQL has separate tables, restricted grants and membership checks. Current hosted policies and any older personal project remain unknown. Keep legacy SQL/functions away from staging. Require verified mail delivery, physical callback tests, independent database restore, retention/deletion review, abuse limits and dependency review before rollout. Recheck AI and image disclosures against actual provider behavior. See [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security).
4. Run the [proposed household pilot](docs/HOUSEHOLD_DIRECTION.md#proposed-household-pilot) after recovery. Focus on missed updates and recovery time. Preserve printed dates independently before relying on freshness recommendations.
5. Keep the static PWA for now. The large inline app shares mutable state and redraws whole views, but portable snapshots embed its source. Extract pure logic incrementally with tests. CSS, recipe assets and cloud code are already separate. The native packaging script omits current assets, guide and cloud config. It is scaffolding only.

---

## Historical handoffs

The dated entries below preserve prior context only. Earlier deployment permissions and timelines do not authorize current work. Start new sessions with [AGENTS.md](AGENTS.md).

## Household pilot release — 2026-10-07

v63 is the device-only household pilot release, preserving v62 data and visual
design. See `docs/RELEASE_V63.md` for release verification and deployment evidence.
New features: Quick kitchen check, directly accessible corrected catalog,
receipt retry protection and shelf memory, `guide.html` with a family routine.
The guide explicitly says one household device for now; no false promise of
cross-device sharing. AI receipt reading still requires the user's provider key.
New families no longer see unsafe/confusing legacy project-key setup instructions.
Existing legacy-configured devices are preserved. Do not clear browser data to
get an update. Bump the service worker on every release and retain release tags.

All account implementation below is bundled but cloud-config.js remains disabled.
The sender/domain question is unanswered. No authority to buy a domain or email
subscription was inferred. Complete the real email, phone and backup/restore gates
before enabling family signup. User has authorized normal implementation,
testing, Git pushes and deployment; don't repeatedly ask for that authorization.

The October 5 statement that production remains v62 is historical after v63
deployment. Check the release evidence and live service worker to confirm status.

## Latest continuation — 2026-10-05

Live remains **v62** on `claude/cold-room-pwa-mpph5h`. New account/cloud work is
on `codex/accounts-foundation`; do not confuse saved development work with a
production release. The user has already authorized implementation, Supabase
setup, GitHub pushes and deployment after verification. No need to ask again
for those routine steps.

Supabase project: `qeqgxuubasxvpdvmvvda` (Stocked staging). Four current SQL files
are applied: accounts-foundation, kitchen-sync, account-security, account-deletion.
`stocked-delete-account` is deployed with gateway JWT verification ON. Never run
the old permissive `schema.sql`, `schema-v2-auth.sql` or legacy delete-account
function on this project. Client config contains only URL/publishable key and
is still disabled. Real user kitchen data was never uploaded.

Completed: private/shared kitchen sync, selected food/recipe copy, durable outbox,
revision conflicts, account UI, TOTP plus backup authenticator, database-enforced
MFA, and account deletion preserving remaining members' shared contributions.
Hosted tests: 26 sync checks, 9 MFA checks, 8 deletion checks. The two synthetic
test accounts were deleted through the app; SQL confirmed no test data remains.
See `docs/CLOUD_VERIFICATION.md`, `docs/ACCOUNT_SETUP.md` and `CHANGELOG.md`.

Next concrete dependency: the user was asked whether they own a domain or email
sender for Stocked. No answer has arrived. Supabase's default sender only reaches
project team members, so do not claim family signup/verification/reset works.
Set up a user-owned sender, verify DNS, then test real mail delivery and phone/PWA
callbacks. Configure independent backups and prove restore before public rollout.
All-authenticators-lost recovery currently needs verified operator assistance;
do not remove a real person's MFA merely because someone requests it.

The user's one-time continuation automation ran and was deleted. There is no
remaining scheduled continuation. Supabase browser changes are finished for now;
the user was told they can close those tabs.

---

The historical context below was written 2026-08-04. Current state above takes precedence.

---

## What this is

A **single-file, offline-first household food inventory PWA**. One family
uses it daily on iPhone home screens. It exists to stop food being wasted:
know what's in the house, what's dying, what you can cook right now, and
what you actually need to buy.

- **Live:** https://joemil30.github.io/smart-home-inventory/
- **Repo:** `joemil30/smart-home-inventory`, branch
  `claude/cold-room-pwa-mpph5h`
- **Deploys automatically on every push to that branch.** There is no staging
  step — every push is on the user's family's phones within seconds. Test
  before claiming done.
- A frozen copy of the 29 July build is served at `/old/` for side-by-side
  comparison, with its own isolated database.

## Why it exists

It was built because his family kept buying food they already had and
throwing out food they'd forgotten. It answers one question — *what's in the
house, what's dying, and what do I actually need* — fast enough to be used
while standing in a shop.

Three constraints were fixed from the start, and they are the reason the app
deserves to exist rather than a feature list: **it works with the network
off**, **it is free with no subscription**, and **the data stays his**. Every
competitor studied fails at least one. Any decision that trades one of these
away for a feature is the wrong trade — check new work against them.

The ambition since grew: from a family tool to something strangers would
choose, good enough for the App Store, designed well enough not to look
homemade, and substantial enough to point at as real work on a college
application. Not a project that demos well — one with a number behind it:
*this many households, this much less waste*. That is why Insights and the
lifetime-impact figure exist at all.

**The interactive kitchen map was his own idea**, not taken from any of the
53 competitor apps he studied. It is the one thing in the app nobody else
has, and it should be protected as such.

**One line:** *Stop wasting food by making what you already own impossible to
forget — offline, free, and private by default.*

## Who you're working for

**A phone-only, non-technical user.** No local git clone, no terminal. Every
instruction has to be "open Safari, tap this, type this" — never "run this
command". He is a high-school student aiming to launch this on the App Store
and use it as a college extracurricular with measurable impact.

He is direct, moves fast, and expects thoroughness. He has said plainly that
the coding is strong but the **design instinct is not** — which is why the
design language is now written down from screenshots *he* chose, rather than
invented. Check work against `notes/13 Design Language.md` instead of
guessing.

## Read these first, in this order

1. `CLAUDE.md` — standing project memory and the non-obvious rules
2. `notes/01 Timeline.md` — full chronological history
3. `notes/13 Design Language.md` — his taste, on record
4. `notes/12 Going Public.md` — what App Store launch actually requires
5. `notes/15 Auth and Hardening.md` — the security work, written but unapplied

`notes/` is an Obsidian vault with `[[wikilinks]]`; it syncs to his phone.

---

## Architecture in one paragraph

Everything is `index.html` (~7,800 lines): markup, styles and app logic in
one file, no build step, no framework. `sw.js` is the offline service worker
(cache-first shell; bump `CACHE` on **every** release or shipped fixes never
reach installed phones). `DB` is a tiny IndexedDB wrapper with an in-memory
fallback for `file://`. **Zones (a shelf, a drawer) are locations carrying a
`parent`** — not a second hierarchy — so `item.loc` keeps working everywhere;
items gained `spot` {x,y} for map pins. Every shelf dropdown renders through
`locOptions()`. `test/` is 22 Playwright suites (629 assertions) that boot the
real `index.html` and call the app's own functions — nothing is mocked.
`sh test/run.sh` runs all of them; `syntax-check` runs first and reports a
real line number.

## Rules that must not get re-broken

These each cost real debugging once already.

- **Bump `CACHE` in `sw.js` on every release.**
- **`guessCat` must match whole words, specific phrases before general ones.**
  "cola" ⊂ chocolate, "egg" ⊂ eggplant, "tortilla" ⊂ tortilla chips,
  "tomato" ⊂ tinned tomatoes — all were live bugs.
- **The confirm belongs on the tap, not in the data funnel.** `deplete()` and
  `tossItem()` must stay dialog-free; ask in `tapDeplete()`/`tapToss()`.
  Voice never confirms on purpose.
- **`confirmed()` lives on its own `#cdlg`**, and its close handling has two
  guards for a real async bug. Don't simplify them.
- **Store tabs come first, General LAST.**
- **Translations never overwrite `name`** — the catalog is keyed on canonical
  name, so a translated name forks every history record.
- **URL actions can only ADD.** Nothing reachable from a query string may
  consume, delete or overwrite.
- **iOS never re-reads the manifest** for an existing home-screen icon.
- **`github.com` ≠ `github.io`.** Always give him the `.io` link.
- **"Stocked" is already a shipping App Store app.** The name cannot ship.

---

## Everything he has asked for, in order

1. Fix wonky photos; switch off dark-mode default; rename ShelfLife → Stocked
2. Light/dark switch in Settings; icon design options
3. Which external tools would improve development (Obsidian, iCloud sync)
4. Per-store history as a first-class surface; confirmations on destructive
   taps; everything in history editable; import his old 147-item written list;
   General tab last
5. "Is Claude design the way to go? Your design skills kinda suck"
6. Resume/marketing copy for the app
7. How to make it a real independent app, App Store ready, with proper
   privacy and security and accounts
8. Can Claude control his laptop/browser? Is this ChatGPT-only?
9. **53 App Store screenshots** of competitor apps → extract the design
   language and every feature → "ask me about every single one"
10. Build all 30 selected features; "do it all, don't stop"
11. Old and new versions installed side by side to compare
12. "What hasn't been done yet?" — twice, and both times the honest answer
    included things I had wrongly implied were finished
13. Go deep on the datasets, memory, search and AI integration
14. **Transform smart search; integrate AI to the max with zero cost**

## The design language, in one line

Big bold left-aligned title → search → chip row → sectioned photo cards.
Real photography over illustration. **Colour only ever means something, and
is always paired with a word.** Floating pill nav. Split −/+ footer on tiles.
Section headers carry counts. Full detail in `notes/13`.

---

## What is built

50 features counted; 32 of them added on 4 August. Highlights:

- **Interactive kitchen map** — photograph a shelf, tap food onto where it
  sits; pins read live so the map maintains itself
- **Buying rhythm** — learns how often you buy things, predicts what you're
  due for. **Median, not mean** — `[7,7,7,300,7]` means 7 days, not 66
- **Insights** — eaten vs binned, most wasted, spending, lifetime impact vs
  the UNEP 20–36% household range
- **Store map** — your list drawn as the walk, per-store aisle names/colour
- **Recipe import** — schema.org JSON-LD, with an honest paste fallback when
  CORS blocks the fetch
- **Siri with no native app** — the app answers to `?add=`, so an iOS
  Shortcut wrapping that URL is voice control
- **Unified search** across house, list, history, recipes and meals
- **AI model fallback** — quota out mid-receipt steps to the next model
- Expiry calendar, low-stock thresholds, share the list, plain named lists,
  multi-language lists, prices and running basket total

## What is NOT built, and why

| Item | Blocker |
|---|---|
| Widgets, geofenced reminders | Real Swift/Kotlin; needs the wrap + a Mac |
| Pickup/delivery ordering | Partner agreements + permanent API upkeep |
| Community photos & store layouts | One shared backend + moderation |
| Global impact totals | Same shared backend |
| Alexa | No equivalent URL trick for a web app |
| Quick-start list sizes | **Deliberate** — they seed a *new* list per trip; this app keeps one persistent list per shop |

## Written but NOT switched on

`supabase/schema-v2-auth.sql` plus the `ai` and `delete-account` Edge
Functions. **The shipped RLS policy is still `using (true)`** — safe only
because his family is the sole tenant of their own Supabase project, and a
total breach the day a stranger signs up. `notes/15` has the order.

## In progress when this was written

**Search transformation, not yet started in code.** The plan, all local and
zero-cost:

1. **Synonym/alias groups** — cilantro/coriander, aubergine/eggplant,
   courgette/zucchini, scallion/spring onion, garbanzo/chickpea, rocket/
   arugula. Biggest single win, costs nothing.
2. **Phonetic matching** to catch misspellings edit-distance misses.
3. **Query intent** — typing "expiring", "low" or a store name into search
   acts as a filter.
4. **Ranking signals** — things bought often and recently rank higher.

**Constraint he set: integrate AI hard but never incur a charge.** So:
on-device first (Tesseract OCR and Web Speech are already free and local),
cache AI results so the same question is never asked twice, batch calls, and
only reach for AI when local heuristics fail. Chrome's built-in on-device
model (`LanguageModel`/Gemini Nano) is worth *feature-detecting* behind a
guard — but its current shape was **not verified**, so treat it as unproven
and never assume it exists.

## Also still owed

- Tests for the very latest batch (rhythm and search have cover; the AI
  fallback has cover; anything newer will not)
- `APP_STORE_LAUNCH.md` still contains the dead "Stocked" name in its
  marketing copy

## What only he can do

Photograph his shelves (two minutes, biggest visible payoff) · trademark
search at tmsearch.uspto.gov classes 009/042 · buy a domain · run the auth
schema before strangers · Mac + Apple ($99/yr) and Google ($25) accounts ·
and he may not be 18, which gates the developer account.

---

## How to work on this

- Run `sh test/run.sh` before claiming anything works. All 22 must pass.
- Bump `CACHE` in `sw.js` with every change to shipped files.
- Commit messages here explain *why*, not what — match that.
- Screenshot the real app rather than describing intent; there is a
  Playwright harness pattern throughout `test/`.
- Update `CLAUDE.md` and `notes/` as part of the work, not afterwards.
- Be honest about gaps. He has twice asked "what hasn't been done", and both
  times the truthful answer included things previously implied as finished.
  That costs more trust than the gap itself.
