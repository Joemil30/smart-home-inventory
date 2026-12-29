# Stocked: the household direction

Keep food findable and prevent unnecessary purchases or waste even after missed updates. The test of usefulness is whether maintaining a trustworthy kitchen costs the household less effort than checking shelves themselves. See the [handoff](../HANDOFF.md) for verified capabilities and blockers.

## Shopping and inventory · current development direction

Keep List, Catalog and At home visible inside Shop. Preserve the active destination while browsing the household, and make quantity, location, list state and the next action readable together. Show the exact store on an add action or its adjacent heading. Keep Inventory equally capable of starting a shopping request. Preserve separate shopping and shelf quantities through checkout, cancellation, retry, finishing and Undo. See [ADR-003](ADR-003-SHOP-AND-STOCK.md) for the agreed behavior and provisional ranking rule.

For the next independent review, give a first-time shopper one task without coaching. “We already have yogurt downstairs. Buy another tub, put it upstairs, record its date, then tell me what’s in each fridge.” Observe hesitation, backtracking, mistaken deductions and whether the shopper notices the location-specific totals. Repeat after any further changes. Browser automation can check the records and dates, while this trial needs a human participant.

Observe a real shopper making the buy-or-skip decision before changing the hierarchy again. Pay particular attention to whether someone understands Check stock, a second-store warning and a product stored in several places.

## Earlier shopping trial

For the second independent review, observe whether someone can adjust servings, notice an existing request, interpret the number of eggs versus cartons and record what they bought. Also test finding food under a previous search, correcting a half-used item and choosing whether to replace a finished product. Trial choices include a single Add menu, the same three-day horizon on Today and Inventory, and a separate contribution for each recipe plus any household extras. These choices remain open for review.

Owner preference for the trial is small product photographs in shopping rows, a browsable catalog alongside collapsible checked history, and one final confirmation for putting away a cart. Preserve explicit requests when a matching product is recorded at home. Let shoppers see shelf locations and correct stale records. Try alias matching with different descriptions of the same item and keep distinct products separate.

Run the trial inside a separate copy of the full app so shoppers can move between Today, Inventory, Cook and Shop. The isolated demo uses a limited set of manually matched photos and names. Automatic product identification, image sourcing for release and changes to the shared household remain open. Evaluate whether a shopper can identify the right package, skip a duplicate and confirm only what they actually bought without coaching.

## Local v64 preview

This development build prioritizes finding food, avoiding a second purchase and recovering from a missed update. Its interaction choices are provisional. These preview notes describe development before the v64 family trial.

- Today shows a kitchen search, a separate past-date review and upcoming dates. Inventory surfaces food names immediately for typical small groups, with full location paths and a timestamp for adding or checking. A check covers the selected appliance and its drawers.
- In Shop, use **Check at home** to see matches for that trip. Checking the kitchen leaves deliberate requests alone. A circle moves a line into a persistent cart with Undo. In list view, tapping the name opens individual purchase options. **Review & put away** uses the existing receipt review, keeps unticked items in the cart and returns a numeric shortfall to the list. Completed purchases collapse. Selecting a receipt match requires a single exact normalized name and sufficient quantity, followed by an explicit choice. A second independent scan can still duplicate inventory.
- New multiple units of bulk foods use counts. A single bulk item can use a level. Existing levels stay untouched. Tracking a package count and an open package's level at the same time remains unresolved.
- Cook flags shortages for a limited set of countable ingredients such as eggs. It labels assumed staples and asks people to verify amounts. No deductions are preselected. Each selected entry deducts one unit or level. Suggestions pause when allergies are configured. Saved recipes still need manual label review.
- No live retailer connection, passive consumption detection, shared-device rollout, or new social import capability. The sample and empty files focus on offline actions. Network-dependent lookups, account sign-in and AI recognition require a separately configured environment. Use JSON export for local previews.

## Discovery findings · Round 1

The reported problems are forgotten food, missed dates, duplicate purchases and the effort of deciding what to buy and cook. The goal is to reduce mental effort even if nobody opens the app when something is used. Aim for optional precise cooking guidance without requiring every cook to measure or log ingredients. No household routine has been validated.

**Hypothesis to test.** Separate a finished package from a household stockout. Show last known counts by location and their evidence, preserve uncertainty and let people check just the few items relevant to the next shopping or cooking decision. A forgotten update cannot be inferred with certainty from elapsed time or a purchase. A correction alone cannot distinguish eating, moving and waste. Keep printed date capture optional and distinct from freshness estimates.

Compare the cost of an immediate signal with a short check before shopping, including the fallback when nobody is home. Count avoided duplicate purchases alongside false reassurance that causes missed purchases. Record how often a check was requested, completed or ignored. No automation method or interface has been chosen.

## Round 2

The current list can contain repeated requests, a long trail of completed items and purchases that someone forgot to check off. Different people shop on successive trips. Less visited storage areas are easy to overlook. A person may value finding ingredients while having little incentive to record consumption.

**Proposed experiment.** Use arbitrary location names and include two similar locations in a lookup test. Can a cook find an ingredient without first doing setup or maintenance? Check for voluntary repeat use separately from contribution. Assume no report at the moment food runs out.

Compare a one-tap cart action with Undo and a separate put-away review against the current per-item prompt. Keep completed history out of the active list. Rehearse a missed tap with the next shopper, with and without a receipt. When purchase evidence matches an open request, offer to resolve it and preserve the option to buy more. Check quantities, order of events and duplicate imports. When evidence is absent, avoid inventing a purchase. Count repeat purchases and missed needs, plus the effort of resolving them.

A single-device trial can test lookup and tap effort. It cannot establish that the next shopper gets the right list. Verify the handoff separately with isolated devices and test data before relying on it in a household.

## Round 3

The current baseline is an editable shared list on every shopper's phone. Preserve that convenience. Compare real effort and recovery after a missed checkoff before asking people to choose an intake method. A static copy cannot carry later changes.

**Proposed test.** Rehearse two shoppers using separate, isolated sessions. Start with one request, one item already at home and one unavailable item. The first shopper misses a checkoff. Use a synthetic itemized purchase to offer one correction. Repeat the import, make an additional request after purchase and check that the second shopper still sees the new need and the unavailable item. Test a partial purchase, a substitution, offline changes and a trip with no receipt. Count wrong removals, duplicated inventory, shopper effort and duplicate trips. No live connections required for a prototype.

**Retail possibilities.** A store-spanning shopping experience, changing aisle routes, checkout links and social recipe imports are ambitions. No partnerships or capabilities are assumed. The v63 map groups categories in saved aisle order. A physical route needs a floor plan and product placements for each location. Availability is a separate, time-sensitive input. Start with one willing store and compare route usefulness and update effort against today's ordered list. A clear purchase handoff is a smaller first ask than checkout integration. Keep suggestions independent of commissions.

| Public precedent | What it establishes and what to verify |
|---|---|
| [BJ’s ExpressPay](https://help.bjs.com/hc/en-us/articles/26779744440980-What-is-ExpressPay) | Members can access receipts after checkout. Third-party receipt access is unverified. |
| [Cooklist](https://cooklist.com/cooklist-app) | Advertises loyalty-linked purchase imports. Check coverage and reliability before treating it as a benchmark. |
| [Instacart shopping lists](https://docs.instacart.com/developer_platform_api/guide/concepts/shopping_list/) and [affiliate program](https://docs.instacart.com/developer_platform_api/guide/concepts/launch_activities/conversions_and_payments/) | Outbound shopping links and conditional referral revenue. Neither establishes access to the final itemized basket. |
| [Square orders](https://developer.squareup.com/reference/square/orders-api) | A potential way to work with an authorized local merchant. Verify itemization, shopper opt-in and a limited handoff for only the correct transaction. |
| [Mappedin](https://www.mappedin.com/resources/blog/integrating-external-product-data-with-map-locations/) and [Instacart location fields](https://docs.instacart.com/catalog/catalog_inventory_file/specifications/in-store-locations) | Mapping and placement data can be linked. Verify who updates the data and which uses each store permits. |
| [ReciMe TikTok import](https://recime.app/help/en/articles/11625015-von-tiktok-importieren) | A precedent for sharing a recipe. Keep source attribution, flag missing amounts and check permitted access before implementation. |

## Round 4

**Competitive hypothesis.** [Samsung Food+](https://support.samsungfood.com/hc/en-us/articles/32709269852052-What-s-Included-in-Your-Samsung-Food-Subscription) already connects pantry items with shopping and recipe discovery, and [Cooklist](https://cooklist.com/cooklist-app) advertises loyalty-linked purchase imports. Combining these features or aggregating stores alone does not establish a durable advantage. Vendor descriptions do not establish performance after missed updates.

Compare against the existing shared list and a competing app on the same multi-shopper tasks. Include a duplicate request, an intentional second purchase, a partly used package and an overlooked location after several days of inactivity. Measure correct buy or skip decisions, wasted trips, effort for each participant and voluntary reuse. If only the organizer keeps it accurate, count that work. Test demand outside the founding household before investing in retailer-specific infrastructure. Visual direction remains open.

## Proposed household pilot

No real household trial has taken place. The [restart review](RESTART.md) describes the two proposed interactions and the defects to address before a trial.

Start with one backed-up device, one shelf and one volunteer. Before training anyone, ask a reluctant participant to describe the last time they finished something. Observe where they put the packaging, whether the device is nearby and what would make them skip an update. A missed entry could reflect access, effort or lack of benefit. Record the actual reason.

Run a small rehearsal first. For a 30-day trial, agree on tracked locations, record baseline discrepancies and take a physical count **before corrections** on days 7, 14, 21 and 30. Include missing and phantom stock. Record time spent relaying updates by others as well as time on the device. Keep notes private. No telemetry is required.

| Proposed target | How to measure |
|---|---|
| More than 90% accurate on day 30 | Use the union of physical and active recorded product–location pairs. Score a match only when both presence and count agree, or the agreed bulk level agrees. Combine batches consistently. Report numerator and denominator, with an empty union marked unmeasured. |
| Under 30 seconds per person daily | Sum routine entry, corrections, checks and communication per person per day. Report each person's average and busiest day. Separate initial setup, grocery intake and research timing. Distinguish nonparticipation from zero effort. |
| Finish an item and find a location in under 5 seconds each | Time from deciding to update or look up to saved result or correct location. Record device access time separately. Log failures and help. Report median and range across at least five attempts per task. |
| 20 groceries in under 3 minutes | Time first capture through saved quantities and locations, including retries. Report date coverage and errors separately. Never extrapolate from smaller trips. |

Record missed actions, duplicate buys, waste, return after inactivity and who still participates each week. Report actual trials and exceptions. A single household cannot establish commercial demand or causal savings. If only the organizer updates records, report a single-operator pilot.

**Proposals** include evidence-based confidence, photo-assisted Kitchen Sweep, continuous Date Sweep, distinct printed/opened/frozen dates, leftovers and quantity-aware recipe matching. Test the existing manual check first. Preserve explicit shopping entries and review uncertain detections.

**Experiments** may compare a camera, scale or voice shortcut against the observed manual bottleneck. Measure accuracy gain and seconds saved including setup and corrections before choosing hardware. Defer subscriptions, native launch, social-video integrations and naming decisions until household value, permissions, privacy and costs are understood.

The product should answer: **What is in my house, what needs attention, what can I cook, and what should I buy?**

This records the user's supplied product/design north star. It is a direction, not a claim that every capability is implemented.

## The four jobs

| Screen | Job | v62 decision |
|---|---|---|
| Today | What matters now? | Attention rows first, one dinner suggestion, alternatives and shopping context below. No inventory dashboard duplication. |
| Inventory | What do we have, and where? | Search and physical locations first; compact quantity controls by default. Optional photos and maps remain secondary. |
| Cook | What can I make? | Food-led recipe gallery, availability context, readable Ingredients/Steps, one main cooking action. |
| Shop | What do we need? | Fast entry, aisle groups, provenance and at-home context. Purchasing still leads into the existing restock review. |

Adding/scanning is an action, not a fifth primary destination. The global + asks what the user is doing before selecting the capture method.

## Visual contract

- Roughly 70% quiet utility, 20% appetizing food imagery, 10% personality.
- Warm off-white background, white surfaces, dark neutral text, muted green actions. Amber/red have status meaning.
- Editorial serif headings; readable system-sans controls and lists. No external font dependency.
- Different treatments for different jobs: food imagery for discovery, compact rows for household management, simple circles for shopping.
- No emoji-led primary navigation, giant gradient placeholder cards, or several competing primary buttons.
- Secondary capabilities belong behind a clearly labeled disclosure, not removed or buried in unexplained menus.
- Honest empty states and image fallbacks; reduced-motion preference respected.
- Default light regardless of OS theme, while preserving deliberate user choice.

## What is implemented, and what is not

v62 improves presentation and connections between existing capabilities. It does **not** deliver ReciMe feature parity, a fully automatic household inventory, or a new synchronization backend.

Recipe availability matches ingredient names and configured staples. It does not validate exact quantities or prove food is safe. An empty or stale household record is not a trustworthy inventory. Past-date foods remain reviewable; they are not promoted by rescue scoring. AI imagery is illustrative, not evidence that a recipe was cooked or that a product is owned.

The app remains local-first. Shared-household behavior requires the existing optional configuration. A local backup is still important; the release does not promise cloud backup merely because a user sees the app online.

## Highest-value work after v62

1. **Inventory trust:** explicitly distinguish confirmed quantities, estimates, missing dates and recently reviewed stock; test real groceries in the household before broadening scope.
2. **Review and correction:** make capture results easy to reconcile without accidentally duplicating existing food. Prioritize a quick shelf/date review over another input method.
3. **Cook/restock accuracy:** quantity-aware ingredient matching with explicit unknown amounts, batch/location handling and a clear review before deduction or restocking.
4. **Household pilot:** use it for 30 days, record where people stop updating it, then fix those specific frictions. Measure time to capture a grocery trip and correction frequency, not feature count.
5. **Sync reliability:** verify concurrent edits, offline replay and recovery using isolated test households before treating sharing as dependable automation.

Social feeds, followers, creator profiles, broad retailer integrations, perfect social-video imports and advanced nutrition dashboards remain later. They do not solve stale household inventory.

## Scope discipline

Preserve existing household records, IDs, history and backups. Never silently seed demonstration groceries into a real account. Store each shipped version in Git and document visible changes in the changelog. Small verified improvements to the connected loop take precedence over apparent feature completeness.

The main application is still a large single HTML file. The v62 design stylesheet is separated so its visual rules can be inspected, but this is not a completed component-architecture refactor. Future extraction should be incremental and covered by the existing browser tests.
