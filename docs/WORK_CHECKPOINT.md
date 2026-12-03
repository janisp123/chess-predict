# Current working checkpoint

Current task: CHESS-010 (includes CHESS-009)

- Repository: janisp123/chess-predict; canonical main. Draft PR #1; base matches the live `de606b0324261320d613647b7c3ee9a165e05cdc`.
- Beginner preset mixes lower-strength results and legal mistakes. Normal and Hard are tuned for casual and stronger casual play, not human-calibrated.
- Keep existing saves and style IDs. Rules open over the board and block play until closed. Slow captures squash the victim at impact without extending travel. Reduced motion keeps the requested glide but skips the crush.
- Known prior finding: multiple tabs can overwrite the browser autosave; unchanged.
- Local proof: protocol PASS; Node 30/30 PASS; build PASS; desktop and mobile-width Chromium 21/21 PASS. Human Elo calibration and physical devices NOT RUN.
- Prediction board cues follow the piece colour and expire five seconds after display; scores are unchanged.
- Next: verify candidate checks. No merge or release authorization for this update.
- Added by: dot (Owner request).
- Implemented by: dot (candidate only; integration pending).
