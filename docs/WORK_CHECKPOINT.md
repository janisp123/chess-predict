# Current working checkpoint

Current task: CHESS-005

- Repository: janisp123/chess-predict; canonical main. Owner requested Normal/Slow pacing, two-second actual moves by either side, and a last-move arrow.
- Candidate: draft PR #1 adds CHESS-005 to f6124c357fee888963ade17ad33b6bd9bdd97c57. The public site is still the initial draft.
- Local proof: protocol PASS; Node 27/27 PASS; static build PASS; Chromium 16/16 PASS. Verified two-second duration for both sides, locked input and Predict sequencing, reduced motion, rotated last-move arrows, and resume without replaying motion. No physical device testing or production changes.
- Known prior finding: multiple tabs can overwrite the browser autosave. Scope of CHESS-005 does not change cross-tab storage.
- Next: verify remote CI; no merge or deployment without separate authorization.
