import { Game } from './game.js';
import { levels } from './levels.js';
import { isLit } from './lights.js';
import { createInput } from './input.js';
import { createRenderer } from './renderer.js';
const $ = (id) => document.getElementById(id), cv = $('cv'), body = document.body;
const renderLevels = (g) => {
  const grid = $('lvlGrid'); if (!grid) return;
  grid.innerHTML = '';
  levels.forEach((L, i) => {
    const b = document.createElement('button');
    const bt = g.records?.times?.[i];
    b.className = 'lvl-btn'; b.type = 'button';
    b.setAttribute('aria-label', `Play level ${i + 1}: ${L.name}`);
    b.innerHTML = `<span class="num">${i + 1}</span><span class="nm">${L.name}</span><span class="bt">${typeof bt === 'number' ? `Best ${bt.toFixed(1)}s` : `Par ${L.par}s`}</span>`;
    b.addEventListener('click', () => g.startLevel(i));
    grid.appendChild(b);
  });
};
const syncAuto = (g) => {
  const am = $('autoMsg'), ha = $('holdAuto');
  if (am) am.textContent = g.autoPaused ? 'Auto-advance paused' : `Advancing in ${Math.max(1, Math.ceil(g.auto))}s…`;
  if (ha) ha.textContent = g.autoPaused ? 'Resume timer' : 'Stay here';
};
const announce = (msg) => { const el = $('srLive'); if (el) { el.textContent = ''; el.textContent = msg; } };
const view = {
  announce,
  show(scene, g) {
    body.dataset.scene = scene; if (g.L) body.dataset.level = g.li + 1;
    if (scene !== 'playing') body.dataset.alert = '0';
    if (scene === 'menu') { const bl = $('bestLine'); if (bl) bl.textContent = g.records?.highScore > 0 ? `Best run: ${g.records.highScore} pts` : ''; renderLevels(g); announce('Main menu'); }
    if (scene === 'playing' && g.L) announce(`Level ${g.li + 1}: ${g.L.name}`);
    if (scene === 'paused' && g.L) {
      $('pauseLvl').textContent = `Level ${g.li + 1} / ${levels.length} — ${g.L.name}`;
      $('pauseStats').innerHTML = `<div><span>TIME</span><b>${Math.floor(g.time)}s / ${g.L.par}s</b></div><div><span>SWITCHES</span><b>${g.uses}</b></div><div><span>KEY</span><b>${g.hasKey ? 'Collected' : 'Needed'}</b></div><div><span>STEALTH</span><b>${g.detected ? 'Spotted' : 'Undetected'}</b></div>`;
      announce('Paused');
    }
    if (scene === 'over') { $('reason').textContent = g.reason; announce(`Caught. ${g.reason}`); }
    if (scene === 'levelDone') {
      const rb = $('lvlRank'); rb.textContent = g.lastRank; rb.dataset.rank = g.lastRank;
      $('sum').textContent = g.summary; syncAuto(g); announce(`Level complete. ${g.summary}`);
    }
    if (scene === 'win') {
      const wb = $('winRank'); wb.textContent = g.runRank; wb.dataset.rank = g.runRank;
      $('winStats').innerHTML = `<div><span>TIME</span><b>${Math.round(g.runStats.time)}s</b></div><div><span>SWITCHES</span><b>${g.runStats.uses}</b></div><div><span>GHOST</span><b>${g.runStats.stealth} / ${g.runStats.cleared}</b></div><div><span>SCORE</span><b>${g.score}</b></div>`;
      $('wsum').textContent = `${g.summary} · Final score ${g.score}${g.lastRecord?.newHigh ? ' · NEW HIGH SCORE!' : ''}`; announce(`You escaped! Rank ${g.runRank}. Final score ${g.score}`);
    }
    const f = document.querySelector(`#${scene} button`); if (f) f.focus(); else if (scene === 'playing') cv.focus();
  },
  hud(g) {
    $('lvl').textContent = `${g.li + 1} / ${levels.length}`; $('lvlName').textContent = g.L ? g.L.name : '';
    $('score').textContent = g.score; $('meter').value = g.meter * 100;
    $('obj').textContent = g.hasKey ? 'Reach the exit' : 'Find the key';
    $('swUses').textContent = g.uses; $('time').textContent = `${Math.floor(g.time)}s`;
    const lit = g.L && g.p ? isLit(g.lights.lamps, g.p.x, g.p.y) : false;
    const lb = $('litBadge'); lb.textContent = lit ? 'LIT' : 'DARK'; lb.className = `badge ${lit ? 'lit' : 'dark'}`;
    $('sneakBadge').hidden = !(g.p && g.p.sneak);
    $('keyBadge').hidden = !(g.L && g.L.key && g.hasKey);
    body.dataset.alert = g.meter > 0.01 ? '1' : '0';
    if (g.scene === 'levelDone') syncAuto(g);
  },
};
const game = new Game(view, createInput(document, {
  pause: () => game.pause(),
  reset: () => game.resetLevel(),
  mute: () => { game.toggleMute(); syncMute(); announce(`Sound ${game.audio.muted ? 'muted' : 'on'}`); },
  confirm: () => game.confirm(),
}));
const on = (id, fn) => $(id).addEventListener('click', fn);
on('start', () => game.start()); on('again', () => game.restart()); on('again2', () => game.restart()); on('cont', () => game.next());
on('resume', () => game.pause()); on('pbtn', () => game.pause()); on('rbtn', () => game.restart()); on('lbtn', () => game.resetLevel()); on('pReset', () => game.resetLevel()); on('retry', () => game.resetLevel());
on('holdAuto', () => game.toggleAuto());
['m1', 'm2', 'm3', 'm4'].forEach((i) => on(i, () => game.menu()));
const syncMute = () => { $('mute').setAttribute('aria-pressed', game.audio.muted); $('mute').textContent = `Sound: ${game.audio.muted ? 'off' : 'on'}`; };
on('mute', () => { game.toggleMute(); syncMute(); }); syncMute();
const syncA11y = () => {
  $('fx').setAttribute('aria-pressed', game.reduced); $('fx').textContent = `Reduced effects: ${game.reduced ? 'on' : 'off'}`;
  $('hc').setAttribute('aria-pressed', game.contrast); $('hc').textContent = `High contrast: ${game.contrast ? 'on' : 'off'}`;
  body.dataset.contrast = game.contrast ? '1' : '0';
};
on('fx', () => { game.toggleReduced(); syncA11y(); announce(`Reduced effects ${game.reduced ? 'on' : 'off'}`); });
on('hc', () => { game.toggleContrast(); syncA11y(); announce(`High contrast ${game.contrast ? 'on' : 'off'}`); });
syncA11y();
game.run(createRenderer(cv));
