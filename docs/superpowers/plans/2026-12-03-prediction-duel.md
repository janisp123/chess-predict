# Chess Predict Duel Implementation Plan

> **For agentic workers:** Execute inline with superpowers:executing-plans.

**Goal:** Add the larger board preference and genuine two-sided prediction wins.

**Architecture:** Add one forecast action to the replay log, resolve it only after the actual player move, and preserve the original save format for prior games.

**Tech Stack:** Existing chess.js, Stockfish.js Web Worker, static UI and Playwright.

**Spec:** [Duel design](../specs/2026-12-03-prediction-duel-design.md).

1. Add red rules tests for opening side, exact forecasts, replay before/after a guess, over-state outcome and prior save compatibility. Implement snapshot v2 and the forecast phase while continuing to replay v1 sessions.
2. Add red UI tests for larger board, score visibility, and predictable engine fixtures. Implement persistent size preference, both live scores and named board feedback. Run real-engine checks for both difficulties alongside controlled tests.
3. Run protocol, rule/platform/browser checks and production build. Publish to the existing draft only; production stays unchanged.
