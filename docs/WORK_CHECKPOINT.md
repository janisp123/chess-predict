# Current working checkpoint

Current task: CHESS-007

- Repository: janisp123/chess-predict; canonical main. Owner requested Chess header links open separately so the active game tab stays put.
- Candidate: draft PR #1 adds CHESS-007 to 404c9ee66abfcc5a826ffef04f154e77ade2b2ff, including the latest alignment and animation polish. Public site is still 03afafd0ddf209052060c6962f3c30ed80dc8569.
- Local proof: protocol PASS; Node 29/29 PASS; static build PASS; Chromium 19/19 PASS. Main and GitHub links tested by opening separate tabs; active game and its save remained unchanged. Email uses the browser's mail handler without navigating the game tab. Physical device testing not run.
- Known prior finding: multiple tabs can overwrite the browser autosave. Scope does not change cross-tab storage.
- Next: verify remote CI before handing off deployment. No merge or DNS update.
