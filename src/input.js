/** Reports actions only: read() -> {dx,dy,sneak,act}. on = {pause, reset}. */
export function createInput(root, on) {
  const k = new Set(), s = { sx: 0, sy: 0, act: false, sneak: false };
  addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code.startsWith('Arrow')) && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
    if (e.repeat) return; k.add(e.code);
    if (e.code === 'Escape' || e.code === 'KeyP') on.pause?.();
    if (e.code === 'KeyR') on.reset?.();
    if (e.code === 'KeyM') on.mute?.();
    if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); on.confirm?.(); }
    if (e.code === 'KeyE' || e.code === 'Space') s.act = true;
  });
  addEventListener('keyup', (e) => k.delete(e.code)); addEventListener('blur', () => { k.clear(); s.sx = s.sy = 0; s.sneak = false; });
  const stick = root.querySelector('#stick'), knob = root.querySelector('#knob');
  const mv = (e) => { const r = stick.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } s.sx = x; s.sy = y; knob.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; };
  const end = () => { s.sx = s.sy = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerdown', (e) => { stick.setPointerCapture(e.pointerId); mv(e); });
  stick.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') mv(e); });
  ['pointerup', 'pointercancel'].forEach((t) => stick.addEventListener(t, end));
  root.querySelector('#actBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); s.act = true; });
  const sb = root.querySelector('#sneakBtn');
  sb.addEventListener('pointerdown', (e) => { e.preventDefault(); s.sneak = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => sb.addEventListener(t, () => { s.sneak = false; }));
  return {
    read() {
      const h = (...c) => c.some((x) => k.has(x));
      let dx = (h('KeyD', 'ArrowRight') ? 1 : 0) - (h('KeyA', 'ArrowLeft') ? 1 : 0), dy = (h('KeyS', 'ArrowDown') ? 1 : 0) - (h('KeyW', 'ArrowUp') ? 1 : 0);
      if (!dx && !dy) { dx = s.sx; dy = s.sy; }
      const o = { dx, dy, sneak: h('ShiftLeft', 'ShiftRight') || s.sneak, act: s.act }; s.act = false; return o;
    },
  };
}
