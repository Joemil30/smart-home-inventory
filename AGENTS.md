# Working on Stocked

## Start every Stocked session here

Read both original briefs in full at the start of work and after any context reset when available. Keep them in mind throughout the conversation, including brainstorming and design reviews.

1. `private-context/01-stocked-project-history.md` preserves the original history, motivations, household feedback and earlier ideas. Verify historical claims against current evidence.
2. `private-context/02-stocked-master-project-context.md` defines the owner's product goals, collaboration preferences, design standards and data protection requirements. Treat proposed features as ideas pending decisions. Follow later instructions from the owner when priorities change.

These are private, verbatim reference copies. Keep them out of Git, deployments and shared artifacts. Other checkouts may lack them. Preserve the originals and record subsequent decisions separately.

Read `private-context/03-stocked-interviews.md` when available for subsequent interview notes. Keep personal context there and use only general product implications in shared documents.

Then read the [current handoff](HANDOFF.md) and [household direction](docs/HOUSEHOLD_DIRECTION.md). Treat dated claims in older notes, launch plans and previous permissions as history. Verify the current branch, release and task before editing.

## Standing decisions

- Protect the existing household. Keep the device kitchen, origin, IDs, stores, offline shell and export paths intact. Before data work read [backup and recovery](notes/05%20Backup%20and%20Restore.md). Require isolated restore evidence, a recovery plan and versioned, tested migrations with pre-change snapshots. Never clear live storage, test against real groceries or silently reconcile devices.
- This repository is public. Keep exports, screenshots of real homes, keys, codes and private test artifacts out of the tree and away from third parties. Use synthetic data on loopback in disposable profiles. Never switch on cloud, run hosted mutations or deploy experimental changes without explicit approval. Pushing the deployment branch publishes the repository root.
- Keep inventory central. Preserve store-specific history and General last. Treat a catalog hit as prior knowledge. Keep predictions separate from explicit buys. Never infer deletion from a missing photo. Respect confirmation preferences, Undo and reduced motion. See [interaction rules](notes/11%20Confirmations%20and%20History.md).
- For substantial visual work, study current mobile references and accessibility guidance, then show distinct alternatives with realistic data. Test cold start, empty, offline, partial failure, retry and recovery. Avoid a framework rewrite without measured benefit and an export/offline strategy.

## Evidence and ownership

- [Tests](test/README.md) describe local suites. For cloud work read both account ADRs, [setup](docs/ACCOUNT_SETUP.md) and [historical staging evidence](docs/CLOUD_VERIFICATION.md). Keep legacy SQL separate. Never infer production policy from a local test.
- Update the current section of HANDOFF for verified changes, limits and priorities. Keep proposals in HOUSEHOLD_DIRECTION and dated decisions in ADRs. Record actual releases in [CHANGELOG](CHANGELOG.md) and follow [release history](docs/RELEASE_HISTORY.md) including shell bump, snapshots and live smoke after authorization. Do not move existing tags.

<!-- stocked-review:begin -->
## Stocked review workflow

For product planning, read [the decision guide](docs/stocked/product.md). Challenge suggestions when they add work or create ambiguity. Explain the household consequence and give a recommendation. Respect requests to brainstorm or review only. For implementation tasks, own the full cycle below. Keep simple changes proportionate.

1. Identify the current source, local changes, [review command](test/README.md#stocked-review) and disposable fixture. Preserve existing work. Test on a local build in isolated profiles. Never reset or migrate a real household, call live AI with personal data, publish or deploy during review.
2. For meaningful changes to a user flow, explicitly spawn the **stocked_reviewer** custom agent. Give it the current build, test setup and a household goal in ordinary words. Keep the proposed fix and prior findings out of the first attempt where possible. Give the independent reviewer a fresh context. For the first encounter it reads only the role and the household task, then reads the public decisions. The private briefs and project startup reading above are for the developer. Ask it to use the rendered app on a phone viewport, try a second entry point and report proof. If it inherited the answer, ask for a fresh variation. If unavailable, give a fresh general subagent the same role from .codex/agents/stocked_reviewer.toml. If no delegation is available, run a separate pass and report the limitation. Never claim a named agent ran unless it did.
3. For changes to inventory, sync, checkout, persistence or migrations, also ask an independent reviewer to trace data safety against disposable fixtures. Check identity, units, separate batches, duplicate saves, upgrade/recovery and privacy as relevant. Only the main agent edits the project. Reviewers work on the same stable build. Wait for their results before changing it.
4. Reproduce important findings and check the test assumptions. Implement the smallest coherent repair across relevant paths. Add a regression check where feasible, run the project tests and have the reviewer retry the failed task and a nearby alternative on the rebuilt preview. Resolve disagreements with observed outcomes. Continue until important in-scope failures are resolved or a concrete blocker remains. No repetitive cosmetic churn.
5. Deliver one tested preview. Lead with the most important before/after behavior. State the build, reviewer actually used, what passed, failed or could not be checked, and one decision for Joe only if necessary. Keep a short current-state note with run commands and remaining work. Update docs/stocked/product.md for explicit product decisions. Preserve unresolved ideas as open questions.
<!-- stocked-review:end -->
