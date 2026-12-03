# Chess Predict

Play a regular game against an AI, or predict its exact next move for points. Chess outcome and prediction score are independent.

- Pick White, Black, or a coin flip. White always moves first.
- Two AI difficulties: Normal (1400 strength setting) and Hard (2300 strength setting). These are Stockfish configuration values, not verified ratings against humans at this game's search time.
- In Predict, every correct guess earns 10 points, plus 2 per existing consecutive correct guess, up to 10 bonus points per guess. An AI opening before your first move does not count.
- One active game is saved in this browser. New Game replaces it when you start the replacement; clearing site storage removes it. No accounts, trackers, database or saved games on a server.
- EN/LV/RU and four colour choices. A link from another site may set launch preferences using `#lang=lv&color=blue`; this applies for that visit without overwriting existing preference storage. Direct visits work without the homepage.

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

The build produces `dist/`. Serve that directory as static files at the configured site's root with correct JavaScript and WebAssembly MIME types over HTTPS. The engine is same-origin and does not need cross-origin isolation headers. Configure any strict Content Security Policy for the engine's worker and WebAssembly requirements, then test the exact served headers with a real game. No live DNS or route is part of this candidate. See the [third-party and release notes](docs/THIRD_PARTY.md) before publishing.

[Implementation plan](docs/superpowers/plans/2026-12-03-chess-predict.md) · [Current checkpoint](docs/WORK_CHECKPOINT.md)
