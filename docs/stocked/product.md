# How to judge Stocked

Stocked helps a household use the food it already has, avoid duplicate purchases and waste less. The household should be able to use it without training. Judge the time and attention it takes to keep inventory current, especially after a trip with multiple bags. A pretty screen that makes the shopper remember which tab owns a feature still fails that goal.

## Decisions to preserve

- **Inventory comes first.** Show what is home, how much is left and where. A person at the fridge can adjust, finish, move or request something. A person at the store can check the same information without losing the list. Show exact amounts when known, rough levels when useful, and distinguish out from unknown.
- **Shop opens on List.** Keep List, Catalog and At home reachable. Respect an active trip or a deliberate deep link. At home shows current inventory, including food that has never been on a shopping list. If a store is selected, make it obvious where an add goes.
- **The catalog belongs to the household.** Keep products it has bought, even when out or last bought a year ago. Rank frequent recent purchases higher. Let people search, collapse by store and switch between big photos and a compact list. Where it was purchased before and where to buy it today are separate choices. Retain access from Inventory.
- **Keep the Everyday visual direction.** Keep the existing colors, typography, bottom navigation and generous product imagery. Preserve grid/list choices. Give the most common action visual priority. Keep the name, useful quantity, location and action legible at phone size. Use subtle motion to communicate state. No visual overhaul for its own sake.
- **Make scanning available during put-away.** A shopper with checked items should be able to use a grocery photo, receipt or printed date in the same task. Manual entry stays fast. Recognition can be skipped, corrected or cancelled. Never require a second purchase to log a date.
- **Never trade existing inventory for convenience.** Preserve batches, dates, locations, lists and history during updates. Test upgrades, recovery and retries against disposable copies. Keep family data and keys private. Never send a real household photo or receipt to a provider during development.

## Product judgment to apply

1. Start with a verb a family member would use. “I finished this tub” is more informative than “improve the detail modal.” Which product, which tub, which location and what should remain?
2. Keep shopping intent, cart state and stock separate. A list add leaves inventory unchanged. A confirmed purchase changes stock once. Check that there are two legitimate purchases if the shopper really bought twice. Compare local and household totals. Confirm edits survive going back or reopening the app.
3. Offer existing actions where someone reaches for them. Prefer one shared review with a quiet optional scan action and a date control on the item. Avoid cloning every tool onto every screen. Preview the effect of an ambiguous action before saving.
4. Challenge easy assumptions. Would this still work if the household member had no receipt, guessed half full, bought a different pack, or closed the app? Choose the case that matters to this task. Protect a working path while fixing a broken one.
5. Treat recognition as a suggestion until reviewed. A shelf photo can describe stock already owned. A receipt and a grocery photo can describe the same trip. Distinguish printed dates from estimates. A substitution needs confirmation if it changes what gets deducted.
6. For a design change, compare before and after on the same phone viewport and fixture. Identify what a person can now see or do without guessing. A smaller tap count alone is weak evidence if the app can silently pick the wrong item.

## Still open

When the last unit is finished, make restocking easy and recoverable. Suggested purchases, per-product opt-in and automatic rules still need a product decision. Preserve existing behavior in the meantime. A catalog of every retailer, virtual shelves, pricing, new AI providers and broad recipe work can wait until the core household flow works. Revisit when the owner explicitly changes the priority.

## Keep this useful

When the owner explicitly accepts, rejects or corrects a product choice, update the relevant sentence in the same change. Keep a short dated note below with the reason and one observable check when useful. Replace superseded guidance. An idea under discussion stays open. Record technical failures as regression tests. Leave private conversations, account details, personal data and secrets out of this file.

### Confirmed direction · 2026-12-29

Keep the Everyday look. Give a checked grocery, a receipt and a grocery photo one review before putting it away. For example, the half carton upstairs must stay half when a shopper buys a full one downstairs. Recording the new carton should resolve the intended request once and leave unrelated requests intact. Let a shopper choose to record other stock separately. Use “Expires” on the package and keep estimates visibly labeled. Name the store, preserve its history, keep General last and leave predictions separate from requests.

Remember checked items from imported lists in Catalog. Stocked should help people find things they once owned even when the shopping history predates Stocked. Keep previous list entries searchable and show “From past lists” when those entries are the only evidence. A photo may represent a similar product. It cannot confirm a brand, package size, purchase or stock level.

Run independent product review as part of development. Keep [the review rules](../../AGENTS.md#stocked-review-workflow) and [local tests](../../test/README.md#stocked-review) together. Read [the shopping decision](../ADR-003-SHOP-AND-STOCK.md) for exact matching and quantity rules, [household direction](../HOUSEHOLD_DIRECTION.md) for open experiments and [the handoff](../../HANDOFF.md) for verified behavior and limits.

### Confirmed direction · 2026-12-30

Make it practical to start with one fridge or pantry shelf and record expiration dates without reopening the same form for each item. Keep incidental numbers out of Catalog titles and make familiar foods easy to find from partial names, misspellings and everyday household questions. A person should be able to find an imported item by its old store code and see the same product when asking where it is. Preserve the exact underlying history. Implementation choices and exceptions for distinct sizes are recorded in [ADR-003](../ADR-003-SHOP-AND-STOCK.md).
