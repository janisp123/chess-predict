# Chess Predict Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans for inline execution. Steps use checkbox syntax.

**Goal:** Build one standalone playable browser game with stock chess and next-move prediction.

**Architecture:** chess.js validates and replays all moves; one controller exports replayable snapshots. A dedicated Stockfish WASM worker accepts only the played position and difficulty, never the prediction. The page renders state and stores one local save plus independent theme/language preferences.

**Tech Stack:** HTML/CSS/ESM, Node built-in tests, chess.js, single-threaded lite Stockfish, Vite.

**Spec:** [First-build spec](../specs/2026-12-03-chess-predict-design.md).

## Global Constraints
- Two modes, two difficulty settings, one local save. No backend/account/network dependency beyond initial same-origin static assets. EN/LV/RU, four palette choices; no DNS or release.
- Normal and Hard are targets, not verified ratings. Neither guess nor score can influence an engine move. No merge or deploy during preparation.

## Review Focus
1. Closing during a pending AI move or prediction and resuming without duplicate scoring.
2. Castling, en passant, and promotion as full from/to/promotion identities.
3. Illegal or stale engine output must not mutate the active game; timeout must leave a retry path.
4. Malformed or blocked storage cannot crash or silently replace a valid current game.
5. On narrow screens and keyboard-only input the player can choose settings, play, guess, and promote.

### 1. Repo baseline and replayable rules
- [ ] Bind current main, record STARTED, set project guardrails; add pinned dependencies and lockfile.
- [ ] Write `tests/game.test.mjs`: illegal move rejected, White/Black first turn, normal auto-reply phase, pending guess survives replay, castling/promotion identity, checkmate ends without extra request, invalid save rejected, consecutive scoring and no duplicate AI move.
- [ ] Run `node --test tests/game.test.mjs` and observe RED.
- [ ] Implement `src/game.mjs`: `createGame({mode,side,difficulty})`, `restoreGame(snapshot)` and game methods `move, guess, reply, snapshot, phase, score`. Use strict UCI coordinate moves, derive score and phase by replaying initial game and event list. Do not mix disk state with UI state.
- [ ] Run tests again and commit proven slice.

### 2. Local preferences and AI
- [ ] Write `tests/platform.test.mjs` for invalid/blocked storage, whitelisted link overrides, two engine configurations, malformed engine responses and bounded timeout/cancellation.
- [ ] Observe RED then implement `src/preferences.mjs` and `src/engine.mjs`: versioned storage with bounded reads, and UCI handshake (`uciok`, `isready`) before `position startpos moves …` and a bounded search. Reject detached/stale output; allow retry from current game state.
- [ ] Wire single-threaded engine assets in `scripts/stage-engine.mjs`, retain provenance and notices; smoke-test real engine for both settings. Commit independently tested slice.

### 3. Playable, accessible browser flow
- [ ] Write browser tests for first load, normal and predict, both sides, random, promotion interaction, refresh mid-guess and post-guess, new game confirmation, and changing language/colour with live save.
- [ ] Implement `index.html`, `src/app.mjs`, `src/style.css`, `src/i18n.mjs`. Show accessible source/destination square labels, mobile/touch support, prompt/result status, reset confirmation, recovery messaging and coin-flip reduced-motion handling. Preserve focus and keyboard play.
- [ ] Verify desktop/mobile layouts, translation parity, no outside requests, byte-stable save through preference changes, and real packaged engine. Keep candidate unmerged.

### 4. Reviewable artifact
- [ ] Run inherited protocol checks, complete Node tests, production build and browser smoke. Record commands and exact evidence in checkpoint; include limitations and hosting/rollback requirements. Never claim a calibrated Elo or hosted release without separate evidence.
- [ ] Compare branch against latest main and prepare a draft PR. No production deployment. Work can check the final candidate separately.
