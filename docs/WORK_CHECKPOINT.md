# Current working checkpoint

Current task: CHESS-002

- Repository: janisp123/chess-predict; canonical main. Owner requested a larger board, two-sided predictions, localized rules and the homepage navigation strip.
- Candidate: PR #1, adding CHESS-002 to the previously tested draft b983f180c26017095115b1f2898cf011d514b5b2. The currently served app is the earlier draft, not this update.
- Local proof: protocol PASS; Node 19/19 PASS; static build PASS; Chromium 9/9 PASS, including a 320 px viewport, desktop expansion, localized rules with dismissal, masthead, real engine moves and both visual scoring cues. Older saves preserve original rules. Physical devices NOT RUN.
- Known prior finding: multiple tabs can overwrite the browser autosave. Scope of CHESS-002 does not change cross-tab storage.
- Next: verify remote CI, then await separate merge or deploy instruction.
