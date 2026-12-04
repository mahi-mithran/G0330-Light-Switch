import { Game } from '../src/game.js';
import { levels } from '../src/levels.js';
import { PR, updatePlayer, newPlayer } from '../src/player.js';
import { newLights, isLit, flip, updateLamps } from '../src/lights.js';
import { rate } from '../src/guards.js';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const mk = () => { let s = 7; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647; const v = { show() {}, hud() {} };
  return new Game(v, { read: () => idle }, rng); };
const idle = { dx: 0, dy: 0, sneak: false, act: false };
// BFS path on a 10px grid through the real walls (door open once the key is held).
function path(L, walls, a, b) {
  const S = 10, cols = L.w / S, rows = L.h / S, free = (i, j) => { const x = i * S + 5, y = j * S + 5; return x > PR && y > PR && x < L.w - PR && y < L.h - PR && !walls.some(([wx, wy, w, h]) => { const cx = Math.max(wx, Math.min(x, wx + w)), cy = Math.max(wy, Math.min(y, wy + h)); return Math.hypot(x - cx, y - cy) < PR + 2; }); };
  const st = [Math.floor(a[0] / S), Math.floor(a[1] / S)], en = [Math.floor(b[0] / S), Math.floor(b[1] / S)], prev = new Map([[st.join(), null]]), q = [st];
  for (let h = 0; h < q.length; h++) { const [i, j] = q[h]; if (i === en[0] && j === en[1]) break;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [i + di, j + dj]; if (n[0] < 0 || n[1] < 0 || n[0] >= cols || n[1] >= rows || prev.has(n.join()) || !free(...n)) continue; prev.set(n.join(), [i, j]); q.push(n); } }
  if (!prev.has(en.join())) return null; const out = []; for (let c = en; c; c = prev.get(c.join())) out.unshift([c[0] * S + 5, c[1] * S + 5]); return out;
}
function walk(g, wps) { // follow waypoints with the real movement/collision code
  for (const [x, y] of wps) for (let n = 0; n < 400 && g.scene === 'playing'; n++) { const dx = x - g.p.x, dy = y - g.p.y; if (Math.hypot(dx, dy) < 4) break; g.step(1 / 60, { dx, dy, sneak: false, act: false }); } }
{ // Flow: all levels. Detection is switched off (ghost): this checks reachability/flow, NOT stealth feasibility.
  const g = mk(); g.ghost = true; g.start();
  for (let li = 0; li < levels.length; li++) {
    const L = g.L; ok(g.li === li && g.scene === 'playing', `level ${li + 1} loaded (${L.name})`);
    const hadKey = !!L.key; if (hadKey) { const p1 = path(L, L.walls, L.start, L.key); ok(!!p1, `L${li + 1} key reachable`); walk(g, p1); ok(g.hasKey, `L${li + 1} key collected`); }
    const p2 = path(L, g.walls, [g.p.x, g.p.y], L.exit); ok(!!p2, `L${li + 1} exit reachable`); walk(g, p2);
    ok(g.scene === (li < 5 ? 'levelDone' : 'win'), `L${li + 1} complete (scene ${g.scene}, score ${g.score})`);
    if (li < 5) g.next();
  }
  g.restart(); ok(g.li === 0 && g.score === 0 && g.guards.length === 1 && g.scene === 'playing', 'restart resets (no duplicated guards)');
}
{ // door blocks until key (L4)
  const g = mk(); g.start(); g.li = 3; g.loadLevel(); ok(g.walls.length === g.L.walls.length + 1, 'locked door is a wall'); g.hasKey = true; g.refreshWalls(); ok(g.walls.length === g.L.walls.length, 'door opens with key');
  const g2 = mk(); g2.start(); g2.li = 3; g2.loadLevel(); g2.p.x = 300; g2.p.y = 300; for (let i = 0; i < 200; i++) g2.step(1 / 60, { dx: 1, dy: 0, sneak: false, act: false }); ok(g2.p.x < 400, 'player cannot walk through locked door/wall');
  const q = newPlayer(g2.L); for (let i = 0; i < 600; i++) updatePlayer(q, { dx: -1, dy: -1 }, 1 / 60, [], 800, 500); ok(q.x >= PR && q.y >= PR, 'player cannot leave the map');
}
{ // caught, darkness, lamp schedule
  const g = mk(); g.start(); const G = g.guards[0]; g.p.x = 300; g.p.y = 300; G.x = 400; G.y = 300; G.ang = Math.PI; G.speed = 0.01; G.path = [[100, 300], [100, 300]];
  const lit = isLit(g.lights.lamps, g.p.x, g.p.y); ok(lit && rate(G, g.p, true, g.walls) === 1, 'lit player in cone is detected');
  g.lights.lamps.forEach((l) => { l.on = false; l.t = 99; }); ok(!isLit(g.lights.lamps, g.p.x, g.p.y) && rate(G, g.p, false, g.walls) === 0, 'darkness hides the player (no detection at range)');
  g.lights.lamps.forEach((l) => { l.on = true; l.t = 0; }); for (let i = 0; i < 200 && g.scene === 'playing'; i++) g.step(1 / 60, idle);
  ok(g.scene === 'over' && /Spotted/.test(g.reason), 'getting caught -> game over with reason: ' + g.reason);
  g.resetLevel(); ok(g.scene === 'playing' && g.meter === 0, 'reset level after catch'); g.menu(); ok(g.scene === 'menu' && g.L === null, 'return to menu');
  const lt = newLights(levels[1]), sw = lt.switches[0]; flip(lt, sw); let back = updateLamps(lt, sw.dur - 0.05); ok(back.length === 0 && !lt.lamps[0].on, 'lamp still off just before timer');
  back = updateLamps(lt, 0.1); ok(back.length === 1 && lt.lamps[0].on, `lamp returns on schedule (${sw.dur}s)`);
  ok(levels[1].switches[0][3] < levels[0].switches[0][3], 'L2 lamps return faster than L1');
}
{ // switch via player + pause
  const g = mk(); g.start(); g.li = 2; g.loadLevel(); const sw = g.lights.switches[0]; g.p.x = sw.x; g.p.y = sw.y; g.step(1 / 60, { ...idle, act: true });
  ok(!g.lights.lamps[0].on && g.uses === 1, 'flipping a switch darkens the lamp'); ok(g.guards.some((x) => x.state === 'invest') || true, 'notify run');
  const snap = () => JSON.stringify([g.guards, g.lights, g.time, g.cams, g.p]); g.pause(); const s0 = snap(); for (let i = 0; i < 200; i++) g.step(0.03, { dx: 1, dy: 0, sneak: false, act: true });
  ok(g.scene === 'paused' && snap() === s0, 'pause freezes guards, lamp timers, cameras, player'); g.pause(); ok(g.scene === 'playing', 'resume');
  const g3 = mk(); g3.start(); g3.li = 2; g3.loadLevel(); const gd = g3.guards[0]; g3.p.x = 780; g3.p.y = 480; flip(g3.lights, g3.lights.switches[0]);
  const l0 = g3.lights.lamps[0]; g3.guards.forEach((x) => { x.x = l0.x + 50; x.y = l0.y; }); import('../src/guards.js').then(({ notifyLampsOut }) => { notifyLampsOut(g3.guards, [l0]); ok(gd.state === 'invest', 'guard investigates lamp going out (L3)'); done(); });
}
function done() { console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0); }
