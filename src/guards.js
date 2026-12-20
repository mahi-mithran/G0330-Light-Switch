export const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const inWall = (x, y, ws) => ws.some(([a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h);
export const blocked = (ws, ax, ay, bx, by) => { const d = Math.hypot(bx - ax, by - ay); for (let t = 8; t < d; t += 8) if (inWall(ax + (bx - ax) * t / d, ay + (by - ay) * t / d, ws)) return true; return false; };
export const rayLen = (ws, x, y, a, max) => { for (let t = 8; t < max; t += 8) if (inWall(x + Math.cos(a) * t, y + Math.sin(a) * t, ws)) return t; return max; };
export const newGuards = (L) => L.guards.map((g) => ({ ...g, x: g.path[0][0], y: g.path[0][1], i: 1 % g.path.length, ang: 0, state: 'patrol', tgt: null, wait: 0, seen: false }));
export const newCams = (L) => L.cams.map((c) => ({ ...c, ang: c.base, seen: false }));
export function sees(o, p, walls, sneak) {
  const d = Math.hypot(p.x - o.x, p.y - o.y);
  if (d > o.range * (sneak ? 0.65 : 1)) return false;
  return Math.abs(norm(Math.atan2(p.y - o.y, p.x - o.x) - o.ang)) < o.fov / 2 && !blocked(walls, o.x, o.y, p.x, p.y);
}
/** Detection rate for one observer: 1 if seen in light, 0.5 point-blank in dark, else 0. */
export const rate = (o, p, lit, walls) => { if (!sees(o, p, walls, p.sneak)) return 0; return lit ? 1 : Math.hypot(p.x - o.x, p.y - o.y) < 45 ? 0.5 : 0; };
/** Guards with `invest` walk to lamps that just went out nearby. */
export function notifyLampsOut(gs, lamps) {
  for (const g of gs) if (g.invest) for (const l of lamps) if (Math.hypot(g.x - l.x, g.y - l.y) < 380) { g.state = 'invest'; g.tgt = [l.x, l.y]; g.wait = 2.5; }
}
const go = (g, tx, ty, dt, sp) => {
  const d = Math.hypot(tx - g.x, ty - g.y), des = Math.atan2(ty - g.y, tx - g.x);
  const df = norm(des - g.ang); g.ang = norm(g.ang + Math.max(-3 * dt, Math.min(3 * dt, df)));
  if (d < sp * dt) { g.x = tx; g.y = ty; return true; }
  if (Math.abs(df) < 1.2) { g.x += Math.cos(des) * sp * dt; g.y += Math.sin(des) * sp * dt; } return false;
};
/** Moves guards. c = {p, walls}. Returns events ['heard']. */
export function updateGuards(gs, c, dt) {
  const ev = [];
  for (const g of gs) {
    if (g.hear && !c.p.sneak && c.p.moving && g.state === 'patrol' && Math.hypot(g.x - c.p.x, g.y - c.p.y) < 130) { g.state = 'invest'; g.tgt = [c.p.x, c.p.y]; g.wait = 2; ev.push('heard'); }
    if (g.state === 'invest') {
      if (go(g, g.tgt[0], g.tgt[1], dt, g.speed * 1.3)) { g.wait -= dt; g.ang = norm(g.ang + dt * 1.5); if (g.wait <= 0) { g.state = 'patrol'; g.tgt = null; } }
    } else if (go(g, g.path[g.i][0], g.path[g.i][1], dt, g.speed)) g.i = (g.i + 1) % g.path.length;
  }
  return ev;
}
export function updateCams(cs, t) { for (const c of cs) c.ang = c.base + c.sweep * Math.sin(t * c.speed); }
