export const PR = 9;
export const newPlayer = (L) => ({ x: L.start[0], y: L.start[1], sneak: false, moving: false, face: 0 });
/** a = {dx,dy,sneak}. Moves with wall collision, clamped to map. Returns true if moving. */
export function updatePlayer(p, a, dt, walls, W, H) {
  p.sneak = !!a.sneak; const l = Math.hypot(a.dx, a.dy);
  p.moving = l > 0.05;
  if (!p.moving) return false;
  const sp = (p.sneak ? 65 : 135) * Math.min(1, l), nx = a.dx / l, ny = a.dy / l; p.face = Math.atan2(ny, nx);
  for (const ax of [0, 1]) {
    if (ax === 0) p.x += nx * sp * dt; else p.y += ny * sp * dt;
    p.x = Math.max(PR, Math.min(W - PR, p.x)); p.y = Math.max(PR, Math.min(H - PR, p.y));
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, w, h] of walls) {
        const cx = Math.max(x, Math.min(p.x, x + w)), cy = Math.max(y, Math.min(p.y, y + h));
        let ox = p.x - cx, oy = p.y - cy, d = Math.hypot(ox, oy);
        if (d < PR) {
          if (d === 0) { ox = ax === 0 ? -nx : 0; oy = ax === 1 ? -ny : 0; d = 1; }
          p.x = cx + (ox / d) * PR; p.y = cy + (oy / d) * PR;
        }
      }
      p.x = Math.max(PR, Math.min(W - PR, p.x)); p.y = Math.max(PR, Math.min(H - PR, p.y));
    }
  }
  return true;
}
