# Current working checkpoint

Observed 2026-12-11 at `60dfa943a29206e469508e6ddbf504f4efc4c581` in `janisp123/chess-predict`. The [TD list](TD_LIST.md) and fresh PR evidence govern task selection; use this index to find them, not as permission to act.

- **Merged:** CHESS-019 move playback and draw finales, [#3](https://github.com/janisp123/chess-predict/pull/3) at `6aece06a0439b67c1d8f960ebd1b1696da9534eb`; app footer credit, [#9](https://github.com/janisp123/chess-predict/pull/9) at `60dfa943a29206e469508e6ddbf504f4efc4c581`. Neither is an implementation candidate. Merge is not proof of what production currently serves.
- **Open review:** [#4](https://github.com/janisp123/chess-predict/pull/4) is the CHESS-020 build-info draft; [#7](https://github.com/janisp123/chess-predict/pull/7) is a separate README-only hosting explanation. Neither is merged or an authorization to act. Verify current head and checks before review or any expressly approved next step.
- **Production:** [Chess Predict](https://chess.paegle.dev/) is the release target. No live verification or deployment took place for this reconciliation. Before claiming a release, compare the served build to its exact approved release marker/manifest and verify the site separately. Merge and production release remain separate gates.
- **Next:** Reconcile the current applicable PR, exact head and owner authorization with the TD list before choosing new work. Do not retry CHESS-019 or the footer integration. Earlier TD entries were not checked by this reconciliation and are not executable without fresh evidence.

[Previous checkpoint, complete historical record](https://github.com/janisp123/chess-predict/blob/60dfa943a29206e469508e6ddbf504f4efc4c581/docs/WORK_CHECKPOINT.md) · [Release checklist](https://github.com/janisp123/ai-project-template-public/blob/main/docs/NEW_PROJECT_SETUP.md#choose-and-record-the-release-target)

## CHESS-020: discreet build information
- Top-left ⓘ opens EN/LV/RU build details without modifying the game. The ID uses the checked source commit's timestamp in Riga time and shows its full SHA.
- Metadata lives in built HTML; the package rejects missing, stale or duplicate metadata and retains the existing plain SHA build marker. Local development with no checked source shows no verified build information.

**CHESS-020 · STARTED 2026-12-20 (Codex continuation).** Owner-authorized full browser regression for [draft #4](https://github.com/janisp123/chess-predict/pull/4) on `feat/chess-build-info`. Verified starting head `066b79fb859fc217935af929469b4ee68ee8a798` and current main `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0`. Earlier focused checks are recorded in the PR.

**Local verification complete · draft only.** Reconciled main at `3a09414303afd054d5b6754df68f1b4695fafd47`. Only the checkpoint and changelog conflicted. The footer and build dialog coexist without app changes during reconciliation.

- Debian 13, Node 24.22.3, Playwright 1.58.2, system Chromium 156.0.8078.79 on local Vite preview. Restored locked dependencies with `npm ci --ignore-scripts --no-audit --no-fund` using a writable temporary cache.
- `npm test` 38/38 and `CHECKED_SOURCE=$(git rev-parse HEAD) npm run build` passed. `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` passed 38/38. Desktop and mobile viewports included keyboard controls, focus return, localized UI (EN/LV/RU), active-save preservation, engine and prediction flows, promotion, motion, replay and footer navigation with mocked external requests.
- Reused the original 5/5 packer unit result because the packer and its tests are unchanged. See draft #4 for final revision metadata and check results. No physical device or production run.
- Next, verify hosted checks and arrange independent review of the final draft head. Separate Owner M and D gates remain in force. No merge or deployment.
