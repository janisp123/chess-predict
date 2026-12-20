# Current working checkpoint

## CHESS-021 • STARTED • 2026-12-20 19:13 UTC

Owner requested faster play. Codex is working in `janisp123/chess-predict` on `codex/chess-021-reuse-stockfish` from `main` at `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0`. Reuse the local Stockfish worker only within a single match. Preserve difficulty, search time, guess order, error recovery and cancellation. Source and tests pending. No merge or release recorded. Next, reproduce repeated starts in the browser, then verify the worker lifecycle.

## Prior integration record

Observed 2026-12-11 at `60dfa943a29206e469508e6ddbf504f4efc4c581` in `janisp123/chess-predict`. The [TD list](TD_LIST.md) and fresh PR evidence govern task selection; use this index to find them, not as permission to act.

- **Merged:** CHESS-019 move playback and draw finales, [#3](https://github.com/janisp123/chess-predict/pull/3) at `6aece06a0439b67c1d8f960ebd1b1696da9534eb`; app footer credit, [#9](https://github.com/janisp123/chess-predict/pull/9) at `60dfa943a29206e469508e6ddbf504f4efc4c581`. Neither is an implementation candidate. Merge is not proof of what production currently serves.
- **Open review:** [#4](https://github.com/janisp123/chess-predict/pull/4) is the CHESS-020 build-info draft; [#7](https://github.com/janisp123/chess-predict/pull/7) is a separate README-only hosting explanation. Neither is merged or an authorization to act. Verify current head and checks before review or any expressly approved next step.
- **Production:** [Chess Predict](https://chess.paegle.dev/) is the release target. No live verification or deployment took place for this reconciliation. Before claiming a release, compare the served build to its exact approved release marker/manifest and verify the site separately. Merge and production release remain separate gates.
- **Next:** Reconcile the current applicable PR, exact head and owner authorization with the TD list before choosing new work. Do not retry CHESS-019 or the footer integration. Earlier TD entries were not checked by this reconciliation and are not executable without fresh evidence.

[Previous checkpoint, complete historical record](https://github.com/janisp123/chess-predict/blob/60dfa943a29206e469508e6ddbf504f4efc4c581/docs/WORK_CHECKPOINT.md) · [Release checklist](https://github.com/janisp123/ai-project-template-public/blob/main/docs/NEW_PROJECT_SETUP.md#choose-and-record-the-release-target)
