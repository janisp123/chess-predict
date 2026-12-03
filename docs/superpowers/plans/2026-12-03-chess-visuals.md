# Chess visual effects Implementation Plan
> **For agentic workers:** use superpowers:executing-plans.

**Goal:** Add streak-driven Matrix rain and a no-reset board style toggle.
**Architecture:** Derive rain levels from resolved guess events during live play and replay. Display a bounded canvas and static, original SVG shapes.
**Tech stack:** Existing JavaScript, CSS, SVG and Playwright.
**Spec:** [Visual effects design](../specs/2026-12-03-chess-visuals-design.md).

1. Add failing pure transition and replay tests. Implement one rain reducer and call it only when the player's guess resolves. Verify no rule, score or snapshot change.
2. Add failing UI tests for style switching, six unique pieces, live rain, hidden reduced motion, and desktop/mobile sizing. Add original vector art, responsive contrast-preserving style, a localized control, and optional decorative canvas.
3. Run protocol, all Node and Chromium tests, and build. Update existing draft PR without merging or deploying.
