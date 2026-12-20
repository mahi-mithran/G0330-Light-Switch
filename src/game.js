import { levels } from './levels.js';
import { newPlayer, updatePlayer } from './player.js';
import { newLights, isLit, nearSwitch, flip, updateLamps } from './lights.js';
import { newGuards, newCams, updateGuards, updateCams, notifyLampsOut, rate } from './guards.js';
import { createAudio } from './audio.js';
import { loadBest, recordLevel, recordRun, loadPrefs, savePrefs } from './storage.js';
export function computeRank({ detected, time, par, uses }) {
  if (!detected && time <= par * 0.75 && uses <= 4) return 'S';
  if (!detected || (time <= par && uses <= 6)) return 'A';
  if (time <= par * 1.35) return 'B';
  return 'C';
}
export class Game {
  /** view: {show(scene, game), hud(game)}; input: {read()}; rng for particles. */
  constructor(view, input, rng = Math.random) {
    const prefs = loadPrefs(), sysReduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    Object.assign(this, { view, input, rng, audio: createAudio(), records: loadBest(), lastRecord: { newHigh: false, newTime: false }, lastRank: 'B', runRank: 'B', runStats: { time: 0, uses: 0, stealth: 0, cleared: 0 }, scene: 'menu', raf: 0, last: 0, li: 0, score: 0, base: 0, clock: 0, reason: '', auto: 0, summary: '', ghost: false, reduced: prefs.reduced !== null ? prefs.reduced : sysReduced, contrast: prefs.contrast });
    this.fx = { p: [], txt: [], rings: [], flash: 0, shake: 0 }; this.L = null; this.show('menu');
  }
  show(s) { this.scene = s; this.view.show(s, this); }
  start() { this.startLevel(0); }
  startLevel(i) { if (i < 0 || i >= levels.length) return; this.score = 0; this.li = i; this.runStats = { time: 0, uses: 0, stealth: 0, cleared: 0 }; this.loadLevel(); }
  restart() { this.start(); }
  resetLevel() { if (!this.L) return; this.score = this.base; this.loadLevel(); }
  menu() { this.L = null; this.fx = { p: [], txt: [], rings: [], flash: 0, shake: 0 }; this.show('menu'); }
  toggleReduced() { this.reduced = !this.reduced; savePrefs({ reduced: this.reduced, contrast: this.contrast }); return this.reduced; }
  toggleContrast() { this.contrast = !this.contrast; savePrefs({ reduced: this.reduced, contrast: this.contrast }); return this.contrast; }
  toggleMute() { return this.audio.toggleMute(); }
  toggleAuto() { if (this.scene !== 'levelDone') return false; this.autoPaused = !this.autoPaused; this.view.hud(this); return this.autoPaused; }
  loadLevel() {
    const L = this.L = levels[this.li]; this.base = this.score;
    this.p = newPlayer(L); this.lights = newLights(L); this.guards = newGuards(L); this.cams = newCams(L);
    this.meter = 0; this.detected = false; this.uses = 0; this.time = 0; this.stepT = 0; this.actBuf = 0; this.autoPaused = false; this.hasKey = !L.key; this.by = ''; this.alertPos = null;
    this.fx = { p: [], txt: [], rings: [], flash: 0, shake: 0 }; this.refreshWalls(); this.show('playing'); this.view.hud(this);
  }
  refreshWalls() { const L = this.L; this.walls = L.door && !this.hasKey ? [...L.walls, L.door] : L.walls; }
  shake(amt = 4) { if (!this.reduced) this.fx.shake = Math.max(this.fx.shake || 0, amt); }
  over(reason) { this.reason = reason; this.audio.play('caught'); this.shake(8); this.burst(this.p.x, this.p.y, '#ff6a5a', 30); this.show('over'); }
  text(t, x, y, c = '#fff') { this.fx.txt.push({ t, x, y, c, l: 1.5 }); }
  ripple(x, y, maxR = 45, c = '#9cf', dur = 0.5) { if (this.reduced) return; this.fx.rings.push({ x, y, maxR, c, l: dur, maxL: dur }); }
  burst(x, y, c, n = 14, sp = 120) { if (this.reduced) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = this.rng() * 6.283, v = sp * (0.3 + this.rng()); this.fx.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.5 + this.rng() * 0.5, c }); } }
  pause() { if (this.scene === 'playing') this.show('paused'); else if (this.scene === 'paused') this.show('playing'); }
  confirm() {
    if (this.scene === 'menu') this.start();
    else if (this.scene === 'paused') this.pause();
    else if (this.scene === 'levelDone') this.next();
    else if (this.scene === 'over') this.resetLevel();
    else if (this.scene === 'win') this.restart();
  }
  step(dt, a) {
    dt = Math.min(dt, 0.05); this.clock += dt; const fx = this.fx;
    fx.p = fx.p.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; return (p.l -= dt) > 0; });
    fx.rings = fx.rings.filter((r) => (r.l -= dt) > 0);
    fx.txt = fx.txt.filter((t) => { t.y -= 20 * dt; return (t.l -= dt) > 0; }); fx.flash = Math.max(0, fx.flash - dt * 2); fx.shake = Math.max(0, (fx.shake || 0) - dt * 18);
    if (this.scene === 'levelDone') { if (!this.autoPaused) { this.auto = Math.max(0, this.auto - dt); if (this.auto <= 0) { this.next(); return; } } this.view.hud(this); return; }
    if (this.scene === 'win' && this.rng() < 0.4) this.burst(100 + this.rng() * 600, 80 + this.rng() * 300, ['#ffd34a', '#7fd0ff', '#9dffb0', '#ff9a7a'][(this.rng() * 4) | 0], 14, 160);
    if (this.scene !== 'playing') return;
    const L = this.L, p = this.p; this.time += dt;
    updatePlayer(p, a, dt, this.walls, L.w, L.h);
    if (p.moving && !p.sneak) { this.stepT -= dt; if (this.stepT <= 0) { const hasHear = this.guards.some((o) => o.hear); this.stepT = 0.34; if (hasHear) this.ripple(p.x, p.y, 125, 'rgba(255,190,110,.55)', 0.55); else this.ripple(p.x, p.y, 26, 'rgba(180,210,255,.35)', 0.38); } } else this.stepT = 0.08;
    if (a.act) this.actBuf = 0.16;
    if (this.actBuf > 0) {
      const sw = nearSwitch(this.lights.switches, p), off = sw && flip(this.lights, sw);
      if (off) { this.actBuf = 0; this.uses++; this.audio.play('switchOff'); fx.flash = this.reduced ? 0.1 : 0.35; this.text('LIGHTS OUT', sw.x, sw.y - 18, '#9cf'); notifyLampsOut(this.guards, off); }
      else { this.actBuf -= dt; if (this.actBuf <= 0) { this.actBuf = 0; this.audio.play('nope'); this.text(sw ? 'Already dark' : 'No switch nearby', p.x, p.y - 18, '#999'); } }
    }
    for (const l of updateLamps(this.lights, dt)) { this.audio.play('lampOn'); this.text('LIGHTS ON', l.x, l.y, '#ffd34a'); this.burst(l.x, l.y, '#ffe9a0', 8, 60); }
    updateCams(this.cams, this.time);
    for (const e of updateGuards(this.guards, { p, walls: this.walls }, dt)) if (e === 'heard') { this.audio.play('alert'); this.ripple(p.x, p.y, 130, '#f96', 0.65); this.text('?', p.x, p.y - 24, '#f96'); }
    const lit = isLit(this.lights.lamps, p.x, p.y); let r = 0, by = '', ap = null;
    for (const o of this.guards) { const q = rate(o, p, lit, this.walls); o.seen = !this.ghost && q > 0; if (q > r) { r = q; by = 'a guard'; ap = [o.x, o.y]; } }
    for (const o of this.cams) { const q = rate(o, p, lit, this.walls); o.seen = !this.ghost && q > 0; if (q > r) { r = q; by = 'a camera'; ap = [o.x, o.y]; } }
    if (this.ghost) r = 0;
    if (r > 0) { if (this.meter === 0 && !this.reduced) fx.flash = 0.15; this.meter = Math.min(1, this.meter + r * 1.2 * dt); this.detected = true; this.by = by; this.alertPos = ap; }
    else { this.meter = Math.max(0, this.meter - 0.5 * dt); if (this.meter <= 0) this.alertPos = null; }
    if (this.meter >= 1) return this.over(`Spotted by ${this.by} while standing in the light`);
    if (!this.hasKey && Math.hypot(L.key[0] - p.x, L.key[1] - p.y) < 18) { this.hasKey = true; this.score += 100; this.refreshWalls(); this.audio.play(L.door ? 'door' : 'key'); this.shake(L.door ? 4.5 : 2.5); this.burst(L.key[0], L.key[1], '#ffd34a', 20); this.text(L.door ? 'KEY! DOOR UNLOCKED' : 'KEY!', L.key[0], L.key[1] - 20, '#ffd34a'); this.view.announce?.(L.door ? 'Key collected, door unlocked.' : 'Key collected.'); }
    if (Math.hypot(L.exit[0] - p.x, L.exit[1] - p.y) < 22) { if (this.hasKey) return this.levelComplete(); if (this.clock % 1 < dt) this.text('Need the key', L.exit[0], L.exit[1] - 24, '#f99'); }
    this.view.hud(this);
  }
  levelComplete() {
    const tb = Math.max(0, Math.round((this.L.par - this.time) * 5)), st = this.detected ? 0 : 300, sw = Math.max(0, 8 - this.uses) * 40;
    this.score += 500 + tb + st + sw;
    this.lastRank = computeRank({ detected: this.detected, time: this.time, par: this.L.par, uses: this.uses });
    this.runStats.time += this.time; this.runStats.uses += this.uses; this.runStats.cleared += 1; if (!this.detected) this.runStats.stealth += 1;
    const tr = recordLevel(this.li, this.time), last = this.li === levels.length - 1;
    if (last) {
      const totalPar = levels.reduce((acc, l) => acc + l.par, 0);
      this.runRank = computeRank({ detected: this.runStats.stealth < this.runStats.cleared, time: this.runStats.time, par: totalPar, uses: Math.round(this.runStats.uses / Math.max(1, this.runStats.cleared)) });
    }
    const sr = last ? recordRun(this.score) : { isNew: false, data: tr.data };
    this.records = sr.data; this.lastRecord = { newHigh: sr.isNew, newTime: tr.isNew };
    this.summary = `Rank ${this.lastRank} · Clear +500 · Speed +${tb} · Stealth +${st} · Few switches +${sw}${tr.isNew ? ' · Best time!' : ''}`;
    this.burst(this.L.exit[0], this.L.exit[1], '#9dffb0', 30); this.auto = 4; this.autoPaused = false; this.audio.play(last ? 'win' : 'clear'); this.show(last ? 'win' : 'levelDone');
  }
  next() { if (this.scene !== 'levelDone') return; this.li++; this.loadLevel(); }
  /** Single rAF loop for the page lifetime. */
  run(draw) {
    if (this.raf) return;
    const tick = (t) => { const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t; this.step(dt, this.input.read()); draw(this); this.raf = requestAnimationFrame(tick); };
    this.raf = requestAnimationFrame(tick);
  }
}
