# [G0330] Light Switch

Top-down stealth game. Flip switches to black out lamps and hide in the dark; lamps flicker back after a few seconds (the ring on each switch shows remaining dark time, and lamps pulse before snapping back on). Guards and cameras sweep vision cones: standing in light inside a cone fills the detection meter. Collect the key, unlock any barred doors, and reach the exit.

## Run

ES modules do not load from `file://`. In this folder run:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

Tests:

```sh
node test/run.mjs
```

All 74 unit and invariant checks (covering level reachability, locked doors, darkness stealth, guard hearing/investigation, buffered switch flipping, lamp flare/warning, footstep ripples, alert state, camera shake, stealth ranks, auto-advance control, accessibility toggles, and `localStorage` persistence) run through `test/run.mjs`. Without Node.js installed, run it via a local HTTP server and headless Chromium ES-module harness.

## Controls

- **Move:** `WASD` or Arrow keys (or touch stick)
- **Sneak:** `Shift` (or touch `SNEAK`) — quieter, shorter detection range, dashed outline
- **Flip switch:** `E` or `Space` (or touch `FLIP`) — buffered for snappy timing; picks the closest switch in range
- **Reset level:** `R`
- **Pause / Resume:** `Esc` or `P`
- **Mute / Unmute SFX:** `M`
- **Continue / Confirm:** `Enter`

## Features & Accessibility

- Procedural Web Audio SFX with persisted mute toggle (`M`).
- Level select menu for all 6 levels with par times and persisted best times.
- Live HUD badges for exposure (`LIT` / `DARK`), level name, switch uses, `SNEAK`, and `KEY`.
- Pause overlay with live level stats, quick reset, and controls legend.
- Cancelable auto-advance countdown between levels (`Stay here` / `Resume timer`).
- Stealth rank (`S` / `A` / `B` / `C`) and cumulative end-of-run summary.
- Persisted high score, best level times, **Reduced effects**, and **High contrast** settings in `localStorage`.
- Screen-reader ARIA live announcements for scene changes, key pickup, and setting toggles.
- Touch active feedback and responsive narrow-screen layout.

## Levels

1. **Night Office** — learn switches, darkness, and patrolling guard cones
2. **Museum Wing** — faster lamp relight timers
3. **Mansion Halls** — guards investigate nearby lamps going dark
4. **Warehouse 9** — security cameras and a locked door requiring the key
5. **Vault Corridors** — noise-sensitive guards that hear un-sneaked footsteps
6. **Rooftop Mansion** — larger multi-wing finale combining every mechanic

## Files

- `index.html` — page structure, inline SVG favicon, HUD, panels, ARIA live region
- `styles/main.css` — level-themed palette, responsive layout, high-contrast & reduced-motion styles
- `src/main.js` — DOM view bindings, level select, HUD updates, accessibility toggles
- `src/game.js` — game state, loop, scoring, stealth rank, input buffer, effects
- `src/levels.js` — data definitions for all 6 levels
- `src/renderer.js` — canvas lighting mask, bloom, 2.5D wall bevels, vision cones, HUD cues
- `src/player.js` — movement, sneak speed, corner-slide wall collision
- `src/lights.js` — switch reach/priority, lamp timers, warning ramp, relight flare
- `src/guards.js` — patrol AI, hearing, lamp investigation, cameras, raycasts
- `src/input.js` — keyboard shortcuts and touch controls
- `src/audio.js` — procedural Web Audio API sound effects
- `src/storage.js` — safe `localStorage` persistence for records and preferences
- `test/run.mjs` — automated flow, invariant, and feature tests
