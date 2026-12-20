export const REACH = 42;
export const newLights = (L) => ({
  lamps: L.lamps.map(([x, y, r]) => ({ x, y, r, on: true, t: 0, flare: 0 })),
  switches: L.switches.map(([x, y, ids, dur]) => ({ x, y, ids, dur })),
});
export const isLit = (lamps, x, y) => lamps.some((l) => l.on && Math.hypot(l.x - x, l.y - y) < l.r);
export const nearSwitch = (sws, p) => {
  let best = null, bd = REACH;
  for (const s of sws) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; best = s; } }
  return best;
};
/** Switch off a switch's lamps (only if all are on). Returns the lamps turned off, or null. */
export function flip(lights, sw) {
  const ls = sw.ids.map((i) => lights.lamps[i]);
  if (ls.some((l) => !l.on)) return null;
  ls.forEach((l) => { l.on = false; l.t = sw.dur; l.flare = 0; }); return ls;
}
/** Counts timers down; returns lamps that just came back on. */
export function updateLamps(lights, dt) {
  const back = [];
  for (const l of lights.lamps) {
    if (l.on) { if (l.flare > 0) l.flare = Math.max(0, l.flare - dt * 1.8); }
    else { l.t -= dt; if (l.t <= 0) { l.on = true; l.t = 0; l.flare = 1; back.push(l); } }
  }
  return back;
}
export const lampWarning = (l, win = 1.2) => (!l.on && l.t > 0 && l.t < win ? Math.min(1, 1 - l.t / win) : 0);
export const switchReady = (lights, sw) => sw.ids.every((i) => lights.lamps[i].on);
export const ring = (lights, sw) => Math.max(...sw.ids.map((i) => { const l = lights.lamps[i]; return l.on ? 0 : l.t / sw.dur; }));
