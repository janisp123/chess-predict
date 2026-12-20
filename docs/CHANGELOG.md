# Changelog — verified completed work

No project implementation completed yet. When a task is finished, record exact commit/PR, files, tests (PASS/FAIL/NOT RUN) and verified integration. Preserve older entries rather than overwriting history.

## 2026-11-18 — Owner command convention for cross-agent resumes (chat; documentation only)

Added **continue** (read/plan/ask approval), **continue and implement** (resume only within previously approved scope) and **check status** (read-only), and recorded PRO-004. New projects inherit the same rule. No application code or release work is included.

## 2026-11-29 — TEMPLATE-002 STARTED (chat)

Owner approved modernization of the shared template: safe approved-task resumption, checked merge authorization, automation and portability rules. Baseline `c4853de8259c238760ea1c96a3969167f4b85d96`. Existing action-pinning PR #3 is separate. Private repository has no protected main; ruleset read returned upgrade required. Tests: NOT RUN. Status: branch work, not merged.

### TEMPLATE-002 — review branch implementation (chat)

Updated generic rules, protocol, decisions, setup, README and PR checklist. No workflows/code/settings changes. Existing action-pinning PR #3 remains separate. Final-head CI and merge not yet verified.

## 2026-11-29 — CONTINUOUS-001 STARTED (chat)

Owner approved continuous execution of authorized work; baseline cc6d217dd415f8f397c1a4d1d6e34ab790f2d055. No changes to security gates. Tests: NOT RUN at start.

## 2026-11-29 — CODEX-001 STARTED (chat)

Owner approved Codex as last resort. Baseline `2b3842347f88d6b01696d5bfb6e7bba7f18bbb75`. Documentation-only operating rule; no security or release-gate changes. Tests NOT RUN at start.

### CODEX-001 — candidate (chat)

Updated AGENTS, shared protocol and decisions. Existing gates preserved. Final-head CI pending.

## 2026-11-29 — HANDOFF-001 STARTED (chat)

Owner approved GitHub-based agent communication and short check/ask commands. Baseline 960a6f1a032840966a18d666f618cdc504ca9ee2. Documentation and structural validation only; preserve existing authority, release gates, usage control and single backlog. No new automation, credentials, server or billing changes. Tests NOT RUN at start.

### HANDOFF-001 candidate (chat)

Added common check/ask/reply commands, single-thread message format, on-demand activation and attribution/revision/duplicate/authorization safeguards. No second backlog or triggers. Structural CI pending; command interpretation is documented behavior, not automated enforcement.

## 2026-11-29 — HANDOFF-001 simplification STARTED (chat)

Owner supersedes the earlier communication shortcuts with CC, AC and R only. Baseline 6cb16afba322858adb99f22616c645644595f871. R strictly review-only except posting its answer. Documentation only; no automatic agent activation, permission, spending or live changes. Tests NOT RUN at start.

### HANDOFF-001 simplification candidate (chat)

Replaced earlier communication shortcuts with CC, AC, R; optional agent name is not a new command. AC queues questions for other agents, without activation. R cannot implement even previously approved tasks; only permitted write is the answer in its GitHub thread. Existing C/S/M/RO and pause controls unchanged. CI pending.

## 2026-11-30 — NEXT-ACTION-001 STARTED (chat)

Owner approved universal explicit next-action reporting for Chat, Work and Codex. Baseline 908bb9e3a9a7d558d3342332614b37f86e174818. Documentation only; no runtime, permission, workflow or deployment changes. Tests NOT RUN at start.

### NEXT-ACTION-001 candidate (chat)

Added identical shared protocol rule, AGENTS pointer and approved decision. No extra commands, permissions or automation. Structural CI pending. Existing project copies need checked propagation; open implementation PRs must reconcile updated shared rules before merge.

- 2026-11-30 — STARTED HANDOFF-001 (cw, Owner request). Baseline a9f1e4b903f98463141ab6a8bcd693ab242ed9f3. Update role instructions and shared protocol for complete comment catch-up and correctly threaded responses.

## 2026-11-30 — JOB-MONITOR-001 STARTED (chat)

Owner approved reusable long-job monitoring. Baseline 2257ce1ee777b25ed6279b6b051d241355b8cd96. Build runner-only supervisor, explicit phase deadlines, bounded metadata snapshots via official pinned GitHub artifact upload, read-only connector verification and synthetic healthy/stalled/failure tests. No server changes, repository-write permission, new subscription or trigger of current #40 VM. Tests NOT RUN.

### JOB-MONITOR-001 candidate (chat)

Added hosted-only supervisor, phase deadlines, immutable one-day artifacts through pinned official action, synthetic healthy/overdue/failed workflow and adoption documentation. CI and live artifact visibility unverified. Server and existing repos still need checked adoption; no changes to running VM.


## 2026-11-30 — NOTIFY-001 STARTED (chat)

Owner requested no routine mentions or notification spam; notify only meaningful completion after a wait or required owner action. Documentation only; no new activation, subscriptions, credentials or settings changes. Baseline ab86d2d4816c18e4511ac06be785e4cfbf8c1ae6. Tests NOT RUN at start.

### NOTIFY-001 candidate (chat)

Shared instructions updated; no notification mechanism or settings changed. Structural CI pending.


## 2026-11-30 — JOB-MONITOR-001 progress reporting STARTED (chat)

Owner approved phase-by-phase S reports for long tests, including completed/current/pending phases, heartbeat, progress indicator and refresh control when supported. Baseline 70c285a64f7c24a37152742cc8fd325bb8d6f1ea. Documentation only; no CI runtime, permissions, notification or VPS changes. Structural checks NOT RUN at start.

### JOB-MONITOR-001 progress reporting candidate (chat)

Standard S phase checklist and progress display documented, with evidence and uncertainty rules. No runtime changes. Structural CI pending.

## 2026-11-30 — MEMORY-001 STARTED (chat)

Owner approved shared memory upgrade for template and repositories. Baseline 9da8508964efe12442f240656f23a2e12e75bc4e. Candidate: repository identity, compact startup, current checkpoints, branch discovery, concurrency and Git fallback. No runtime, permissions, subscriptions or deployment changes. Final checks and fresh-session acceptance NOT RUN.

## 2026-12-03 — CHESS-001 STARTED (dot)

Owner approved design planning and implementation of first playable candidate. Baseline `e1112bdbd642bfbb59a183236072f5ad265cabb4`; branch `feat/chess-predict-mvp`. Design and plan recorded; product tests NOT RUN at start. No merge, hosting or DNS authorized.

### CHESS-001 — first tested candidate (dot)
Local application revision `48aecd8789a4da7cbb9f4120496f2ad232410691`: portable browser build, chess rules and predictions, two real engine configurations, browser-only resume, coin flip and EN/LV/RU theme controls. Python protocol PASS, Node 13/13 PASS, static build PASS, Chromium 5/5 PASS. Physical devices, production and Elo calibration NOT RUN. M/D not performed.

## 2026-12-03 — CHESS-002 STARTED (dot)
Owner requested a larger board and a head-to-head opponent prediction contest. Existing tested Chess candidate is the base. See the duel design and implementation plan. Tests NOT RUN at start.

## 2026-12-03 — CHESS-003 STARTED (dot)
Owner requested prediction-driven code rain, an original grimdark board and pieces, and a live style switch. Base Chess PR #1 head 7424b2c3d98c8d5d9c94387f238061d7b8ab7f81. Tests NOT RUN at start.

## 2026-12-03 — CHESS-004 STARTED (dot)
Owner requested board-side phase tokens in addition to the live status text. Inspired by a single consolidated initiative indicator, not copied graphics. Desktop sword is near player's edge during Move; question mark near the opposite edge during Predict. On small screens the same indicator sits by the status text. Hide while the AI acts or the game ends. No chess logic or deployment changes. Tests NOT RUN at start.

## 2026-12-03 — CHESS-005 STARTED (dot)
Owner requested exactly Normal and Slow, two-second movement by both sides in Slow, and a last-move arrow. Base Chess PR #1 f6124c357fee888963ade17ad33b6bd9bdd97c57; not deployed. Test phase sequencing, preference persistence, orientation, and reduced motion.

## 2026-12-03 — CHESS-006 STARTED (dot)
Owner requested New Game in the toolbar, a Rules overlay that does not reflow the board, reliable explicitly selected Slow, weighted landings, and a more identifiable Grimdark knight. Base exact live draft 03afafd0ddf209052060c6962f3c30ed80dc8569. No change to chess rules, scoring, hosting, or production in this candidate. Tests NOT RUN at start.

## 2026-12-03 — CHESS-007 STARTED (dot)
Owner requested that Chess header links open separately rather than navigate away from an active game. Base draft 404c9ee66abfcc5a826ffef04f154e77ade2b2ff. No publication or Caddy changes.

## 2026-12-03 — CHESS-008 STARTED (dot)
Owner requested icon-only normal Move/Predict cues. Base draft c11364fc2fc32efb0cb43eee69636be3ffe43779; keep accessible phase text, prominent check and mate messages, and visible engine error/waiting status. No gameplay or server changes.

## 2026-12-03 — CHESS-009 STARTED (dot)
Owner requested beginner/casual/stronger-casual difficulties, Light/Dark names, rules over the board with phase cues, and a crushing capture animation. Base live draft de606b0324261320d613647b7c3ee9a165e05cdc. Plan: test engine selection and saves, modal pause/dismissal/localization, and capture timing; preserve Slow and reduced-motion behavior. No release authorized. Tests NOT RUN at start.

## 2026-12-03 — CHESS-010 STARTED (dot)
Owner requested that correct prediction square outlines and check badges match the correctly predicted piece’s side, instead of green for both. Base draft 1da68041e1f67a644920893b4eb723793c9323ce. No scoring or release change. Tests NOT RUN at start.
Owner also requested that the board cue disappear after five seconds, without erasing scores.

## 2026-12-03 — CHESS-011 STARTED (dot)
Owner requested more visible weight-driven landing dust and switchable landing/capture effects at either speed. Base live draft 44a4e961fbdf4a95c8bb1b28bcc29d65f208960a. Plan: persist a four-way toggle; layer transient dust and crush visuals without delaying play; keep reduced-motion support. Tests NOT RUN at start. No release authorized.

## 2026-12-03 — CHESS-012 STARTED (dot)
Owner requested hands-off Chess deployment using the existing GitHub-to-VPS mechanism. Base live draft bf891fbb1c690a4e652b46c5fae7fa724ee2ea30. Prepare a checked public build archive and a separate private, Chess-only release target. No credential, VPS, DNS or homepage change in this candidate. Tests NOT RUN at start.

## 2026-12-03 — CHESS-013 STARTED (dot)
Owner reported invisible landing/capture effects and requested the homepage’s adaptive P favicon on Chess. Reproduced Both being silently suppressed by reduced motion. Correct the effective indicator, keep reduced motion as default unless manually overridden, and strengthen the dust. No production changes authorized in this candidate.

## 2026-12-03 — CHESS-014 STARTED (dot)
Owner requested that capture impacts look distinct and stronger than ordinary moves. Preserve the existing glide, landing dust and settings. Add broken piece fragments and debris; keep motion optional and do not delay either speed. Base draft e6bbafca470a2bfff8e8bae27755c0657fbec291. Tests NOT RUN at start.

## 2026-12-03 — CHESS-015 STARTED (dot)
Owner requested a three-second checkmate collapse and a board-first result panel. In either theme and orientation only the checkmated side collapses. Predictions are secondary; total victory requires both wins. Keep saved games and ordinary captures unchanged. Base live draft 4bea646275f4e19a3e24ad1abcfbd32d31e16539. Tests NOT RUN at start.

## 2026-12-03 — CHESS-016 STARTED (dot)
Owner reported that the result could appear without the checkmate collapse. In reduced motion, explicit active Effects settings currently enable move effects but not the finale. Match the effective Effects setting and wait for actual collapse animations to finish before the result opens. Base live e837b537006293019c0cf42b441f588490002e99. Tests NOT RUN at start.

## 2026-12-03 — CHESS-017 STARTED (dot)
Owner approved a standalone Discord/social preview image with the game's dark board. Do not change the rendered game. Baseline: checked draft `1bec05ae71e65a5a92b6eebb6f75c1bb0e4d4dd5`.

- 2026-12-03 | CHESS-018 | dot | STARTED: add read-only board replay to finished games; preserve Last move during play. Baseline: `d16e3fed23c136ba182c27333badc7c5c11afb7f`.

- 2026-12-03 | CHESS-019 | dot | STARTED: animate Last Move and review navigation; crumble both colours on draws. Baseline: `247ced770f0415c923c797fde77630fbf020b5a2`.

### 2026-12-10 · App footer credit — LOCAL VERIFIED (not released)

The app credit uses paegle.dev · 2026. A phone-sized browser verified the link opens separately without a referrer. No publication.

### 2026-12-10 · App footer browser checks — STARTED

Correct the browser-test selectors and expectations for the draft footer. No runtime, distribution package or release changes in this follow-up.

Focused Chromium test confirmed both site links open separately, with no opener, and leave the saved game unchanged. Production build and 37 unit checks passed. GitHub checks pending; draft only.

## 2026-12-11 — AUDIT-P1 STARTED (dot)

Owner approved documentation-only checkpoint reconciliation and offline validation. Baseline `60dfa943a29206e469508e6ddbf504f4efc4c581`. No merge, deployment, runtime, permission or setting changes. No tests had run at start.

### AUDIT-P1 — documentation reconciliation candidate (dot)

Corrected CHESS-019 using [#3](https://github.com/janisp123/chess-predict/pull/3) merge `6aece06` and recorded the separate [#9](https://github.com/janisp123/chess-predict/pull/9) footer merge. The checkpoint distinguishes open PRs from completed integration; no new live claim.

Verification: exact remote PR metadata and local documentation assertions checked. No application or live tests run; candidate remains for review. No runtime, settings, merge or deployment changes.

## 2026-12-20 — CHESS-021 STARTED (codex)

Owner requested faster play. Starting from `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0`, reuse Stockfish between successful searches in one match while keeping the existing timing and safeguards. Tests pending.

### CHESS-021 — Worker reuse checks

Codex tested implementation `c650889e643b642f3a8c25173fa43d549b5992bb` against `a515c9a3a3d4575b46f6cd60b1fe0ec269c5d6e0`. The regression in `tests/browser/play.spec.mjs` counted two real Stockfish workers for a reply and forecast on the baseline. The candidate used one. `tests/platform.test.mjs` checks the same 650 ms budget and strength, a fresh position and readiness barrier for each search, stale output, failure, cancellation, retry and disposal. No engine distribution or dependency changed.

Local PASS with Node 24.24.0 and Chromium 147.0.7727.0. Ran `npm ci --ignore-scripts`, `npm test` (40), `npm run build`, `npm run test:browser` (37), the four Python release archive tests, archive creation, the project protocol check and `git diff --check`. The system Chromium launcher lacked its executable and the Playwright download failed. Used a separate Chromium binary via `CHROMIUM_PATH` for the local browser tests.

For the comparison, serve both Vite production builds locally. Use six fresh touch-enabled Chromium contexts per version, 390 × 844, no throttling, reversing the order in each successive pair. Restore a Normal Predict game as White after the AI forecast and White's e2e4 move. Tap e7 then e5. Use browser timestamps for the final tap's click event, the first Stockfish bestmove message, the next go command and the second bestmove. Count worker starts from the guess until the second response.

| Version | Starts in each trial | Reply to forecast start, ms | Guess to second response, ms |
| --- | --- | --- | --- |
| Baseline | 2 | 313, 244, 333, 333, 392, 382 | 2037, 1919, 2049, 2113, 2238, 2089 |
| Candidate | 1 | 25, 32, 21, 28, 33, 35 | 1650, 1735, 1762, 1796, 1630, 1804 |

Median time between searches fell from 333 to 30 ms. The median for both responses fell from 2069 to about 1749 ms. These are local samples through engine output. Hardware, load, physical touch latency and final paint can affect the player experience. Hosted checks, independent review and any production release are separate.
