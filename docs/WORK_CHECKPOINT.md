# Current working checkpoint

Current task: CHESS-006

- Repository: janisp123/chess-predict; canonical main. Owner requested a stable Rules layout, toolbar New Game, reliable explicitly selected Slow, weighted landings, a clearer Grimdark knight, and palette-matched prominent Check and Checkmate cues.
- Candidate: draft PR #1 adds CHESS-006 to 03afafd0ddf209052060c6962f3c30ed80dc8569. The public site is still the earlier 03afafd draft.
- Local proof: protocol PASS; Node 28/28 PASS; static build PASS; Chromium 18/18 PASS. Includes 1328 px Russian toolbar alignment, unchanged board dimensions when Rules opens/closes, explicit two-second Slow under reduced motion, fixed duration with stronger heavy-piece landings, and palette-matched large checkmate status. No physical device testing or production changes.
- Known prior finding: multiple tabs can overwrite the browser autosave. Scope of CHESS-006 does not change cross-tab storage.
- Next: verify remote CI; no merge or deployment without separate authorization.
