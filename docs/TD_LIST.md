# Active project tasks

**Canonical location:** `docs/TD_LIST.md` on remote `main`.

## Current index

MEMORY-001: read the opening index and relevant task; consult [WORK_CHECKPOINT.md](WORK_CHECKPOINT.md) for current branch/PR and [MEMORY_PROTOCOL.md](MEMORY_PROTOCOL.md) for recovery. Historical evidence stays outside the active backlog.

Production: [Chess Predict](https://chess.paegle.dev/). Start with the [checkpoint](WORK_CHECKPOINT.md) and current PRs before resuming historical candidates below. Do not infer automation or a live build from a merge. Template-maintenance PRs are not inherited project tasks.

## Active backlog

For each task, use a stable ID, clear goal, acceptance criteria, status (TODO/PARTIAL/BLOCKED/IN_REVIEW/DONE), dependencies, **Added by: chat/cw/codex/Owner**, and **Implemented by: Not yet** until verified. Preserve task attribution when another agent edits it. Completed work belongs in `docs/CHANGELOG.md`, not indefinitely here.

### CHESS-020 — Build information · PREPARED, integration pending

- [Draft #4](https://github.com/janisp123/chess-predict/pull/4) displays the checked build ID and source revision in EN/LV/RU without disturbing the current game. [Independent review and both checks passed](https://github.com/janisp123/chess-predict/pull/4#issuecomment-7887914347) at `491d7cb34cb4ad88be1ce15ad87fb9e70cdc033f`.
- Added by: dot (Owner request). Implemented by: dot, with Codex reconciliation and browser verification.
- Keep the draft open. Verify freshness and protected checks before an Owner-authorized merge. Deployment requires separate authorization.

## Completed status correction

CHESS-001 through CHESS-019 are **DONE in Git**. See the [changelog](CHANGELOG.md) for dated evidence and [original task descriptions](https://github.com/janisp123/chess-predict/blob/a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0/docs/TD_LIST.md) for attribution and acceptance criteria. The old draft statuses are historical. Do not select these tasks again.

- [#1](https://github.com/janisp123/chess-predict/pull/1) integrated the first playable game and CHESS-002–017.
- [#2](https://github.com/janisp123/chess-predict/pull/2) integrated CHESS-018 post-game review.
- [#3](https://github.com/janisp123/chess-predict/pull/3) integrated CHESS-019 move playback and draw finales at `6aece06a0439b67c1d8f960ebd1b1696da9534eb` on 2026-12-03. No current live version is asserted.
