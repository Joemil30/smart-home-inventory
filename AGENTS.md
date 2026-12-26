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
