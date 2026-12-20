import { rayLen } from './guards.js';
import { ring, nearSwitch, switchReady, lampWarning, REACH } from './lights.js';
import { PR } from './player.js';
export function createRenderer(cv) {
  const g = cv.getContext('2d'), m = document.createElement('canvas'), mg = m.getContext('2d');
  const cone = (o, walls, rgb, alpha = 0.24) => {
    const gr = g.createRadialGradient(o.x, o.y, 8, o.x, o.y, o.range);
    gr.addColorStop(0, `rgba(${rgb},${alpha})`);
    gr.addColorStop(0.7, `rgba(${rgb},${alpha * 0.62})`);
    gr.addColorStop(1, `rgba(${rgb},${alpha * 0.08})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(o.x, o.y);
    for (let i = 0; i <= 24; i++) { const a = o.ang - o.fov / 2 + (o.fov * i) / 24, l = rayLen(walls, o.x, o.y, a, o.range); g.lineTo(o.x + Math.cos(a) * l, o.y + Math.sin(a) * l); }
    g.closePath(); g.fill();
    g.strokeStyle = `rgba(${rgb},${alpha * 0.9})`; g.lineWidth = 1; g.stroke();
  };
  return (s) => {
    if (!s.L) { g.clearRect(0, 0, cv.width, cv.height); return; }
    const L = s.L, T = L.theme, W = L.w, H = L.h, t = s.clock;
    if (cv.width !== W || cv.height !== H) { cv.width = m.width = W; cv.height = m.height = H; }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.save();
    if (!s.reduced && (s.fx.shake || 0) > 0.1) {
      const sh = s.fx.shake;
      g.translate(Math.sin(t * 73) * sh, Math.cos(t * 61) * sh);
    }
    g.fillStyle = T.floor; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.04)';
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (const o of s.guards) {
      if (!o.path || o.path.length < 2) continue;
      g.save(); g.setLineDash([5, 7]); g.strokeStyle = 'rgba(255,210,150,.18)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(o.path[0][0], o.path[0][1]);
      for (let i = 1; i < o.path.length; i++) g.lineTo(o.path[i][0], o.path[i][1]);
      if (o.path.length > 2) g.closePath();
      g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(255,210,150,.28)';
      for (const [wx, wy] of o.path) { g.beginPath(); g.arc(wx, wy, 2.5, 0, 7); g.fill(); }
      g.restore();
    }
    const ex = L.exit[0], ey = L.exit[1], pulseEx = s.reduced ? 0.55 : 0.45 + 0.25 * Math.sin(t * 3);
    g.save();
    g.fillStyle = s.hasKey ? '#5dff9a' : '#ff6a6a'; g.globalAlpha = pulseEx * 0.6; g.fillRect(ex - 20, ey - 20, 40, 40);
    g.globalAlpha = 0.9; g.strokeStyle = s.hasKey ? '#9dffb0' : '#ff8a80'; g.lineWidth = 2; g.strokeRect(ex - 20, ey - 20, 40, 40);
    if (s.hasKey) {
      g.fillStyle = '#082012'; g.font = 'bold 10px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('EXIT', ex, ey + 4);
      if (!s.reduced) { g.strokeStyle = '#9dffb0'; g.globalAlpha = 0.45 * (1 - (t % 1)); g.strokeRect(ex - 20 - (t % 1) * 10, ey - 20 - (t % 1) * 10, 40 + (t % 1) * 20, 40 + (t % 1) * 20); }
    } else {
      g.strokeStyle = '#ffd5d0'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey - 3, 5, Math.PI, 0); g.stroke();
      g.fillStyle = '#ffd5d0'; g.fillRect(ex - 6, ey - 2, 12, 9);
    }
    g.restore();
    if (!s.hasKey) {
      const kx = L.key[0], ky = L.key[1] + (s.reduced ? 0 : Math.sin(t * 3.5) * 3);
      g.save();
      const kg = g.createRadialGradient(kx, ky, 2, kx, ky, 20); kg.addColorStop(0, 'rgba(255,211,74,.45)'); kg.addColorStop(1, 'rgba(255,211,74,0)');
      g.fillStyle = kg; g.beginPath(); g.arc(kx, ky, 20, 0, 7); g.fill();
      g.fillStyle = '#ffd34a'; g.strokeStyle = '#6b4d00'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(kx, ky - 10); g.lineTo(kx + 8, ky); g.lineTo(kx, ky + 10); g.lineTo(kx - 8, ky); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff6c2'; g.beginPath(); g.arc(kx, ky, 2.5, 0, 7); g.fill();
      g.restore();
    }
    g.fillStyle = 'rgba(0,0,0,.36)'; for (const [x, y, w, h] of s.walls) g.fillRect(x + 4, y + 6, w, h);
    g.fillStyle = T.wall; for (const [x, y, w, h] of s.walls) {
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y, w, 3); g.fillRect(x, y, 3, h);
      g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x, y + h - 3, w, 3); g.fillRect(x + w - 3, y, 3, h);
      g.fillStyle = T.wall;
    }
    if (L.door && !s.hasKey) {
      const [dx, dy, dw, dh] = L.door;
      g.save(); g.beginPath(); g.rect(dx, dy, dw, dh); g.clip();
      g.fillStyle = '#c4553a'; g.fillRect(dx, dy, dw, dh);
      g.strokeStyle = 'rgba(255,214,90,.65)'; g.lineWidth = 5;
      for (let k = -dh; k < dw + dh; k += 14) { g.beginPath(); g.moveTo(dx + k, dy); g.lineTo(dx + k - dh, dy + dh); g.stroke(); }
      g.restore();
      g.strokeStyle = '#ffd65a'; g.lineWidth = 1.5; g.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);
      g.fillStyle = '#ffd65a'; g.fillRect(dx + dw / 2 - 4, dy + dh / 2 - 6, 8, 12);
    }
    mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, W, H); mg.fillStyle = s.contrast ? 'rgba(2,3,8,.68)' : 'rgba(2,3,8,.88)'; mg.fillRect(0, 0, W, H); mg.globalCompositeOperation = 'destination-out';
    for (const l of s.lights.lamps) { if (!l.on) continue; const fl = !s.reduced && Math.sin(t * 40 + l.x) > 0.95 ? 0.85 : 1;
      const q = mg.createRadialGradient(l.x, l.y, 10, l.x, l.y, l.r); q.addColorStop(0, `rgba(0,0,0,${fl})`); q.addColorStop(0.75, `rgba(0,0,0,${0.8 * fl})`); q.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = q; mg.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
    g.drawImage(m, 0, 0);
    for (const l of s.lights.lamps) {
      if (!l.on) continue;
      const fl = s.reduced ? 0 : (l.flare || 0);
      const b = g.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r * (0.7 + fl * 0.25));
      b.addColorStop(0, `rgba(255,232,160,${0.22 + fl * 0.35})`); b.addColorStop(0.45, `rgba(255,214,120,${0.08 + fl * 0.14})`); b.addColorStop(1, 'rgba(255,200,90,0)');
      g.fillStyle = b; g.beginPath(); g.arc(l.x, l.y, l.r * (0.7 + fl * 0.25), 0, 7); g.fill();
      if (fl > 0.02) {
        g.save(); g.strokeStyle = '#fff3b0'; g.lineWidth = 2; g.globalAlpha = fl * 0.7;
        g.beginPath(); g.arc(l.x, l.y, 10 + (1 - fl) * Math.min(90, l.r * 0.5), 0, 7); g.stroke(); g.restore();
      }
    }
    g.strokeStyle = s.contrast ? 'rgba(255,255,255,.85)' : 'rgba(200,220,255,.3)'; g.lineWidth = s.contrast ? 2 : 1; for (const [x, y, w, h] of s.walls) g.strokeRect(x, y, w, h); g.lineWidth = 1;
    for (const l of s.lights.lamps) {
      const warn = lampWarning(l);
      if (warn > 0) {
        const pulse = s.reduced ? 0.5 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * (10 + warn * 12)));
        g.save(); g.strokeStyle = warn > 0.6 ? '#ff7d5a' : '#ffd34a'; g.lineWidth = 2; g.globalAlpha = pulse;
        g.beginPath(); g.arc(l.x, l.y, 9 + warn * 10, 0, 7); g.stroke();
        g.setLineDash([6, 6]); g.globalAlpha = pulse * 0.25; g.beginPath(); g.arc(l.x, l.y, l.r, 0, 7); g.stroke();
        g.restore();
      }
      g.fillStyle = l.on ? '#fff3b0' : warn > 0 ? (s.reduced || Math.sin(t * 18) > 0 ? '#a87d2e' : '#333') : '#333';
      g.beginPath(); g.arc(l.x, l.y, 5, 0, 7); g.fill();
    }
    const near = nearSwitch(s.lights.switches, s.p);
    for (const w of s.lights.switches) {
      const f = ring(s.lights, w), ready = switchReady(s.lights, w), dist = Math.hypot(w.x - s.p.x, w.y - s.p.y);
      if (dist < REACH * 2.4) {
        g.save(); g.setLineDash([4, 5]); g.lineWidth = 1.5;
        g.strokeStyle = ready ? T.accent : '#ffd34a'; g.globalAlpha = dist < REACH ? 0.65 : 0.25;
        for (const id of w.ids) { const lm = s.lights.lamps[id]; g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(lm.x, lm.y); g.stroke(); }
        g.restore();
      }
      if (w === near && !s.reduced) {
        const pulse = 15 + Math.sin(t * 7) * 2.5;
        g.strokeStyle = ready ? T.accent : 'rgba(255,211,74,.55)'; g.lineWidth = 2; g.globalAlpha = 0.6;
        g.beginPath(); g.arc(w.x, w.y, pulse, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
      g.fillStyle = ready ? '#1b2230' : '#2a2210'; g.strokeStyle = ready ? T.accent : '#887236'; g.lineWidth = 2;
      g.beginPath(); g.arc(w.x, w.y, 11, 0, 7); g.fill(); g.stroke();
      g.fillStyle = ready ? T.accent : '#ffd34a'; g.fillRect(w.x - 2, w.y - 5, 4, 10);
      if (f > 0) {
        const maxWarn = Math.max(0, ...w.ids.map((id) => lampWarning(s.lights.lamps[id])));
        const blink = maxWarn > 0 && !s.reduced && Math.sin(t * 18) < 0;
        g.strokeStyle = maxWarn > 0.5 && !blink ? '#ff7d5a' : '#ffd34a';
        g.lineWidth = 4; g.beginPath(); g.arc(w.x, w.y, 16, -1.57, -1.57 + 6.283 * f); g.stroke();
      }
      if (w === near) {
        const label = ready ? '[E]' : 'OFF', py = w.y - 24;
        g.font = 'bold 11px system-ui,sans-serif'; g.textAlign = 'center';
        const tw = g.measureText(label).width + 8;
        g.fillStyle = 'rgba(5,10,20,.85)'; g.fillRect(w.x - tw / 2, py - 10, tw, 14);
        g.strokeStyle = ready ? T.accent : '#ffd34a'; g.lineWidth = 1; g.strokeRect(w.x - tw / 2, py - 10, tw, 14);
        g.fillStyle = ready ? '#e6f0ff' : '#ffd34a'; g.fillText(label, w.x, py + 1);
      }
    }
    const alert = s.meter > 0.01;
    const drawIcon = (x, y, ch, col) => {
      g.save(); g.font = 'bold 12px system-ui,sans-serif'; g.textAlign = 'center';
      g.fillStyle = 'rgba(10,12,20,.85)'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
      g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = col; g.fillText(ch, x, y + 4); g.restore();
    };
    for (const o of s.guards) {
      if (o.state === 'invest' && o.tgt) {
        const [tx, ty] = o.tgt, prg = s.reduced ? 7 : 6 + Math.sin(t * 7) * 2;
        g.save(); g.setLineDash([3, 5]); g.strokeStyle = 'rgba(255,154,58,.38)'; g.lineWidth = 1.25;
        g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(255,154,58,.75)'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(tx, ty, prg, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(tx - 4, ty); g.lineTo(tx + 4, ty); g.moveTo(tx, ty - 4); g.lineTo(tx, ty + 4); g.stroke();
        g.restore();
      }
      cone(o, s.walls, alert ? '255,90,70' : o.state === 'invest' ? '255,165,70' : '255,230,120', alert ? 0.3 : 0.22);
      g.save(); g.translate(o.x, o.y); g.rotate(o.ang);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(1, 2, 10.5, 0, 7); g.fill();
      g.fillStyle = o.state === 'invest' ? '#ff9a3a' : '#e04848'; g.strokeStyle = '#1b0d0d'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ffe59a'; g.beginPath(); g.moveTo(12, 0); g.lineTo(4, -5); g.lineTo(4, 5); g.closePath(); g.fill();
      g.restore();
      if (o.seen && alert) drawIcon(o.x, o.y - 21, '!', '#ff5a4a');
      else if (o.state === 'invest') drawIcon(o.x, o.y - 21, '?', '#ffb84a');
    }
    for (const o of s.cams) {
      cone(o, s.walls, o.seen && alert ? '255,90,70' : '120,200,255', o.seen && alert ? 0.28 : 0.2);
      g.save(); g.translate(o.x, o.y); g.rotate(o.ang);
      g.fillStyle = '#1a2738'; g.strokeStyle = '#7fd0ff'; g.lineWidth = 1.5; g.fillRect(-7, -7, 14, 14); g.strokeRect(-7, -7, 14, 14);
      g.fillStyle = '#7fd0ff'; g.fillRect(3, -3, 7, 6);
      g.fillStyle = alert ? '#ff5a4a' : '#66e0ff'; g.beginPath(); g.arc(8, 0, 2, 0, 7); g.fill();
      g.restore();
      if (o.seen && alert) drawIcon(o.x, o.y - 18, '!', '#ff5a4a');
    }
    const p = s.p, pr = p.sneak ? PR - 2 : PR;
    for (const r of s.fx.rings || []) {
      const k = 1 - r.l / r.maxL;
      g.save(); g.strokeStyle = r.c; g.lineWidth = 1.5; g.globalAlpha = Math.max(0, (1 - k) * 0.7);
      g.beginPath(); g.arc(r.x, r.y, 6 + (r.maxR - 6) * k, 0, 7); g.stroke(); g.restore();
    }
    g.save(); g.translate(p.x, p.y);
    if (p.sneak) {
      g.save(); g.setLineDash([3, 3]); g.strokeStyle = 'rgba(155,187,221,.7)'; g.lineWidth = 1.25;
      g.beginPath(); g.arc(0, 0, pr + 3.5, 0, 7); g.stroke(); g.restore();
    }
    if (s.hasKey && L.key) {
      g.strokeStyle = 'rgba(255,211,74,.75)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(0, 0, pr + 5, 0, 7); g.stroke();
    }
    g.globalAlpha = 0.6 + (s.lights.lamps.some((l) => l.on && Math.hypot(l.x - p.x, l.y - p.y) < l.r) ? 0.4 : 0);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(1, 2, pr + 1, 0, 7); g.fill();
    g.rotate(p.face || 0);
    g.fillStyle = p.sneak ? '#9bd' : '#e8f4ff'; g.strokeStyle = '#0d1522'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, pr, 0, 7); g.fill(); g.stroke();
    g.fillStyle = T.accent; g.beginPath(); g.moveTo(pr + 4, 0); g.lineTo(pr - 3, -4); g.lineTo(pr - 3, 4); g.closePath(); g.fill();
    g.restore(); g.globalAlpha = 1;
    if (s.meter > 0.01 && s.alertPos) {
      const ang = Math.atan2(s.alertPos[1] - p.y, s.alertPos[0] - p.x), k = Math.min(1, s.meter);
      const col = k > 0.6 ? '#ff4a3d' : '#ffaa44';
      g.save(); g.translate(p.x, p.y); g.strokeStyle = col; g.lineWidth = 2 + k * 2.5; g.globalAlpha = 0.55 + k * 0.4;
      g.beginPath(); g.arc(0, 0, pr + 9 + k * 3, ang - 0.55, ang + 0.55); g.stroke();
      g.fillStyle = col; g.rotate(ang); g.beginPath(); g.moveTo(pr + 15 + k * 3, 0); g.lineTo(pr + 9 + k * 3, -3.5); g.lineTo(pr + 9 + k * 3, 3.5); g.closePath(); g.fill();
      g.restore();
    }
    for (const q of s.fx.p) { g.globalAlpha = Math.min(1, q.l * 2); g.fillStyle = q.c; g.fillRect(q.x - 2, q.y - 2, 4, 4); } g.globalAlpha = 1;
    g.font = 'bold 14px system-ui,sans-serif'; g.textAlign = 'center'; for (const q of s.fx.txt) { g.globalAlpha = Math.min(1, q.l); g.fillStyle = q.c; g.fillText(q.t, q.x, q.y); } g.globalAlpha = 1;
    if (s.meter > 0.01 && !s.reduced) {
      const k = Math.min(1, s.meter), pulse = 0.8 + 0.2 * Math.sin(t * (6 + k * 14));
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.55);
      v.addColorStop(0, 'rgba(255,40,30,0)'); v.addColorStop(1, `rgba(255,40,30,${(0.18 + k * 0.38) * pulse})`);
      g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    if (s.fx.flash > 0 && !s.contrast) { g.fillStyle = `rgba(0,0,0,${s.fx.flash})`; g.fillRect(0, 0, W, H); }
    g.restore();
  };
}
