# Current working checkpoint

Current task: CHESS-011

- Repository: janisp123/chess-predict; canonical main. Draft PR #1; base matches the live `44a4e961fbdf4a95c8bb1b28bcc29d65f208960a`.
- Visual effects layer is independent of the chess board and the two-second glide. Heavier pieces make a larger dust puff and weight-based squash. Captures briefly crush the captured piece. The local Effects preference cycles Both, Off, Landing, Captures.
- Reduced motion suppresses the extra effects without disabling Slow. Normal does not wait for effects; play and autosave remain unchanged.
- Known prior finding: multiple tabs can overwrite the browser autosave; unchanged.
- Local verification: protocol PASS; Node 31/31; Chromium 26/26; static build PASS. Inspected captured impact frame.
- Next: verify candidate checks. No merge or release authorization for this update.
- Added by: dot (Owner request).
- Implemented by: dot (candidate only; integration pending).
