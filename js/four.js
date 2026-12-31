// FOUR THINGS open Restricted Records: a paper from each department, and one decision. Each has a seal on the barred door,
// and when one is earned the building shows it to you: its seal is lit and its bar drawn. After the fourth, Dr Caul looks up.
import * as THREE from '../vendor/three.module.min.js';
import { plateMat } from './engrave.js';
import { Sound } from './audio.js';
import { part } from './reception.js';
import { C } from './build.js';
export const FOUR = [['slip', 'You can prove when you were here.'], ['sorry', 'You can prove why this place was built.'], ['better', 'You can prove what would have been here instead.'], ['got', 'You have had a decision from the Bureau.']];
export const have = s => FOUR.map(f => f[0]).filter(k => k === 'got' ? s.got > 0 : s.docs[k]);
export const owed = s => s.docs.pass || s.flags.done1 || s.flags.ended ? undefined : have(s).find(k => !s.lit.includes(k));
const NUM = ['None', 'One', 'Two', 'Three', 'Four'];
const X = -8.6, LY = 3, Z = -20.25; // the barred door

function draw(k, on) { // a clock, a letter, a road that forks, a stamped paper
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), ink = on ? '#2a1f1b' : '#8d8069'; g.translate(128, 128); g.lineJoin = g.lineCap = 'round';
  const disc = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = f; g.fill(); }, line = (...L) => { g.beginPath(); for (const p of L) { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); } g.stroke(); };
  disc(124, '#2a1f1b'); disc(114, on ? '#e2b64f' : '#4b423a'); g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.stroke(); g.lineWidth = 11;
  if (k === 'slip') { g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); line([0, -36, 0, 0, 27, 15]); }
  if (k === 'sorry') { g.strokeRect(-60, -40, 120, 80); line([-58, -37, 0, 12, 58, -37]); }
  if (k === 'better') line([0, 62, 0, 8, -44, -46], [0, 8, 44, -46], [-46, -18, -44, -48, -16, -42], [46, -18, 44, -48, 16, -42]);
  if (k === 'got') { g.strokeRect(-44, -60, 88, 120); line([-22, -32, 22, -32], [-22, -8, 22, -8], [-20, 30, -5, 44, 24, 14]); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
const Y = [2.3, 1.82, .84, .36], bar = side => part(k => { k.box(side * .475, -.055, 0, .95, .11, .09, { c: 0x8f8a80, p: 8 }); k.box(side * .93, -.085, 0, .07, .17, .13, { c: C.brass, p: 8 }); });
export function hang(S, s) { // four bars across the door, each held by a seal. A lit seal lets its bar go
  S.seals = {}; const door = S.doorR, done = s.docs.pass || s.flags.done1 || s.flags.ended, X = door.position.x + .85, Z = door.position.z;
  S.scene.add(part(k => { for (const y of Y) for (const q of [-1, 1]) k.box(q * 1.02, y - .1, .2, .1, .2, .2, { c: C.brass, p: 8 }); }, X, LY, Z)); // the staples they run through
  FOUR.forEach(([k], i) => {
    const f = [0, 1].map(on => { const m = new THREE.Mesh(new THREE.CircleGeometry(.215, 32), plateMat(draw(k, on), { ink: 0, glow: on ? .8 : .35 })); m.userData.noShade = true; return m; }), g = new THREE.Group(); g.add(...f); g.position.set(.85, Y[i], .27); door.add(g);
    const halves = [-1, 1].map(q => { const h = bar(q); h.position.set(X, LY + Y[i], Z + .2); S.scene.add(h); return h; });
    const seal = S.seals[k] = { g, slide: u => halves.forEach((h, j) => { h.position.x = X + (j ? 1 : -1) * u; }), set: on => { f[0].visible = !on; f[1].visible = !!on; } }, on = done || s.lit.includes(k); seal.set(on); seal.slide(on ? 1.0 : 0); });
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2a1f1b'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#f0c75e'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.fillStyle = '#2a1f1b'; g.beginPath(); g.arc(64, 50, 17, 0, 7); g.fill(); g.beginPath(); g.moveTo(58, 56); g.lineTo(70, 56); g.lineTo(78, 100); g.lineTo(50, 100); g.fill();
  const key = S.keyhole = new THREE.Mesh(new THREE.CircleGeometry(.13, 28), plateMat(new THREE.CanvasTexture(c), { ink: 0, glow: .9 })); key.position.set(1.46, 1.33, .17); key.userData.noShade = true; key.visible = done || s.lit.length > 3; door.add(key); // the last lock is the pass
}

// h: { S, cam, still }. Resolves when it has been seen or skipped
export function play(h, s, k) {
  Sound.prime(k);
  const { S, cam } = h, n = have(s).filter(q => q === k || s.lit.includes(q)).length, caul = S.npcs.find(q => q.id === 'caul'), one = S.seals[k], cl = x => Math.max(0, Math.min(1, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const cy = S.floor(caul.x, caul.z), A = n < 4 ? 6.1 : 6.8, B = n < 4 ? 0 : 3.2, L = [[2.2, 5.8, NUM[n] + ' of four', FOUR.find(f => f[0] === k)[1]]];
  const box = document.createElement('div'); box.id = 'film'; box.className = 'four'; box.innerHTML = '<p aria-live="polite"></p><button type="button">Skip</button>'; document.body.append(box); document.body.classList.add('film'); const cap = box.firstChild; one.set(false); one.slide(0); S.keyhole.visible = false; const door = S.doorR, x0 = door.position.x;
  const look = (p, l, fov) => { const tall = cam.aspect < 1; cam.position.set(...p); cam.fov = tall ? fov * 1.16 : fov; cam.updateProjectionMatrix(); cam.lookAt(...l); cam.updateMatrixWorld(); };
  return new Promise(done => {
    let t = 0, said = null, struck = 0, drawn = 0, told = 0, over = 0; const strike = () => { if (struck) return; struck = 1; one.set(true); };
    const finish = () => { if (over) return; over = 1; Sound.hush(); strike(); one.slide(1); door.position.x = x0; S.keyhole.visible = n === 4; S.keyhole.scale.setScalar(1); one.g.scale.setScalar(1); removeEventListener('keydown', key, true); h.run = null; document.body.classList.remove('film'); box.remove(); caul.fig.play(caul.fig.base, { force: 1 }); done(); };
    const key = e => { if (/^(Escape|Enter| |e)$/i.test(e.key)) { e.stopPropagation(); e.preventDefault(); finish(); } }; addEventListener('keydown', key, true); box.lastChild.onclick = finish;
    h.run = dt => {
      const was = t; t += dt; if (t >= A + B) return finish(); if (t > 2.05 && !struck) { strike(); Sound.clunk(); } if (t > 2.6 && !drawn) { drawn = 1; Sound.drawer(); } if (t > 2.75 && !told) { told = 1; Sound.say(k); } if (n === 4 && t > 5 && !S.keyhole.visible) { S.keyhole.visible = true; Sound.latch(); } if (n === 4 && !h.still) S.keyhole.scale.setScalar(1 + .3 * (1 - cl((t - 5) / .35))); const q = cl((t - 2.05) / .3); one.slide(h.still ? +(t > 2.7) : ease((t - 2.6) / .75)); /* the seal lets go, and the bar runs back into the wall on both sides */ const j = h.still || t < 2.05 ? 0 : Math.max(0, 1 - (t - 2.05) / .3) + (t > 3.3 ? Math.max(0, 1 - (t - 3.3) / .25) : 0); door.position.x = x0 + Math.sin(t * 90) * .014 * j; one.g.scale.setScalar(t > 2.05 && !h.still ? 1 + .35 * (1 - q) : 1);
      if (was < A + 1 && t >= A + 1) caul.fig.play('look', { force: 1 }); /* and not a word */ caul.fig.tick(dt);
      const u = h.still ? .5 : ease(t < A ? t / Math.min(A, 5) : (t - A) / B); if (t < A) { const d = h.still ? 1 : ease((t - 1) / .9); /* from the sign down to the bars */ look([X + .5 - u * .3, LY + 1.75, Z + 5.4 - u * .5], [X, LY + 4 - d * 2.45, Z], 42); } else look([caul.x - .5 + u * .3, cy + 1.6, caul.z + 3.5 - u * .4], [caul.x, cy + 1.45, caul.z], 38);
      const l = L.find(([a, b]) => t > a && t < b) || null; if (l !== said) { said = l; cap.classList.toggle('on', !!l); if (l) { cap.innerHTML = '<b></b> <span></span>'; cap.firstChild.textContent = l[2]; cap.lastChild.textContent = l[3]; } } };
  });
}
