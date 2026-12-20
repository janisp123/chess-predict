# Chess Predict

**[Play Chess Predict](https://chess.paegle.dev/)**

Play a regular game against an AI, or compete against it to predict each other’s next move. The chess result and prediction result are independent.

- Pick White, Black, or a coin flip. White always moves first.
- Three AI difficulties: Easy (beginner practice, mixing legal mistakes with low-strength engine play), Normal (casual, 1320 engine setting), and Hard (stronger casual, 1580 engine setting). These are tuning presets, not verified ratings against humans.
- In a new Predict game, both guesses are committed before the other side moves. Every exact match counts as one; the side with more correct guesses wins the prediction contest, and equal scores are a draw. Older saved Predict matches keep their original scoring rules.
- Use Bigger board on a roomy screen, or close and reopen the localized Rules popup over the board. It explains the sword and question mark and pauses play until closed.
- Switch the visual style mid-game between Light and Dark. In Predict, your hits raise the background rain density and three consecutive misses clear it. Reduced-motion mode hides the animation.
- Normal keeps moves instant; Slow gives each move a two-second glide. Effects cycles between Both, Off, Landing and Captures. Heavier pieces kick up more dust; a capture can shatter the captured piece. Reduced motion skips those extras without disabling an explicitly selected Slow glide. Last move toggles a board arrow.
- One active game is saved in this browser. New Game replaces it when you start the replacement; clearing site storage removes it. No accounts, trackers, database or saved games on a server.
- EN/LV/RU and four colour choices. A link from another site may set launch preferences using `#lang=lv&color=blue`; this applies for that visit without overwriting existing preference storage. Direct visits work without the homepage.

## Why this hosting

I hosted Chess Predict on my VPS to learn to deploy a real site on its own HTTPS subdomain before tackling a game with accounts. It's a static browser game and doesn't require a VPS to run. [Portfolio hosting choices](https://github.com/janisp123#why-i-host-projects-differently).

## Run locally

Requires Node.js 22.12 or later (CI uses 24). From the repository:

```sh
npm ci --ignore-scripts
npm test
npm run dev
```

Open the URL Vite prints. For a production-shaped build and Chromium checks:

```sh
npm run build
npx --no-install playwright install chromium
npm run test:browser
```

The build produces `dist/`. Serve that directory as static files at the configured site's root with correct JavaScript and WebAssembly MIME types over HTTPS. The engine is same-origin and does not need cross-origin isolation headers. Configure any strict Content Security Policy for the engine's worker and WebAssembly requirements, then test the exact served headers with a real game. Local build and browser checks do not change the live site. See the [third-party and release notes](docs/THIRD_PARTY.md) before publishing.

[Implementation plan](docs/superpowers/plans/2026-12-03-chess-predict.md) · [Current checkpoint](docs/WORK_CHECKPOINT.md)
