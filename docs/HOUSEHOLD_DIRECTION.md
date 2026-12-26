# Stocked: the household direction

Keep food findable and prevent unnecessary purchases or waste even after missed updates. The test of usefulness is whether maintaining a trustworthy kitchen costs the household less effort than checking shelves themselves. See the [handoff](../HANDOFF.md) for verified capabilities and blockers.

## Discovery findings · Round 1

The reported problems are forgotten food, missed dates, duplicate purchases and the effort of deciding what to buy and cook. The goal is to reduce mental effort even if nobody opens the app when something is used. Aim for optional precise cooking guidance without requiring every cook to measure or log ingredients. No household routine has been validated.

**Hypothesis to test.** Separate a finished package from a household stockout. Show last known counts by location and their evidence, preserve uncertainty and let people check just the few items relevant to the next shopping or cooking decision. A forgotten update cannot be inferred with certainty from elapsed time or a purchase. A correction alone cannot distinguish eating, moving and waste. Keep printed date capture optional and distinct from freshness estimates.

Compare the cost of an immediate signal with a short check before shopping, including the fallback when nobody is home. Count avoided duplicate purchases alongside false reassurance that causes missed purchases. Record how often a check was requested, completed or ignored. No automation method or interface has been chosen.

## Round 2

The current list can contain repeated requests, a long trail of completed items and purchases that someone forgot to check off. Different people shop on successive trips. Less visited storage areas are easy to overlook. A person may value finding ingredients while having little incentive to record consumption.

**Proposed experiment.** Use arbitrary location names and include two similar locations in a lookup test. Can a cook find an ingredient without first doing setup or maintenance? Check for voluntary repeat use separately from contribution. Assume no report at the moment food runs out.

Compare a one-tap cart action with Undo and a separate put-away review against the current per-item prompt. Keep completed history out of the active list. Rehearse a missed tap with the next shopper, with and without a receipt. When purchase evidence matches an open request, offer to resolve it and preserve the option to buy more. Check quantities, order of events and duplicate imports. When evidence is absent, avoid inventing a purchase. Count repeat purchases and missed needs, plus the effort of resolving them.

A single-device trial can test lookup and tap effort. It cannot establish that the next shopper gets the right list. Verify the handoff separately with isolated devices and test data before relying on it in a household.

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
