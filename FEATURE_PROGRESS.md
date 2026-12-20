# G0330 Light Switch — 25-Feature Improvement Progress

- Repository: https://github.com/mahi-mithran/G0330-Light-Switch
- Branch: `main`
- Baseline commit: `ec7076a` (`Add Light Switch game`)
- Baseline test runner: Headless Chromium ES-module harness executing `test/run.mjs` (Node.js is not installed on this machine)
- Baseline result: **ALL PASSED** (48 checks, 0 failures)

## Feature Checklist

| # | Feature | Status | Files | Tests |
|---|---|---|---|---|
| 01 | Directional facing indicators & entity silhouettes | Done | `src/renderer.js` | Pass |
| 02 | Switch proximity highlight, `[E]` prompt & lamp wire links | Done | `src/renderer.js`, `src/lights.js` | Pass |
| 03 | Lamp pre-relight flicker warning ring | Done | `src/renderer.js`, `src/lights.js` | Pass |
| 04 | Animated key halo & locked/unlocked exit landmarks | Done | `src/renderer.js` | Pass |
| 05 | Procedural Web Audio SFX & persisted mute toggle | Done | `src/audio.js`, `src/game.js`, `src/main.js`, `index.html` | Pass |
| 06 | Sneak outline & audible footstep noise ripples | Done | `src/renderer.js`, `src/game.js` | Pass |
| 07 | Detection urgency vignette & directional alert arc | Done | `src/renderer.js`, `src/game.js`, `styles/main.css`, `src/main.js` | Pass |
| 08 | Persistent high scores & best level times (`localStorage`) | Done | `src/storage.js`, `src/game.js`, `src/main.js`, `index.html` | Pass |
| 09 | Level select menu for all 6 levels | Done | `index.html`, `src/main.js`, `src/game.js`, `styles/main.css` | Pass |
| 10 | Pause overlay with level stats & controls legend | Done | `index.html`, `src/main.js`, `styles/main.css` | Pass |
| 11 | Live HUD badges (exposure, level name, switches, sneak, key) | Done | `index.html`, `src/main.js`, `styles/main.css` | Pass |
| 12 | Live auto-advance countdown & cancelable transition | Done | `src/game.js`, `src/main.js`, `index.html` | Pass |
| 13 | Subtle guard patrol route tracks & waypoint pips | Done | `src/renderer.js` | Pass |
| 14 | Guard state icons (`?`/`!`) & investigation target marker | Done | `src/renderer.js`, `src/guards.js`, `src/game.js` | Pass |
| 15 | 2.5D wall bevels, shadows & locked door hazard trim | Done | `src/renderer.js` | Pass |
| 16 | Gradient vision cones & warm incandescent lamp bloom | Done | `src/renderer.js` | Pass |
| 17 | Subtle damped camera shake on catch & unlock | Done | `src/game.js`, `src/renderer.js` | Pass |
| 18 | Keyboard shortcuts (`Enter`, `P`, `M`) & ARIA live region | Done | `src/input.js`, `src/main.js`, `src/game.js`, `index.html`, `styles/main.css` | Pass |
| 19 | Input buffering & closest-switch prioritization | Done | `src/game.js`, `src/lights.js` | Pass |
| 20 | Lamp relight flare state & smooth corner slide polish | Done | `src/lights.js`, `src/player.js`, `src/renderer.js` | Pass |
| 21 | Stealth rank (`S`/`A`/`B`/`C`) & cumulative run summary | Done | `src/game.js`, `src/main.js`, `index.html`, `styles/main.css` | Pass |
| 22 | Touch control feedback & responsive narrow-screen layout | Done | `styles/main.css`, `src/input.js` | Pass |
| 23 | Persisted Reduced Effects & High Contrast accessibility mode | Done | `src/storage.js`, `src/game.js`, `src/main.js`, `src/renderer.js`, `styles/main.css`, `index.html` | Pass |
| 24 | Expanded automated invariant & feature test suite | Done | `test/run.mjs` | Pass |
| 25 | README documentation & inline SVG favicon polish | Done | `README.md`, `index.html` | Pass |

## Completed Notes
- Baseline verified on `ec7076a` before Feature 1.
- All 25 features completed, verified against 74 unit/invariant checks + 15 smoke/render checks, and pushed to `origin/main` as separate commits.
