# Backup and restore

## Local v64 preview

Export remains JSON v2. The configuration filter now also excludes the legacy household code. Snapshots contain personal data. Keep them private. The portable preview files support JSON export and have separate local database names. A temporary storage warning means edits will be lost when the tab closes.

Use **Restore a backup** during setup in a fresh browser profile. Ordinary restore validates the sections and household structure, refuses existing records or a conflicting layout and writes to local IndexedDB in a single transaction. It refuses cloud restore. Built-in sample catalog import remains a separate additive path. No database version change or conversion of existing items occurs. This is a limited recovery path, with no general merge or cross-device conflict resolution.

If a preview fails, keep the original device unchanged. Export its preview data separately if available. The published release can be inspected from tag `stocked-v63` in a separate checkout. Never open an older build on top of the preview database as a rollback.

## Protect the phone and desktop first

The owner clarified that neither installation has been used for real household tracking. Design research can proceed without exports. These steps apply when preserving real data or preparing storage changes.

**v63 warning** · Older files can overwrite newer edits. Never import one device's export into the other as a way to sync. Keep both originals. No real device was inspected during the December 2026 recovery review.

1. Use the original app icon or browser profile on each device. If an unexpected setup screen or empty kitchen appears, pause. Do not create a household, uninstall, force reinstall, clear site data, import a starter list or change sync.
2. In Profile, note the active item count. In Settings read **App version** and **Family sync**. Record whether it says device only or shows an existing connection. Keep codes and keys private. A cache label is a clue, not proof of the exact page currently open.
3. Under **Backup & restore**, choose **Export my data only (JSON)**. Keep each file under a distinct dated name including the device. Verify the files exist and have content. Keep a second private copy independent of the device, outside any code repository. A saved HTML copy is optional.
4. Before a recovery, verify a copy offline. Check format, IDs, active and deleted counts, locations, representative quantities, dates, lists, plan and saved recipes. Equal counts alone are inconclusive. Preserve ambiguous records on both sides. Any future recovery into a populated kitchen needs an explicit conflict review and rollback plan.

## What v63 actually does

### JSON data
`backupData()` exports `items`, `catalog`, `shopping`, `plan`, `saved`,
`log`, plus household and filtered cfg. Format `v:2` is independent of the release number.
The recipe lookup cache is excluded. Tested dummy Gemini and OpenAI keys were excluded,
but a synthetic legacy `householdCode` was included. These unencrypted files may also
contain photos and household preferences. Do not publish or paste them.

The normal picker calls `readBackup` then `applyBackup`. It upserts by ID without
checking recency, replaces the household layout for ordinary snapshots and gives
current settings precedence. Unrelated IDs may survive with invalid references.
The toast counts deleted rows too. The operation writes one record at a time.

**Reproduced on the published source with disposable Chromium data.** Export a
fresh household, decrement rice, discard peas, add a fourth location and apply
the earlier JSON. Rice reverted from most to full, peas reappeared and the
fourth location vanished. A malformed shopping section following a valid item
caused an error after that item had been written. Empty-profile success does
not cover these cases. Retest both formats, tombstones and failed writes before
shipping a fix.

### Portable HTML
`snapshotHTML()` fetches the live `index.html` source and appends the
backup JSON as a `<script id="shelflife-restore">` tag just before
`</body>`. It embeds styles and bundled artwork and removes account scripts.
Tested standalone on isolated HTTP. It is executable code, so open only trusted
snapshots. `loadSnapshotSeed()` auto-applies when there is no household record,
even though this alone cannot prove all stores are empty. Otherwise it offers
a merge. Accepting still invokes the same restore logic.

**Known bug, fixed 2026-07-28:** opening a `.html` snapshot directly (i.e.
`file://`, e.g. double-tapping it in the iOS Files app) blocked IndexedDB
entirely — WebKit refuses IndexedDB for `file://` origins. `DB.init()`
threw, `boot()`'s `await` never resolved, and `render()` never ran: a blank
screen in the app's own background color, nothing else. See
`[[08 iOS Safari Quirks]]` for the fix (in-memory `DB` fallback).

## The "seed" convention
A restored file can carry a `seed: true` flag, meaning "fold this data in"
(an old shopping list, a starter catalog) rather than "this is a full
household snapshot" — a seed only contributes stores its lines point at,
so it can't clobber a real household's members/allergies/shelves.

## Where information lives

- The public PWA at `https://joemil30.github.io/smart-home-inventory/` uses IndexedDB `coldroom` version 1. Eight stores hold the six exported lists plus `meta` (household/config) and `recipes` (cache). If opening fails, the app silently falls back to memory. Edits there disappear when the page closes. Device records are not stored in the Git repository or direct localStorage keys.
- The historical `/old/` build shares the origin. It tries to copy from `coldroom` into `coldroom-sidebyside` when its own items store is empty. Never use it as a test sandbox or assume that copy is current. An install in a different profile or on another device may have different data. See [browser storage behavior](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
- Cache Storage holds `stocked-v63`, `sidebyside-old-v42` and shared `shelflife-img`. Normal worker activation cleans its own shell family. Manual hard refresh clears other non-image caches too. Neither a cache update nor a Git rollback restores groceries.
- The app may still start legacy sync from saved settings, including a local queue. The disabled account build uses SDK session persistence (`stocked-account-auth`), sessionStorage `stocked-kitchen` and `stocked-pending-invite`, and isolated IndexedDB `stocked-cloud-v1:<host>:<user>:<mode>:<target>` with outbox, remote state, conflicts and checkpoints. Its recovery export is a separate format. See [cloud boundaries](../docs/ADR-002-PRIVATE-KITCHEN-SYNC.md).

## Recovery drill before changing storage

Use only synthetic copies, separate profiles, a loopback origin and blocked external requests. Export populated data, restore into an empty isolated copy, reopen offline and compare records by ID and field. Exercise the conflicting and interrupted cases above in additional disposable copies. Require a pre-change snapshot, version check, validation, atomic writes, failure rollback, repeatability and an independent recovery test. Keep the original device untouched until recovery is verified. No automatic backup history was found in the device workflow.
