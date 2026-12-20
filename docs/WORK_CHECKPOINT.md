# Current working checkpoint

**CHESS-020 · STARTED 2026-12-20 (Codex continuation).** Owner-authorized full browser regression for [draft #4](https://github.com/janisp123/chess-predict/pull/4) on `feat/chess-build-info`. Verified starting head `066b79fb859fc217935af929469b4ee68ee8a798` and current main `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0`. Earlier focused checks are recorded in the PR. Next, reconcile main including the app footer, then exercise the checked build through the full browser suite. No M or D.

Current task: CHESS-019. Earlier sections are historical candidate notes.

- Repository: janisp123/chess-predict; canonical main. Draft PR #1. Live base e837b537006293019c0cf42b441f588490002e99 remains unchanged.
- Reduced motion previously showed Effects: Both while silently skipping effects. Off is now shown by default when reduced motion applies; explicitly choosing an active effect opts in. Enabled Effects uses the same accent as active speed. Dust is more visible. The four local hashed favicons reuse the homepage P design and follow saved color.
- Public CI can package exact verified same-repository Chess files, including licenses, a version marker and per-file SHA-256. No access to deployment keys or production. Private isolated route is design-only in server-infrastructure PR #71.
- Captures shatter into three pieces and seven stone chips with a localized impact ring. Ordinary landing dust and animation speed are unchanged.
- Board result is primary. A checkmated side collapses into material-themed rubble over three seconds; a centered dialog reports board and optional prediction result. The final position and saved data remain intact.
- Results wait on actual collapse animation completion when Effects is active, including explicit opt-in under reduced motion.
- Local proof: protocol PASS; Node 33/33; archive 3/3; static build and archive PASS; browser 32/32. Physical devices NOT RUN. No merge or deploy authorized for this candidate.
- Added by: dot (Owner request).
- Implemented by: dot (candidate only; integration pending).

## CHESS-017: share preview
- Added a static 1200×630 dark-board social image and metadata, not visible in the game UI. Vite copies the image through to the release archive.
- If the game moves to a different domain, update the absolute share URLs in `index.html`. If replacing the art, use a new versioned filename and update the static tags, release allowlist and tests together.
- Existing draft PR #1 only. No merge or deploy in this task.

## CHESS-018: read-only move review
- Base: `d16e3fed23c136ba182c27333badc7c5c11afb7f` (main). Branch: `feat/post-game-replay`.
- Result dialog offers Review moves after the existing finale. The arrows show the exact board, move coordinates and notation. Replay changes no saved data or outcome. The Last move toggle stays in ongoing games.
- Local proof: protocol, 36 unit tests, 4 bundle tests and 2 touch-screen replay scenarios passed. Physical phone not tested. See the pull request for full-suite results and production status.
- Next: verify pull-request checks and wait for the owner’s merge/deploy commands.

## CHESS-019: animated move review and draw finale
- Base: `247ced770f0415c923c797fde77630fbf020b5a2` (main). Branch: `feat/last-move-draw-finale`.
- Last Move repeats from the pre-move position. Post-game arrows step forward or backward through the actual board history. Forward captures reuse the current Effects setting; backward travel restores the capture. Input pauses during the two-second playback; no history is changed.
- Draw results never award a victory, and the visual finale crumbles both armies together. Turning Effects off still skips the finale.
- Next: verify pull-request checks and wait for owner merge/deploy commands.

## CHESS-020: discreet build information
- Top-left ⓘ opens EN/LV/RU build details without modifying the game. The ID uses the checked source commit's timestamp in Riga time and shows its full SHA.
- Metadata lives in built HTML; the package rejects missing, stale or duplicate metadata and retains the existing plain SHA build marker. Local development with no checked source shows no verified build information.
