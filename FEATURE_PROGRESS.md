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
| 02 | Switch proximity highlight, `[E]` prompt & lamp wire links | Pending | `src/renderer.js`, `src/lights.js` | Pending |
| 03 | Lamp pre-relight flicker warning ring | Pending | `src/renderer.js`, `src/lights.js` | Pending |
| 04 | Animated key halo & locked/unlocked exit landmarks | Pending | `src/renderer.js` | Pending |
| 05 | Procedural Web Audio SFX & persisted mute toggle | Pending | `src/audio.js`, `src/game.js`, `src/main.js`, `index.html` | Pending |
| 06 | Sneak outline & audible footstep noise ripples | Pending | `src/renderer.js`, `src/game.js`, `src/guards.js` | Pending |
| 07 | Detection urgency vignette & directional alert arc | Pending | `src/renderer.js`, `styles/main.css`, `src/main.js` | Pending |
| 08 | Persistent high scores & best level times (`localStorage`) | Pending | `src/storage.js`, `src/game.js`, `src/main.js`, `index.html` | Pending |
| 09 | Level select menu for all 6 levels | Pending | `index.html`, `src/main.js`, `src/game.js`, `styles/main.css` | Pending |
| 10 | Pause overlay with level stats & controls legend | Pending | `index.html`, `src/main.js`, `styles/main.css` | Pending |
| 11 | Live HUD badges (exposure, level name, switches, sneak, key) | Pending | `index.html`, `src/main.js`, `styles/main.css` | Pending |
| 12 | Live auto-advance countdown & cancelable transition | Pending | `src/game.js`, `src/main.js`, `index.html` | Pending |
| 13 | Subtle guard patrol route tracks & waypoint pips | Pending | `src/renderer.js` | Pending |
| 14 | Guard state icons (`?`/`!`) & investigation target marker | Pending | `src/renderer.js`, `src/guards.js` | Pending |
| 15 | 2.5D wall bevels, shadows & locked door hazard trim | Pending | `src/renderer.js` | Pending |
| 16 | Gradient vision cones & warm incandescent lamp bloom | Pending | `src/renderer.js` | Pending |
| 17 | Subtle damped camera shake on catch & unlock | Pending | `src/game.js`, `src/renderer.js` | Pending |
| 18 | Keyboard shortcuts (`Enter`, `P`, `M`) & ARIA live region | Pending | `src/input.js`, `src/main.js`, `src/game.js`, `index.html` | Pending |
| 19 | Input buffering & closest-switch prioritization | Pending | `src/game.js`, `src/lights.js` | Pending |
| 20 | Lamp relight flare state & smooth corner slide polish | Pending | `src/lights.js`, `src/player.js`, `src/renderer.js` | Pending |
| 21 | Stealth rank (`S`/`A`/`B`/`C`) & cumulative run summary | Pending | `src/game.js`, `src/main.js` | Pending |
| 22 | Touch control feedback & responsive narrow-screen layout | Pending | `styles/main.css`, `src/input.js` | Pending |
| 23 | Persisted Reduced Effects & High Contrast accessibility mode | Pending | `src/game.js`, `src/main.js`, `src/renderer.js`, `styles/main.css`, `index.html` | Pending |
| 24 | Expanded automated invariant & feature test suite | Pending | `test/run.mjs` | Pending |
| 25 | README documentation & inline SVG favicon polish | Pending | `README.md`, `index.html` | Pending |

## Completed Notes
- Baseline verified on `ec7076a` before Feature 1.
