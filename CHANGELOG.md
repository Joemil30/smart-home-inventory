# Stocked release history

This is the human-readable record of changes to Stocked. Release branches preserve the
exact files for every deployed version, while this log explains what changed
and why.

## v69 — Shelf scans, dates and search · 2026-12-30

- Choose a fridge, freezer or pantry once under Inventory → Scan a shelf. Scan a barcode or type a name, review the quantity and optionally scan the expiration date. Save & next continues in that location. Scan dates adjusts individual packages already there.
- Catalog tidies names, keeps store codes searchable and groups repeated checked names without rewriting the original list. Search handles common misspellings, different word order, locations and questions about upcoming dates. Shop suggests products with stock and list status as you type.
- Check the open version under Settings. Updates have a persistent refresh prompt and an offline check reports that it cannot verify the release. Keep the same address, kitchen, data stores and account. No migration or new AI provider.

The v69-r2 publishing retry changes the GitHub runner after two queued deployments. The application files and v69 cache are identical to the original snapshot.

## v68 — Pictures and past lists

- Find checked imports in Catalog, including from Profile. Search by name, browse by store and add an item back without logging a purchase. Checked off remains available.
- Tap a shopping thumbnail or camera to view or change its photo. Review a group under List tools → Import list photos. Similar photos are identified in details. The app saves small JPEGs without source metadata. The review skips unmatched names and existing photos.
- Each photo stays with its store and product, separate from the shopping request, stock and checkout draft. Compare competing photos under Sync & review. No backend, origin, membership or storage migration. The offline shell advances to v68.

## v67 — Everyday shopping and checkout

**Release date** · 2026-12-29

- Shop opens on List. Catalog remembers products by store. At home shows the amount in each location, with the household total in the product details. Request food from Inventory or Shop and see existing requests before adding another.
- Check a grocery, then open **Review & put away**. Use manual entry, a grocery photo, a receipt or a package date. Review conflicting counts, packs, separate expiration dates and substitutes before saving. Recognition depends on device support, settings and connectivity.
- Return to an interrupted purchase on the same device. Confirm the missing packages after a partial save. Existing v66 carts keep their original purchase identity. A disputed extra package stays pending for review in a shared kitchen.
- Today and Inventory show confirmed and estimated dates. Finish and Undo retain batch history. Cook checks amounts for supported ingredients and offers a separate choice of substitute.
- Reuse the installed app and the existing device or household kitchen. The update replaces the offline shell. It leaves the database version, household identifiers, account setup and backup format unchanged. The demo kitchen and its example scans stay out of the installed app.

## v66 — Checked lists and family invitations

**Release date** · 2026-12-27

- Owners can reach invitations through **Profile → Invite & manage family**. Creating and sharing each invitation remains a separate choice.
- In Shop, **Paste list** can optionally retain checked items. Review the selection before saving. Open **Checked off** to search, then use + to add an item to this store.
- Keep imported checkmarks separate from current needs, cart contents, purchases and inventory. Existing lists are unchanged until import.

## v65 — Open an existing household on a new phone

**Release date** · 2026-12-27

- A returning shopper can sign in from Welcome, setup, Profile or the account page without creating a device kitchen. A Home Screen installation may start without Safari’s sign-in.
- Existing household membership is checked before enabling the trial on this browser. The returning path offers a different sign-in if there is no matching household. A stale blank account form checks again when revisited.
- No data migration. Existing kitchens stay separate. Keep the original Home Screen icon.

## v64 — A shared list for the family trial

**Release date** · 2026-12-26

- Find food across locations, check supplies against a store list and review the cart before putting purchases away. Keep planned purchases separate from suggestions.
- Paste a checklist once per store. Review plain text before adding it. Completed lines with recognized checkmarks and active duplicates in that store stay out.
- Family trial links enable account setup in that browser. Each person verifies a separate email and opens the same household. Ordinary visits still use the original device kitchen.
- The shared kitchen remembers the selection, queues edits locally and refreshes while open. Check for **Saved to cloud**. Owners can recover individual list lines from recent snapshots. Keep an independent copy.
- This household trial still needs physical iPhone checks. An installed app can have a separate session from Safari.

## v63 — The low-effort household pilot

**Release date:** 2026-10-07

**Previous version:** `release/stocked-v62`

**Preserved version:** branch `release/stocked-v63`, tag `stocked-v63`

- Added Quick kitchen check to Today and Inventory. Filter by shelf or search,
  mark Still here / Gone, save together, confirm removals and undo. Skipped food
  is untouched; changed entries are not overwritten. Reconciliation never
  invents meals eaten, waste or rescued-food statistics, or extends dates.
- Put Your catalog directly in Inventory. It now includes receipt/manual
  purchases, correctly identifies their stock, and excludes forgotten records
  and meals. Repeat purchases reuse the shelf, photo and product information.
- Redesigned receipt review with clearer labels, existing-food warnings and
  automatic catalog/shelf memory. Busy guards prevent repeat taps; row identities
  let interrupted saves retry without duplicating an already-written item.
  Separate purchases remain separate, preserving different dates.
- Added an offline family starter guide, copyable family message and practical
  one-helper / one-shelf / weekly-check routine. No logging every bite required.
- Kept warm light defaults and existing visual design. Added responsive controls,
  readable receipt status and thumb-sized kitchen-check actions.
- Made the single-device limitation explicit in Settings instead of directing
  new families into legacy project-key setup. Existing configured legacy setups
  are not silently removed. Receipt AI still needs internet and a user-owned key.
- Account/sync/MFA/deletion implementation is included but **cloud activation
  remains OFF**. Verified hosted work is described below; sender/domain, real
  email delivery, phone callbacks and independent backup/restore still gate rollout.
- Service-worker cache bumped; no IndexedDB reset or migration. Code versions
  are recoverable in Git, but household data still needs its own backups.

Verification: all 25 local app suites (including the new household-pilot suite),
six account/database/sync suites, syntax checks and responsive screenshots.
The pilot suite verifies exact v62-to-v63 preservation across all eight stores,
storage-failure retry, duplicate taps, cancellation, undo and stale-edit safety.
Hosted cloud tests were performed before this release; no real household cloud
upload or family email delivery is claimed. Deployment evidence is recorded in
`docs/RELEASE_V63.md`.

## Account foundation — included in v63, activation gated

**Started:** 2026-10-04. Built on the account development branch; bundled in v63
without enabling public cloud accounts.

**2026-10-05 continuation:** Connected and tested the real staging backend.
26 hosted sync checks, 9 hosted MFA checks and 8 hosted deletion checks passed.
Added authenticator setup/sign-in, a backup authenticator, database MFA enforcement,
and account deletion with recent-password verification. Shared contributions survive
member deletion; household owners must transfer ownership before deleting themselves
while others remain. Added 15 database security/deletion checks and actual Edge
Function handler tests. Both disposable accounts were removed through the app.
Configured exact email callbacks, 12-character server password minimum, secure
email/password change. Updated privacy copy to describe real cloud behavior.
Production accounts remain off pending email sender/domain, real delivery/mobile
callback tests and independent backup/restore setup. Code history is not a data backup.

- Added a separate, light-mode account preview with email/password signup,
  verification resend, sign-in, password recovery, session handling and sign-out.
- Added server-enforced household membership, owner/member roles, one-person
  expiring invitations, invitation review, removal/leave and ownership transfer.
- Added isolated PostgreSQL permission tests and browser account-flow tests.
- Added separate private and household cloud kitchens, explicit selected food
  and recipe copying, durable offline outbox, revision-conflict review, replay
  protection and recovery export. The original device kitchen stays separate.
- The app storage adapter uses an account-scoped database only after deliberate
  cloud selection. Account configuration still defaults off; no real food was
  uploaded. The staging project is now configured; see the October 5 entry above.
- Added real PostgreSQL + browser/IndexedDB integration tests, including second
  device loading, account isolation, stale tabs, interrupted acknowledgements,
  original data preservation, selected sharing and member removal.
- Real email delivery needs a verified sender/domain. Hosted sync, MFA and account
  deletion verification are complete; email delivery, mobile callbacks and backup
  restoration remain cloud-activation gates, not a block on the device-only pilot.

See [account setup and release gates](docs/ACCOUNT_SETUP.md) and
[architecture decision](docs/ADR-001-ACCOUNTS.md).
See also [private/shared sync design](docs/ADR-002-PRIVATE-KITCHEN-SYNC.md).

## v62 — A calmer, more useful household kitchen

**Release date:** 2026-10-03

**Previous version:** `release/stocked-v61`

**Preserved version:** branch `release/stocked-v62`, tag `stocked-v62`

### What changed

- Rebuilt the visual hierarchy around **Today, Inventory, Cook, Shop**. Warm light surfaces, restrained green accents, editorial headings, simpler controls, and fixed mobile navigation replace the dense dashboard treatment.
- Today puts foods needing attention before meal inspiration, distinguishes estimated dates, and links directly into item review and shopping.
- Inventory defaults to compact, editable rows with search first and physical storage-location cards. The photo grid, kitchen map, date calendar, and location-photo management remain available.
- Cook has a two-column phone recipe gallery, 13 new original AI-generated serving images, and the existing chicken-pasta cover. All 14 covers ship locally and work offline after installation.
- Recipe detail now separates Ingredients and Steps. Serving scaling, conversions, cooking mode, saving, planning, organization, ratings, notes, nutrition, and sharing remain available with less visual clutter.
- General groceries now group by aisle. Recipe-linked shopping items show their source and available inventory context. Purchase history and suggestions are expandable instead of overwhelming the active list.
- A global + opens an intent-based capture chooser: put groceries away, add a shelf, add a shopping trip, use something up, or add one item manually.

### Reliability and data

- No database migration, reset, or household-data replacement.
- Fixed uploaded recipe covers being rejected and broken images hiding the fallback.
- Removed network-dependent guessed recipe photography and cached all local covers with the new design stylesheet.
- Foods already past their date no longer contribute to recipe rescue ranking. Ingredient matching is still name-based, not a quantity or food-safety guarantee; the detail page states that limitation.
- Portable HTML backups now embed the new stylesheet and recipe covers. Re-exporting a snapshot replaces its old embedded data with the latest household data.
- Kept light as the default, including on dark-mode devices; an explicit dark preference still works.

### Verification

- Release gate: all 24 suites (syntax check plus 23 browser suites).
- A real v61-to-v62 upgrade test deep-compares all eight IndexedDB stores, including 500 synthetic inventory records.
- Layout checks at 320, 390, 768, and 1280 pixels; all four primary screens, recipe dialogs, image failures, reduced motion, search, quantity editing, and recipe-to-shopping context.
- Existing backup, service-worker update/offline, shopping-to-inventory, import, recipe studio, history, and other regression coverage retained.
- Tests run locally in Chromium, not in the deployment workflow. Real-device camera/OCR accuracy and concurrent household sync are not newly certified by this release.

Design decisions and the next product priorities: [Household product direction](docs/HOUSEHOLD_DIRECTION.md).

Image provenance and prompts: [Recipe artwork](docs/RECIPE_ARTWORK.md).

## v61 — Recipe studio and light-first experience

**Released:** 2026-08-22
**Previous version:** `release/stocked-v60`

### Recipe experience

- Added serving controls that scale ingredient quantities from 1 serving upward.
- Added Original, Metric, and US customary measurement conversion.
- Added per-serving calories, protein, carbohydrates, and fat panels; Stocked's
  built-in values are clearly labeled as estimates.
- Added a focused step-by-step cooking mode with progress and best-effort screen wake lock.
- Added native recipe sharing with a clipboard fallback.
- Added custom cookbooks, tags, personal notes, ratings, and richer Saved search.
- Added manual recipe creation with cover photos.
- Added photo and text/Markdown/HTML/JSON recipe-file import paths.
- Added a local no-key parser so conventionally formatted pasted recipes remain usable offline.
- Extended schema.org imports to retain source-provided nutrition.

### Product behavior

- Light is now the default on every device, including phones set to dark mode.
- Existing installs that used the old Match-my-phone setting migrate to Light.
- Dark mode remains available only as an explicit choice in Appearance.
- Fixed generated-recipe shopping transfers so ingredients already declared as owned
  are not accidentally added to the shopping list.
- Removed horizontal recipe-dialog overflow at narrow phone widths.

### Verification

- All 23 browser suites pass, including the new recipe-studio regression suite.
- Visual checks pass at 320 px and 390 px in the light theme.
- Recipe scaling, conversions, nutrition, cooking steps, organization, search,
  no-key paste parsing, and shopping transfer are covered by browser tests.

## v60 — Visual food experience and connected recipes

**Released:** 2026-08-21
**Previous version:** `release/stocked-v59`

### User experience

- Reduced the primary navigation to Home, Inventory, Recipes, and Shop.
- Rebuilt Home as an action layer that recommends what to use and cook now.
- Added an offline, editorial food image for the signature Chicken Spinach Pasta recommendation.
- Reorganized Inventory so food appears before secondary storage-location cards.
- Replaced internal category and urgency language with consumer-friendly labels.
- Improved 320 px and 390 px mobile layouts and eliminated horizontal overflow.

### Recipes and shopping

- Added 14 built-in recipes that work without Gemini or another API key.
- Added inventory-aware ingredient matching and clear You Have / You Need groups.
- Added recipe search and filters for Use Soon, Have Everything, Under 30 Minutes,
  High Protein, and Vegetarian.
- Added one-tap transfer of missing recipe ingredients into Shopping with recipe-source metadata.
- Kept imported recipes, saved recipes, meal planning, and cooking history connected.

### Reliability and privacy

- Fixed date-only expiration parsing across US time zones.
- Preserved confirmed expiration dates when food moves between locations.
- Prevented failed Supabase writes from being silently removed from the retry queue.
- Pulls remote household state before retrying queued sync writes.
- Made automatic product-photo lookup an explicit opt-in because it sends product names
  to Open Food Facts.
- Added a timeout and actionable fallback for blocked recipe-link imports.
- Updated the offline shell to `stocked-v60` and cached the bundled recipe hero.

### Verification

- All 22 browser suites pass.
- Service-worker installation, upgrades, and offline startup pass.
- Visual checks pass at 320 px and 390 px with no page errors or layout overflow.

## v59 — Pre-redesign baseline

**Preserved:** 2026-08-21
**Release branch:** `release/stocked-v59`
**Commit:** `1926448`

This is the exact version that was live immediately before the connected Home,
Recipes, and Inventory redesign. It remains available as the rollback baseline.

## How to read the exact files

- `release/stocked-v59` is the last live build before the redesign.
- `release/stocked-v60` is the first release of the redesigned core experience.
- `release/stocked-v61` adds the complete local recipe-studio workflow and light-first default.
- Future deployments will add another dated section here and a matching release branch.
