// THE LAST WALK, filmed. The hall seen from places the ordinary camera never goes, while the visitor walks to the desk.
// Loaded only when the ending needs it. Every frame is a function of time, so a slow machine drops frames and never falls behind.
import * as THREE from '../vendor/three.module.min.js';
import { C } from './build.js';
import { Figure, small } from './figure.js';
import { plateMat, U } from './engrave.js';
import { part } from './reception.js';
import { Illustrator } from './pen/rig.js';
import { drawFigure } from './pen/figure.js';
import { CAST, animations } from './pen/cast.js';
import * as Look from './look.js';
import { Sound } from './audio.js';
const { PI, min, max, sin, cos, tan, atan } = Math, D = PI / 180, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => max(a, min(b, x)), ease = t => { t = cl(t); return t * t * (3 - 2 * t); }, mix = (A, B, t) => A.map((a, i) => lerp(a, B[i], t));
const ROW = [['ottery', 1.9, 10.2], ['hob', -1.9, 9.2], ['marrow', 1.9, 7.2], ['tace', -1.9, 6.2], ['pip', 1.9, 4.2], ['moll', -1.9, 3.2], ['courier', 1.9, 1.2], ['caul', -1.9, .2]]; // in the order they are passed
const END = .35; // where the visitor stops, in front of the desk

// ---- close to the lens the staff's own sheets are too coarse, and nobody was ever drawn from behind
let pen = null; const breathe = () => new Promise(r => setTimeout(r));
async function sheet(spec, list, K) { // list: { name: [frames, fps] }
  const F = [], anims = {}; for (const [n, [f, fps]] of Object.entries(list)) { anims[n] = { start: F.length, count: f.length, fps, loop: 1 }; F.push(...f); } anims.idle ||= Object.values(anims)[0];
  const cols = min(6, F.length), rows = Math.ceil(F.length / cols), c = document.createElement('canvas'), t = document.createElement('canvas'); c.width = 320 * K * cols; c.height = 480 * K * rows; t.width = 320; t.height = 480; const g = c.getContext('2d'), tg = t.getContext('2d'); pen ||= new Illustrator(); g.imageSmoothingQuality = 'high';
  for (let i = 0; i < F.length; i++) { drawFigure(pen, spec, F[i], i + 1); pen.finish(tg, 0, 0); g.drawImage(pen.t, i % cols * 320 * K, (i / cols | 0) * 480 * K, 320 * K, 480 * K); await breathe(); }
  return { tex: Look.texture(c), meta: { cell: [320 * K, 480 * K], cols, rows, anims } };
}
export async function prepare(look) {
  const K = small ? 1 : 2, R = {}, half = f => f.filter((_, i) => i % 2 === 0), from = (f, yaw) => half(f).map(p => ({ ...p, yaw, head: 0 }));
  for (const [id, yaw] of [['thrane', 172], ['quist', 190]]) { const A = animations(id, CAST[id]), idle = A.idle.frames; R[id + 'Back'] = await sheet(CAST[id], { idle: [from(idle, yaw), 2] }, K); if (!small) R[id] = await sheet(CAST[id], { idle: [half(idle), 2], ...id === 'thrane' && { talk: [A.talk.frames, 7], gesture: [A.gesture.frames, 4] } }, K); }
  if (small) return R; // a phone keeps the sheets it already has
  const V = Look.frames(look), get = n => V.list.slice(V.at[n][0], V.at[n][0] + V.at[n][1]); R.visitor = await sheet(V.C, { walkFront: [get('walkFront'), 8], walk: [get('walk'), 8], idle: [half(get('idle')), 2], idleBack: [get('idleBack'), 4] }, K);
  for (const [id] of ROW) R[id] = await sheet(CAST[id], { idle: [half(animations(id, CAST[id]).idle.frames), 2] }, K); return R;
}

// ---- the script: seconds, captions, sounds
const steps = (a, b, fps) => { const L = []; for (let k = 0; k * 4 / fps < b; k++) if (k * 4 / fps >= a) L.push([k * 4 / fps, () => Sound.step()]); return L; }, gone = (...T) => T.map(t => [t, () => Sound.paper(1.2)]);
const SHOTS = [
  { n: 'clock', d: 5, on: [[0, () => Sound.swell(0, .3)], [.35, () => Sound.tick()], [1.35, () => Sound.tick(null, 1)], [2.3, () => Sound.clunk()]] },
  { n: 'doors', d: 6.5, on: [[.55, () => Sound.latch()], [.9, () => Sound.door()], ...steps(2.5, 6.5, 8), [4, () => Sound.swell(.45, 1.5)]] },
  { n: 'columns', d: 5.5, on: [...steps(0, 5.5, 8), ...gone(2.8, 3.45, 4.7)], say: [[.7, 3.6, 'Mrs Ottery', 'There you are, love. That’s me finished, then.']] },
  { n: 'face', d: 5.5, on: [...steps(0, 5.5, 8), ...gone(1.5, 3.5, 4.5)], say: [[.2, 2.3, 'Mr Tace', 'Ten past four. At last.'], [2.6, 5.3, 'Mr Larkwood', 'I remember this bit! There isn’t any more after it!']] },
  { n: 'gallery', d: 5.5, on: [...steps(0, 5.5, 7), ...gone(3.75, 5.05)], say: [[1.9, 4.6, 'Dr Caul', 'Don’t look round just yet.']] },
  { n: 'desk', d: 5.5, on: [...steps(0, 3.6, 7), [3.6, () => Sound.swell(0, .7)]] },
  { n: 'granted', d: 10.6, on: [[6.1, () => Sound.bell()], [8, () => Sound.swell(.3, 2)]], say: [[.5, 3.9, 'Mrs Thrane', 'Application 000001. Received the fourteenth of October, 1871.'], [4.7, 7.5, 'Mrs Thrane', 'It is granted.']] } ];

// h: { S, me, cam, press, still }. Resolves when it has been seen or skipped; h.run is set to the function that draws each frame
export function play(h, R) {
  const { S, me, cam, press } = h, npc = id => S.npcs.find(n => n.id === id)?.fig, A = {}, made = [];
  for (const [k, s] of Object.entries(R)) { press.r.initTexture(s.tex); const f = A[k] = new Figure(s, {}); S.scene.add(f.group); made.push(f); } A.visitor ||= me; for (const id of ['thrane', 'quist', ...ROW.map(r => r[0])]) A[id] ||= npc(id);
  const all = [...new Set([me, ...S.npcs.map(n => n.fig), ...Object.values(A)])]; for (const n of S.npcs) n.bub?.remove();
  // the front doors from the inside, which nobody had needed before
  const wall = new THREE.Group(); wall.position.set(0, 0, 18.94); wall.rotation.y = PI; S.scene.add(wall);
  wall.add(part(k => { k.doorcase(0, 0, .02, 2.7, 3.7); for (const s of [-1, 1]) { k.pane(s * 4.6, 5.1, .03, 1.5, 3.2, 'z+', { c: C.paper, p: 10 }); k.box(s * 4.6, 3.4, .06, 1.9, .16, .3, { c: C.pale }); for (const q of [-1, 1]) k.box(s * 4.6 + q * .85, 3.5, .06, .2, 3.3, .2, { c: C.pale }); k.box(s * 4.6, 6.75, .06, 2.1, .3, .3, { c: C.pale, p: 9 }); } k.cornice(-13, 13, 8.2, .1, {}); }));
  const w = document.createElement('canvas'); w.width = w.height = 8; const wg = w.getContext('2d'); wg.fillStyle = '#fbf3dc'; wg.fillRect(0, 0, 8, 8); const day = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.7), plateMat(new THREE.CanvasTexture(w), { ink: 0, glow: 1 })); day.position.set(0, 1.85, .05); wall.add(day);
  const leaves = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 1.35, 0, .12); g.add(part(k => k.leaf(-s * .675, 0, 0, 1.35, 3.7, { c: C.green, hand: -s }))); wall.add(g); return g; });
  press.shadows(S.scene, new THREE.Vector3(...S.ctr), S.R, new THREE.Vector3(...S.dir));

  const face = (f, x, z, name, t, { flip = 0, fade = 1, fps } = {}) => { // turn the paper figure to the lens
    f.group.position.set(x, S.floor(x, z), z); const ry = Math.atan2(cam.position.x - x, cam.position.z - z), k = U.uKeyDir.value; f.group.rotation.y = ry; f.cast({ x: k.x * cos(ry) - k.z * sin(ry), z: k.x * sin(ry) + k.z * cos(ry) });
    f.a = f.meta.anims[name]; f.f = Math.floor(t * (fps || f.a.fps)) % f.a.count; f.draw(); f.mat.uniforms.uFlip.value = flip; f.mat.uniforms.uFade.value = fade; f.group.visible = fade > .01; f.shade.visible = fade > .5; };
  // framed for a wide page. A tall one sees less to either side, in a deeper band
  let wide = 1; const look = (p, l, fov, b = 0) => { const k = lerp(.62, 1, cl((cam.aspect - .55) / .95)), v = cam.aspect >= 1.5 ? fov : 2 * atan(tan(fov * D / 2) * 1.78 * k / cam.aspect) / D; wide = cam.aspect >= 1.5 ? .77 : min(.77, .96 * cam.aspect / 1.78 / k); cam.position.set(...p); cam.fov = lerp(v, fov, b); cam.updateProjectionMatrix(); cam.lookAt(...l); cam.updateMatrixWorld(); };
  const dim = (z, k) => { U.uAmb.value = S.amb * lerp(.5, 1, k); U.uKey.value = S.key * lerp(.25, 1, k); U.uL.value.forEach((l, i) => { const o = S.lights[i]; if (o) l.set(o[0], o[1], o[2], o[3] * lerp(o[2] > z ? .12 : .55, 1, k)); }); }; // the lamps go out behind you
  const row = (z, since, t, flip = 0, a = 0, b = 8) => ROW.forEach(([id, x, rz], i) => { if (i < a || !A[id]) return; if (a === 3 && cam.aspect < 1) x *= .62; /* close enough to be seen on a tall page */ const g = i < b ? (rz - 1.1 - z) / since : 0; face(A[id], x, rz, 'idle', t + i * .37, { fps: small ? 4 : 2, flip: (x > 0 ? 1 : 0) ^ flip, fade: g > 0 ? cl(1 - g / 1.4) : 1 }); });
  const scene = (n, t, u) => {
    const V = A.visitor, e = ease(u); for (const f of all) if (f) f.group.visible = false; for (const l of leaves) l.rotation.y = 0; S.caseClock.set(250); S.bigClock.set(250);
    if (n === 'clock') { dim(0, 1); look(mix([1.6, 12.2, -13.2], [.5, 12.9, -10.6], e), mix([0, 14.6, -20], [0, 14.2, -20], e), 40); const q = t - 2.32; S.bigClock.set(249 + cl((t - 2.2) / .12) + (q > 0 && q < .28 ? sin(q * 40) * .12 * (1 - q / .28) : 0)); }
    if (n === 'doors') { const o = ease((t - .7) / 1.9) * 1.75, z = 19.1 - max(0, t - 2.5) * 1.5; dim(0, .82); U.uL.value[9].set(0, 2.2, 16.6, .4 + o * 1.9); /* daylight on the carpet */ leaves[0].rotation.y = -o; leaves[1].rotation.y = o; look(mix([.7, .6, 4.6], [.35, 1, 2.4], e), [0, lerp(1.95, 1.7, u), 18], 38); face(V, 0, z, t < 2.5 ? 'idle' : 'walkFront', t, { fps: t < 2.5 ? 2 : 8 }); V.group.visible = t > .7; row(30, 1, t, 1); }
    if (n === 'columns') { const z = 13.6 - t * 1.6; dim(z + 2, lerp(.8, .62, u)); look([-12.7, 1.75, z + lerp(1.3, -.6, u)], [0, 1.2, z - .45], 23); face(V, 0, z, 'walk', t, { fps: 8, flip: 1 }); row(z, 1.6, t, 0, 0, 3); }
    if (n === 'face') { const z = 6.6 - t; dim(z + 1, lerp(.62, .48, u)); look([lerp(.7, .25, e), 1.45, z - lerp(3.3, 2.5, e)], [0, 1.42, z], 40); face(V, 0, z, 'walkFront', t, { fps: 8 }); row(z, 1, t, 1, 3, 6); }
    if (n === 'gallery') { const z = 2.9 - t * .75; dim(z, lerp(.48, .34, u)); look(mix([5.4, 6.6, -3.4], [3.6, 8.2, -3.9], e), [0, .3, lerp(2.9, 1.5, e)], 38); face(V, 0, z, 'walkFront', t, { fps: 7 }); row(z, .75, t, 1, 6); }
    if (n === 'desk') { const z = max(END, 3.4 - t * .85), at = z <= END; dim(1, lerp(.36, .3, u)); look(mix([1.15, 1.75, -5], [.35, 1.85, -4.7], e), [0, 1.35, 1.5], 44); face(V, 0, z, at ? 'idle' : 'walkFront', t, { fps: at ? 2 : 7 }); face(A.thraneBack, -.72, -1.9, 'idle', t); face(A.quistBack, .82, -1.9, 'idle', t + .4); }
    if (n === 'granted') { const k = ease(t / 7.6), b = ease((t - 7.4) / 3), back = cam.aspect < 1.35 ? 1 + (1.35 - cam.aspect) * .35 : 1; dim(1, .32); /* ends exactly where the ordinary camera will be */ look(mix(mix([-1.75, 1.35, 2.5], [-1.2, 1.5, 1.8], k), [0, 2.7, END + 8.6 * back], b), mix(mix([-.1, 1.5, -2], [-.35, 1.55, -2], k), [0, 2.55, END - 4], b), lerp(40, S.cam.fov, b), b);
      const say = t > .5 && t < 3.6 ? 'talk' : t > 4.7 && t < 5.9 ? 'gesture' : 'idle'; face(A.thrane, -.62, -1.9, say, say === 'gesture' ? t - 4.7 : t, { fps: say === 'talk' ? 7 : say === 'gesture' ? 4 : small ? 4 : 2 }); face(A.quist, .72, -1.9, 'idle', t + .4, { fps: small ? 4 : 2, flip: 1 }); face(V, 0, END, 'idleBack', t, { fps: 4 }); }
  };

  const box = document.createElement('div'); box.id = 'film'; box.innerHTML = '<p aria-live="polite"></p><button type="button">Skip</button>'; document.body.append(box); document.body.classList.add('film'); const cap = box.firstChild;
  return new Promise(done => {
    let i = 0, t = 0, said = null, over = false; const heard = new Set();
    const finish = () => { if (over) return; over = true; removeEventListener('keydown', key, true); scene('granted', 10.6, 1); h.run = null; wall.removeFromParent(); wall.traverse(o => o.geometry?.dispose()); press.shadows(S.scene, new THREE.Vector3(...S.ctr), S.R, new THREE.Vector3(...S.dir)); /* the doors were only for the film: the camera in play stands behind them */ for (const f of made) { f.group.removeFromParent(); f.mat.uniforms.map.value.dispose(); }
      for (const f of all) if (f && !made.includes(f)) { f.group.rotation.y = 0; f.cast(U.uKeyDir.value); f.mat.uniforms.uFade.value = 1; f.mat.uniforms.uFlip.value = f.flip ? 1 : 0; f.group.visible = f.shade.visible = true; f.play(f.base, { force: 1 }); }
      const went = ROW.map(r => r[0]); S.npcs = S.npcs.filter(n => { if (!went.includes(n.id)) return true; n.fig.group.visible = false; S.solids = S.solids.filter(b => b !== n.box); S.veil = S.veil.filter(v => v.n !== n); }); document.body.classList.remove('film'); box.remove(); done(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); finish(); } }; addEventListener('keydown', key, true); box.lastChild.onclick = () => { Sound.swell(.3, 1); finish(); };
    h.run = dt => {
      let s = SHOTS[i]; t += dt; if (t >= s.d) { t -= s.d; heard.clear(); s = SHOTS[++i]; if (!s) return finish(); }
      s.on.forEach(([at, f], k) => { if (t >= at && !heard.has(k)) { heard.add(k); if (t - at < .5) f(); } }); scene(s.n, t, h.still ? .6 : t / s.d); // no drifting camera for those who prefer less motion
      const l = s.say?.find(([a, b]) => t > a && t < b) || null; if (l !== said) { said = l; cap.classList.toggle('on', !!l); if (l) { cap.innerHTML = '<b></b> <span></span>'; cap.firstChild.textContent = l[2]; cap.lastChild.textContent = l[3]; } }
      box.style.setProperty('--bar', (1 - wide) / 2 * (s.n === 'granted' ? 1 - ease((t - 7.6) / 2.4) : 1) * 100 + '%'); box.lastChild.hidden = s.n === 'granted' && t > 7.6; };
  });
}
