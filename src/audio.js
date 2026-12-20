// Procedural Web Audio API sound effects with safe headless/muted fallback.
const MUTE_KEY = 'ls_muted';
function readMuted() {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}
function saveMuted(v) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch {}
}
export function createAudio() {
  const Ctx = typeof AudioContext !== 'undefined' ? AudioContext : typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null;
  let ctx = null, muted = readMuted();
  const ensure = () => {
    if (muted || !Ctx) return null;
    try { if (!ctx) ctx = new Ctx(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; }
  };
  const tone = (freq, dur, type = 'sine', gain = 0.08, slide = 0, delay = 0) => {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  };
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; saveMuted(muted); return muted; },
    play(name) {
      if (muted || !Ctx) return;
      if (name === 'switchOff') { tone(420, 0.05, 'square', 0.06, 120); tone(180, 0.09, 'triangle', 0.05, 70, 0.03); }
      else if (name === 'lampOn') { tone(240, 0.14, 'triangle', 0.04, 420); }
      else if (name === 'nope') { tone(160, 0.07, 'sawtooth', 0.03, 120); }
      else if (name === 'key') { tone(587, 0.12, 'triangle', 0.08, 0, 0); tone(880, 0.18, 'sine', 0.08, 0, 0.08); }
      else if (name === 'door') { tone(150, 0.12, 'square', 0.06, 95); tone(220, 0.16, 'triangle', 0.06, 180, 0.07); }
      else if (name === 'alert') { tone(520, 0.1, 'triangle', 0.06, 700); }
      else if (name === 'caught') { tone(240, 0.28, 'sawtooth', 0.09, 75); tone(180, 0.35, 'square', 0.05, 60, 0.06); }
      else if (name === 'clear') { [523, 659, 784].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, 0, i * 0.09)); }
      else if (name === 'win') { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, 0, i * 0.1)); }
    },
  };
}
