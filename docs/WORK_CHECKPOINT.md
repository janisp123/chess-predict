# Current working checkpoint

Current task: CHESS-001

- Repository: janisp123/chess-predict; canonical main. Owner authorized first build on 2026-12-03.
- Candidate: feat/chess-predict-mvp, based on e1112bdbd642bfbb59a183236072f5ad265cabb4; verified local app revision `48aecd8789a4da7cbb9f4120496f2ad232410691`. Draft review only. Not merged or deployed.
- Verified locally: Python protocol PASS; Node 13/13; static build PASS; Chromium 5/5, including both real Stockfish settings, resumed prediction, new-game confirmation, random-side display, keyboard promotion, engine retry and denied storage. Chromium used the pinned 158.0.0 headless package in the test environment after the standard browser download was unavailable. CI uses normal Playwright Chromium.
- Limits: mobile-width Chromium only, not a physical phone or Safari. The two ratings are engine settings, not measured player Elo. No verified hosted target, production headers, licence selection or corresponding-source release receipt.
- Next: verify GitHub CI and review the exact draft; require explicit merge and independent production authorization. No automatic release.
