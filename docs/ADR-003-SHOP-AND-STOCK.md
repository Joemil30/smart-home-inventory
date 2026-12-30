# ADR-003 · Shopping and household stock

**2026-12-29 · Accepted for v67**

## Decision

The destination identifies the list to change. The three Shop views answer separate questions while keeping that destination visible. Keep the current Stocked navigation, colors, typography and established actions. On ordinary entry, start on List. General follows named destinations. Keep personal errands outside the grocery workflow.

- **List** shows what remains to pick up, its requested quantity, and household stock. A check puts the request in the cart. Confirming what was bought puts selected batches away. Keep the map, aisle editing, history, sharing, paste and owner recovery reachable.
- **Catalog** shows remembered products and shelf records, including finished items. Lead with two columns of uncropped images on phones. Offer compact rows, search, A–Z, low/out and folding store groups. A product may belong to more than one store. Show checked imports in the regular Catalog and retain Checked off as a separate shortcut.
- **At home** shows all recorded live food including food without purchases. Group by location with an all-locations search and a shelf filter. Show each product in every relevant location, with the local quantity first and the household total alongside it. Open the product for individual batches, dates and actions. Keep the layout preferences for Inventory, List, Catalog and At home independent.

Inventory and both shopping browsers must allow a deliberate request without changing stock. Show its destination, listed or cart state, and requests elsewhere. Confirm an additional destination when ordering from these views. Keep the original request. Provide Undo, preserve filters and allow retry after a failed save.

## Engineering choices under review

Derive the shopping views from stored rows. A barcode identifies a scanned product. A named row can follow a single unambiguous barcode. Preserve separate codes and brands when they conflict. Match exact names after case, whitespace and Unicode normalization. Fuzzy search, stems and synonyms can help people find candidates. They cannot establish identity. Legacy records that lack distinguishing information still need user review.

Sum compatible counted batches. Preserve levels, pack sizes and dates per batch. A finished or discarded last batch supports Out. A remembered product without stock evidence shows Check stock. A checked import, product photo, shelf check, restock suggestion or manual inventory entry cannot establish a purchase.

**List photos and past lists · 2026-12-29.** Shop and Profile derive past products from checked names without modifying the imported batches. Merge repeated names within the existing identity rules. Keep the selected destination separate from the historical store. A previous list alone contributes zero trips. Shoppers can add a request or explicitly record stock.

A list photo is a separate `list-photo` record in the existing catalog store. Match by store ID, normalized name, barcode and brand. Never modify a request to save its picture because that can invalidate checkout recovery. Prefer household product photography in the catalog. A photo marked similar can serve as a visual reference only. Show that distinction in photo and product details. Preserve the original list and quantities. The normal conflict review shows both images. Keep pictures and photo files private, outside version control.

For Most bought, each confirmed product trip contributes `0.5 ** (ageInDays / 90)` to its score. Use the most recent 64 recorded events per catalog row, counting each trip ID once across matching rows. Break ties by latest event then name. A receipt review shares a trip identifier per store. The individual purchase action uses its request cycle. A retry reuses the trip stored with the batch. A new, independent scan cannot be assumed to be the same receipt. Legacy totals and buy timestamps mixed inventory setup and purchases. Preserve them for history and give them no weight in this ranking. Retain products with no scored events.

This is an additive record change. Optional fields include catalog purchase events, an item trip, product code, unit and pack information on new rows, and local view preferences. Keep the existing database, version, stores, item IDs, backup format and household boundaries. Never rewrite existing rows at startup to backfill events. A release requires the usual independent recovery checks and shell update.

## Everyday audit · second development pass

List names, cart review and incoming scans use one purchase editor. Preserve the requested amount separately from the purchase. A Costco egg request defaults to cartons of 24. Shoppers can choose individual eggs or enter a different size. A recipe shortfall still counts eggs. Use the existing pack model for tracked packs. A new multipack with no pack tracking adds its contents as units. Preserve an existing partial level separately. Show each batch and its date in the product sheet.

An exact, unique cart match defaults to inclusion. A shelf check updates evidence without buying food. A separate purchase keeps the cart intact. Ask about changed counts, extras, replacements, unclear units and shared package dates. A photo, date reading or receipt is a suggestion until the user saves. Keep provider consent and a manual route. The standalone review file can simulate images and dates locally.

Version 1 review drafts use the device configuration in the current kitchen, scoped by request ID, version and purchase cycle. They contain editable values only and are omitted from portable backups. New rows carry optional received totals. A retry uses the original batch ID with deterministic suffixes for separate packages. A replay of a completed request cannot be inferred safely from a completely independent trip. Cross-device checkout of the same trip still requires separate verification.

Keep the catalog ID on a display edit. The edited catalog record holds previous normalized names and the IDs of compatible batches and active requests. Project those names on load without rewriting existing rows. Keep the original label when subsequently saving a linked row. Confirm a deliberate merge and reject conflicting codes or brands. The recipe matcher uses explicit relationships and excludes generic substring matches. A cook can choose a substitute separately at deduction time.

The database version, backup format, origin and service worker are unchanged. Existing rows require no migration. Before any release take the usual household snapshot, validate recovery in an isolated profile and check versions on each client. For a review rollback, reopen the previous isolated demo. Preserve its database. Do not point older clients at a household with new edits.

## Independent checkout review · 2026-12-29

Keep one purchase identity when a shopper switches between a request name and its cart checkbox, goes back or uses Undo. New shopping edits can carry an optional `reviewKey` through these transitions. A completed purchase or a fresh repeat starts a new cycle. Existing rows still derive the key from their request and original timestamp. A device draft stores editable fields and scan counts, without photos. Restoring a backup does not restore unsaved fields. Compare actual saved packages with the intended total. If a split purchase stopped halfway, offer the missing packages, preserve saved dates and reuse the trip. Never close an incomplete request based only on its intended total.

At Inventory, Catalog and an additional review row, offer a matching open request or separate stock. Use the same review for a chosen match. Leave unrelated requests unchanged. A shared product name alone cannot select between conflicting barcodes. Keep estimated levels separate from new full cartons. An adjustment to a level changes that level without recording another purchase.

A receipt and a photo can describe one purchase. Show their readings separately, make the count decision explicit, name the units and show the total contents before accepting a pack count. Extraordinary quantities receive a second check with editing as the primary action. These controls address mistakes observed in simulated checkout. They do not infer whether a real provider counted packs or individual contents.

While a list edit is pending, keep that request tied to the original destination. Switch the visible store and actions together. Other products can go to the next store immediately. Wait for the first write before allowing a second store request for that product, so the household can see the duplicate warning. The slow-save test holds a Costco yogurt write while the shopper orders eggs from ShopRite.

## Compatibility during rollout · 2026-12-29

Use the cart timestamp to keep the v66 import ID stable until a purchase closes. If an older client put away a carton but failed to update the request, the current client recognizes that exact saved batch. A level-based carton with no numeric count contributes one unit. Existing records are read as stored.

When two household shoppers submit different split quantities, an extra package waits for the first package to sync. If the first one belongs to another purchase after resolution, review the extra package explicitly. The existing conflict and recovery records hold both choices. There is no database or server protocol change. This protection covers competing writes for one request. Independent receipts and entries for different requests may still describe the same groceries.

## Setting up a shelf and finding food · 2026-12-30

Choose a physical location once for a run. Save one batch at a time. A new shelf entry adds stock without a purchase or a change to the list. If food is already there, offer a date correction for that exact batch and make an additional package an explicit choice. Eggs use individual counts. A known multipack shows the pack size and total. A renamed product must shed the old barcode and pack size. A camera result is a proposal. Keep typable fields and a visible way to stop capturing. Dates can be skipped during setup and estimates must stay labeled.

Clean Catalog names for display and keep the source accessible. Group unambiguous spelling and quantity variants of checked names. Preserve distinctions like percentages and competing package sizes. Keep codes searchable. Keep errand lines in the original list. Avoid destructive cleanup, invented trips and photo-based product identification. Search ranks local evidence, including product names, location, store, aliases and expiry windows. A fuzzy match can offer a choice but cannot justify an inventory change.

## Verification

Run the Everyday, upgrade, receipt, history, shopping, inventory and four-member tests described in [the test guide](../test/README.md). The key observation for an uncoached shopper is whether they can locate yogurt downstairs, deliberately order more once, and put a second tub away elsewhere without retyping the product. Verify real device behavior separately before release.
