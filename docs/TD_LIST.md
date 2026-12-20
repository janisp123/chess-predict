# Active project tasks

**Canonical location:** `docs/TD_LIST.md` on remote `main`.

## Current index

MEMORY-001: read the opening index and relevant task; consult [WORK_CHECKPOINT.md](WORK_CHECKPOINT.md) for current branch/PR and [MEMORY_PROTOCOL.md](MEMORY_PROTOCOL.md) for recovery. Historical evidence stays outside the active backlog.

Production: [Chess Predict](https://chess.paegle.dev/). Start with the [checkpoint](WORK_CHECKPOINT.md) and current PRs before resuming historical candidates below. Do not infer automation or a live build from a merge. Template-maintenance PRs are not inherited project tasks.

## Active backlog

### CHESS-021 — Reuse Stockfish within a match
- Status: IN_REVIEW. The owner requested faster play. See [the checkpoint](WORK_CHECKPOINT.md) for evidence and pending gates.
- Verify one worker across consecutive searches, unchanged search settings, fresh workers after failure or replacement, and no stale moves. Keep both game modes, local saves and prediction timing intact.
- Added by: codex (Owner request).
- Implemented by: codex (candidate `c650889`, pending integration).

### CHESS-001 — First playable Chess Predict
- Status: DONE. [First playable PR #1](https://github.com/janisp123/chess-predict/pull/1) merged on 2026-12-03; the production game is live. This is not a claim that the first merge hash is still what production serves.
- Owner approved planning and execution on 2026-12-03.
- Goal and acceptance: first-build design and test plan in docs/superpowers/.
- Dependencies: pinned chess rules/engine; live hosting and licensing verification are separate gates.
- Added by: dot (Owner request).
- Implemented by: dot (merged; see PR #1).

For each task, use a stable ID, clear goal, acceptance criteria, status (TODO/PARTIAL/BLOCKED/IN_REVIEW/DONE), dependencies, **Added by: chat/cw/codex/Owner**, and **Implemented by: Not yet** until verified. Preserve task attribution when another agent edits it. Completed work belongs in `docs/CHANGELOG.md`, not indefinitely here.

### CHESS-002 — Prediction duel, bigger board, and mobile rules
- Status: IN_REVIEW after local verification; candidate only, not merged or deployed.
- Owner requested two-sided prediction scoring, responsive bigger board and dismissible localized rules.
- Goal and acceptance: duel design and test plan in docs/superpowers/.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-003 — Reaction rain and Grimdark board style
- Status: IN_REVIEW; not merged or deployed.
- Owner requested visual effects that follow player predictions, and a live switch between board styles.
- Goal and acceptance: visual effects design and test plan in docs/superpowers/.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-004 — Move and Predict phase tokens
- Status: IN_REVIEW; not merged or deployed.
- Owner requested extra visual indication alongside the phase text: sword for the player move, question mark for Predict.
- Desktop uses top/bottom placement beside the board; narrow screens show the indicator by the status. No change to chess rules.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-005 — Normal / Slow movement and last-move arrow
- Status: IN_REVIEW; not merged or deployed.
- Owner requested two-second slow moves for both sides and an arrow showing the last actual move.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-006 — Stable board layout, weighted landings, and clearer alerts
- Status: IN_REVIEW; not merged or deployed.
- Owner requested toolbar New Game, Rules without reflow, explicit Slow behavior, visibly weighted landings, a clearer Grimdark knight, and palette-matched prominent check/mate text.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-007 — Open Chess header links away from the active game
- Status: IN_REVIEW; not merged or deployed.
- Owner requested that the main-site link and social/contact icons preserve the current game tab.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-008 — Icon-only ordinary Move and Predict status
- Status: IN_REVIEW; not merged or deployed.
- Owner requested removing the visible ordinary phase copy while keeping the sword and question mark. Preserve screen-reader announcements and visible important messages.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-009 — Difficulty, board rules and capture feedback
- Status: IN_REVIEW; draft only, no merge or deployment.
- Acceptance: Easy/Normal/Hard in both modes; Light/Dark without migrating saves; Rules centered over the board with localized icons, no reflow or lost progress; Slow capture crush at impact, skipped for reduced motion.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-010 — Side-coloured prediction feedback
- Status: IN_REVIEW; draft only, no merge or deployment.
- Acceptance: both marked squares use the predicted piece’s side colours and disappear five seconds after showing, without resetting on re-render or clearing the score.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-011 — Landing dust and capture options
- Status: IN_REVIEW; draft only, no merge or deployment.
- Acceptance: heavier pieces raise more dust; the persisted Effects button cycles Both/Off/Landing/Captures; both speeds respect selection and reduced motion without delaying play.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-012 / CHESS-013 — Checked release bundle and visibility fixes
- Status: IN_REVIEW; draft only, no deployment.
- Publish a bounded public-build artifact from exact checked source, with no production credentials. Private deployment design is infrastructure PR #71.
- Correct the effective Effects state, highlight the button when active, make dust easier to see, and use the colour-aware homepage P favicon.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-014 — Distinct shatter on captures
- Status: IN_REVIEW; draft only, no deployment.
- Acceptance: with capture effects active, the captured piece breaks along jagged seams and produces a short impact ring and debris. Preserve ordinary movement, effects preferences and chess input timing.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-015 — Board-first checkmate finale
- Status: IN_REVIEW; draft only, no deployment.
- Acceptance: the checkmated side collapses from its king out over roughly three seconds, including the player's pieces on defeat. Show Board Victory, Board Defeat or Board Draw, with Total Victory only when the player wins both board and predictions. Predict scoring stays independent and secondary. Reduced motion skips collapse; closing the result restores the final position.
- Added by: dot (Owner request).
- Implemented by: Not yet integrated.

### CHESS-016 — Wait for actual collapse before results
- Status: IN_REVIEW; not deployed.
- Effective Off skips the spectacle. An explicit active Effects choice lets the finale play even with OS reduced motion. For a live checkmate the result waits for visual completion and an approximately three-second minimum. Saved finals still open without replay.
- Added by: dot (Owner report).
- Implemented by: Not yet integrated.

### CHESS-018 — Review finished games
- Status: IN_REVIEW; not merged or deployed.
- Keep Last move during play. After the result, Review moves opens the final board with previous/next arrows. Each tap changes one played move, with a board arrow and move notation; prediction guesses are not moves.
- Replay is read-only and available for the locally saved game, including wins, losses and draws. Keep effects, score, orientation and save data intact.
- Added by: dot (Owner request).
- Implemented by: dot (candidate only).

## Completed status correction

### CHESS-019 — Animate move playback and draw finales
- Status: DONE in Git. [#3](https://github.com/janisp123/chess-predict/pull/3) merged at `6aece06a0439b67c1d8f960ebd1b1696da9534eb`. Do not select this work again. Current live deployment was not rechecked for this reconciliation.
- Last Move and post-game Previous/Next use a two-second animation independent of game speed. Forward captures reuse the crush effect, rewinding restores captured pieces, and the active arrow uses the site accent. No board arrows or changes to saved progress.
- Draws count as a loss. With finale effects on, both sides crumble from their kings before the draw dialog; a finished game still opens review after reload.
- Added by: dot (Owner request).
- Implemented by: dot (merged; see PR #3).
