# Current working checkpoint

## CHESS-021 • IN_REVIEW • 2026-12-20 19:19 UTC

**Scope and owner request.** Faster Chess Predict play in `janisp123/chess-predict`. Codex worked from `main` at `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0` on `codex/chess-021-reuse-stockfish`. The [implementation](https://github.com/janisp123/chess-predict/commit/c650889e643b642f3a8c25173fa43d549b5992bb) is `c650889e643b642f3a8c25173fa43d549b5992bb`. The following checkpoint commit changes documentation only.

**Result.** [The change](CHANGELOG.md#chess-021--worker-reuse-checks) keeps one Stockfish worker through completed searches in a match, with a fresh search state, the same difficulty and 650 ms budget, and no search before a required guess. Failed or cancelled work is discarded. Replacement and page exit release the worker. Source changes are confined to `src/engine.mjs` and `src/app.mjs`.

**Verification.** PASS on the implementation above for 40 Node tests, 37 local Chromium tests, 4 Python archive tests, the build, archive creation, protocol and whitespace. Regression coverage in `tests/platform.test.mjs` and `tests/browser/play.spec.mjs`. Physical devices and production checks NOT RUN. See [the review branch](https://github.com/janisp123/chess-predict/pulls?q=is%3Apr+head%3Acodex%2Fchess-021-reuse-stockfish) for the exact final head, checks and review before integrating. The build-info and task-archive drafts are independent.

**Next.** Verify final-head CI, release artifact and independent review. Preserve [release requirements](../AGENTS.md). No merge or deployment is claimed. Packaging alone does not establish a production delivery route.

## Prior integration record

Observed 2026-12-11 at `60dfa943a29206e469508e6ddbf504f4efc4c581` in `janisp123/chess-predict`. The [TD list](TD_LIST.md) and fresh PR evidence govern task selection; use this index to find them, not as permission to act.

- **Merged:** CHESS-019 move playback and draw finales, [#3](https://github.com/janisp123/chess-predict/pull/3) at `6aece06a0439b67c1d8f960ebd1b1696da9534eb`; app footer credit, [#9](https://github.com/janisp123/chess-predict/pull/9) at `60dfa943a29206e469508e6ddbf504f4efc4c581`. Neither is an implementation candidate. Merge is not proof of what production currently serves.
- **Open review:** [#4](https://github.com/janisp123/chess-predict/pull/4) is the CHESS-020 build-info draft; [#7](https://github.com/janisp123/chess-predict/pull/7) is a separate README-only hosting explanation. Neither is merged or an authorization to act. Verify current head and checks before review or any expressly approved next step.
- **Production:** [Chess Predict](https://chess.paegle.dev/) is the release target. No live verification or deployment took place for this reconciliation. Before claiming a release, compare the served build to its exact approved release marker/manifest and verify the site separately. Merge and production release remain separate gates.
- **Next:** Reconcile the current applicable PR, exact head and owner authorization with the TD list before choosing new work. Do not retry CHESS-019 or the footer integration. Earlier TD entries were not checked by this reconciliation and are not executable without fresh evidence.

[Previous checkpoint, complete historical record](https://github.com/janisp123/chess-predict/blob/60dfa943a29206e469508e6ddbf504f4efc4c581/docs/WORK_CHECKPOINT.md) · [Release checklist](https://github.com/janisp123/ai-project-template-public/blob/main/docs/NEW_PROJECT_SETUP.md#choose-and-record-the-release-target)
