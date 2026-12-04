# [G0330] Light Switch
Top-down stealth. Flip switches to black out lamps and hide in the dark; lamps flicker back after a few seconds (the ring on each switch shows the time left). Guards and cameras have vision cones: standing in light inside a cone fills the detection meter. Collect the key, then reach the exit.

## Run
ES modules do not load from `file://`. In this folder run `python -m http.server 8000`, then open http://localhost:8000. Tests: `node test/run.mjs`.

## Controls
WASD/Arrows move · Shift sneak (shorter detection range, silent) · E/Space flip switch · R reset level · Esc pause · touch: stick + SNEAK + FLIP. "Reduced effects" tones down flashes, flicker and particles.

## Levels
1 Night Office · 2 Museum Wing (faster relight) · 3 Mansion Halls (investigating guards) · 4 Warehouse 9 (cameras, locked door) · 5 Vault Corridors (noise-sensitive guards) · 6 Rooftop Mansion (everything).

## Files
`src/main.js` entry · `game.js` state/scenes/loop/score · `levels.js` data · `input.js` · `renderer.js` · `player.js` · `lights.js` · `guards.js` · `test/run.mjs`.
