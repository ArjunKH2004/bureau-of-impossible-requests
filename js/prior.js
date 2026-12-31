// DEPARTMENT 4 is let back into the building. The plaster gives, the lock turns, and everybody in the hall stops what they are doing.
import * as THREE from '../vendor/three.module.min.js';
import { plateMat } from './engrave.js';
import { Sound } from './audio.js';
import { part } from './reception.js';
import { C } from './build.js';
import { smile } from './pen/smile.js';
const LY = 3, Z = -20.36, W = 1.8, H = 2.8, KEY = [.72, 1.24], cl = x => Math.max(0, Math.min(1, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); };

function shards() { // the plaster, already in pieces: a crooked grid, so that every edge is a crack
  const nx = 5, ny = 7, P = [], r = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5; return v - Math.floor(v) - .5; }, at = (i, j) => [(i / nx - .5) * W + (i % nx ? r(i, j, 1) * .22 : 0), j / ny * H + (j % ny ? r(i, j, 2) * .24 : 0)];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const q of (i + j) % 2 ? [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]] : [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]) {
    const L = q.map(p => at(...p)), x = (L[0][0] + L[1][0] + L[2][0]) / 3, y = (L[0][1] + L[1][1] + L[2][1]) / 3, g = part(k => k.slab(L.map(p => [p[0] - x, p[1] - y]), .05, { c: C.plaster, p: 0, id: .1 + ((i * 7 + j * 3 + P.length) % 9) * .09 }));
    P.push({ g, x, y, far: Math.hypot(x - KEY[0], y - KEY[1]), a: r(i, j, 3), b: r(i, j, P.length) }); }
  return P;
}

// h: { S, cam, still }. The room is Reception, with everyone in their places. Resolves when it has been seen or skipped
export function play(h) {
  Sound.prime('door4');
  const { S, cam } = h, who = id => S.npcs.find(n => n.id === id), hob = who('hob'), caul = who('caul'), thrane = who('thrane'), boy = who('courier'), [tace, marrow, ottery, moll, pip] = ['tace', 'marrow', 'ottery', 'moll', 'pip'].map(who);
  const set = new THREE.Group(); set.position.set(0, LY, Z); S.scene.add(set); const P = shards(); for (const p of P) { p.g.position.set(p.x, p.y, .33); p.g.visible = false; set.add(p.g); }
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2a1f1b'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#f0c75e'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.fillStyle = '#2a1f1b'; g.beginPath(); g.arc(64, 50, 17, 0, 7); g.fill(); g.beginPath(); g.moveTo(58, 56); g.lineTo(70, 56); g.lineTo(78, 100); g.lineTo(50, 100); g.fill();
  const key = new THREE.Mesh(new THREE.CircleGeometry(.13, 28), plateMat(new THREE.CanvasTexture(c), { ink: 0, glow: .9 })); key.position.set(...KEY, .4); key.userData.noShade = true; key.visible = false; set.add(key);
  const door = S.room4, sign = S.sign4, lit = S.lit4; door.visible = lit.visible = sign.visible = false; door.rotation.y = 0;
  const box = document.createElement('div'); box.id = 'film'; box.className = 'four'; box.innerHTML = '<p aria-live="polite"></p><button type="button">Skip</button>'; document.body.append(box); document.body.classList.add('film'); const cap = box.firstChild;
  // the last shot is a drawing, not a place: seven of them, made now, while the screen is dark
  const big = Math.min(2, Math.max(1, innerWidth * devicePixelRatio / 800)), mouth = (h.still ? [0, 1] : [0, .12, .32, .55, .76, .91, 1]).map((u, i) => { const c = smile(u, i + 1, big); c.className = 'mouth'; c.hidden = true; box.append(c); return c; });
  const look = (p, l, fov) => { cam.position.set(...p); cam.fov = cam.aspect < 1 ? fov * 1.16 : fov; cam.updateProjectionMatrix(); cam.lookAt(...l); cam.updateMatrixWorld(); }, turn = (n, left) => { n.fig.flip = left; n.fig.mat.uniforms.uFlip.value = left ? 1 : 0; }, put = (n, x, z) => { n.x = x; n.z = z; n.fig.group.position.set(x, S.floor(x, z) + (n.lift || 0), z); }, act = (n, a) => n.fig.play(a, { force: 1 });
  const later = [tace, marrow, ottery, moll, pip], show = on => { for (const n of later) n.fig.group.visible = n.fig.shade.visible = on; }; show(false);
  // where each shot begins
  const T = { hob: 3.2, boy: 4.9, caul: 6.5, fall: 8.3, tace: 14.4, marrow: 16.1, ottery: 17.8, moll: 19.5, pip: 21.2, desk: 22.9, smile: 26.5, end: 30.3 }, still = h.still;
  // somebody is busy; then they are not
  const react = (n, at, busy, how, after = 'listen') => [[at, () => act(n, busy)], [at + .55, () => { act(n, how); n.fig.base = after; }]];
  const cues = [ // [time, what happens]
    [.9, () => { key.visible = true; Sound.latch(); }], [1.6, () => Sound.crack(.5)], [2.3, () => Sound.crack(.8)],
    [T.hob, () => put(hob, -9.2, 1.75)], [T.hob + .4, () => Sound.crack(.35)], ...react(hob, T.hob, 'work', 'surprise'),
    [T.boy, () => { turn(boy, true); boy.fig.base = 'walk'; act(boy, 'walk'); }], [T.boy + .8, () => { Sound.crack(.5); boy.fig.base = 'idle'; act(boy, 'idle'); }],
    [T.caul + .4, () => Sound.crack(.9)], ...react(caul, T.caul, 'work', 'surprise'),
    [T.fall + .5, () => { door.visible = lit.visible = true; Sound.crack(1); Sound.rubble(); }], [T.fall + 2.0, () => { sign.visible = true; Sound.paper(.25); Sound.odd(); }], [T.fall + 2.5, () => Sound.say('door4')], [T.fall + 3.8, () => { key.visible = false; Sound.latch(); }], [T.fall + 4.1, () => Sound.door()],
    [T.tace, () => { show(true); S.doorT.rotation.y = S.doorE.rotation.y = 1.3; }], ...react(tace, T.tace, 'work', 'surprise'), ...react(marrow, T.marrow, 'work', 'surprise'), ...react(ottery, T.ottery, 'work', 'surprise'), ...react(moll, T.moll, 'work', 'look'), ...react(pip, T.pip, 'idle', 'gesture', 'talk'),
    [T.desk, () => { put(moll, -2.5, -17.2); put(pip, 4.1, -17.4); for (const n of [caul, moll, pip]) { n.fig.base = 'idle'; act(n, 'idle'); } Sound.tick(); }], ...react(thrane, T.desk + .4, 'work', 'surprise'), [T.desk + 1, () => Sound.odd()],
  ].map(q => ({ at: q[0], f: q[1] }));
  return new Promise(done => {
    let t = 0, said = null, over = 0;
    const finish = () => { if (over) return; over = 1; Sound.hush(); removeEventListener('keydown', onkey, true); h.run = null; document.body.classList.remove('film'); box.remove(); set.removeFromParent(); door.visible = lit.visible = sign.visible = true; sign.material.uniforms.uFade.value = 1; done(); };
    const onkey = e => { if (/^(Escape|Enter| |e)$/i.test(e.key)) { e.stopPropagation(); e.preventDefault(); finish(); } }; addEventListener('keydown', onkey, true); box.querySelector('button').onclick = finish;
    h.run = dt => {
      t += dt; if (t >= T.end) return finish(); for (const q of cues) if (!q.done && t >= q.at) { q.done = 1; q.f(); } for (const n of S.npcs) if (n.fig && !n.cat) n.fig.tick(dt);
      // the cracks run out from the keyhole; then the whole of it lets go, from the bottom up
      const reach = still ? (t > 1.6 ? 4 : 0) : t < T.hob ? ease((t - 1.5) / 1.6) * 1.5 : 1.5 + ease((t - T.fall) / .45) * 2.2, f0 = T.fall + .5;
      for (const p of P) { const u = t - f0 - p.y * .13 - Math.abs(p.a) * .16; p.g.visible = p.far < reach && u < (still ? 0 : 1.5); if (u > 0 && !still) { p.g.position.set(p.x + p.a * u * .9, Math.max(-.02, p.y - 4.6 * u * u), .33 + u * (.5 + p.b * .8)); p.g.rotation.set(p.y - 4.6 * u * u < 0 ? -1.5 : p.b * u * 5, p.a * u * 3, p.a * u * 4); if (p.y - 4.6 * u * u < 0) p.g.scale.setScalar(Math.max(.01, 1 - (u - Math.sqrt(p.y / 4.6)) * 1.6)); } }
      key.scale.setScalar(still ? 1 : 1 + .35 * (1 - cl((t - .9) / .35))); door.rotation.y = still ? (t > T.fall + 4.1 ? 1.2 : 0) : 1.2 * ease((t - T.fall - 4.1) / 1.3);
      sign.material.uniforms.uFade.value = cl((t - T.fall - 2) / 1.6); // it comes the way people here go: a speck at a time
      if (t > T.boy && t < T.caul) put(boy, -5 - Math.min(.8, t - T.boy) * 1.3, -7.2);
      const go = (a, b) => still ? .5 : ease((t - a) / (b - a)), tall = cam.aspect < 1;
      const near = (n, a, b, dx = 0) => { const u = go(a, b), y = S.floor(n.x, n.z); look([n.x + dx + .35 - u * .3, y + 1.6, n.z + 3.7 - u * .35], [n.x + (tall ? dx * .3 : dx), y + 1.42, n.z], 38); };
      if (t < T.hob) { const u = go(0, T.hob); look([.5 - u * .3, LY + 1.75, Z + 5.4 - u * 1.3], [0, LY + 1.6, Z], 40); }
      else if (t < T.boy) near(hob, T.hob, T.boy, -.5);
      else if (t < T.caul) { const u = go(T.boy, T.caul); look([-5.9 - u * .15, 1.6, -3.3 - u * .2], [-5.95, 1.35, -7.2], 38); }
      else if (t < T.fall) near(caul, T.caul, T.fall, -.2);
      else if (t < T.tace) { const u = go(T.fall, T.tace); look([-.25 + u * .25, LY + 1.9, Z + 6.9 - u * .7], [0, LY + 2.05, Z], 44); }
      else if (t < T.marrow) near(tace, T.tace, T.marrow, .3);
      else if (t < T.ottery) near(marrow, T.marrow, T.ottery, -.3);
      else if (t < T.moll) near(ottery, T.ottery, T.moll, .4);
      else if (t < T.pip) near(moll, T.moll, T.pip, -.5);
      else if (t < T.desk) near(pip, T.pip, T.desk, .5);
      else if (t < T.smile) { const u = go(T.desk, T.smile); look([.1, 1.95, 1.2 - u * .9], [0, 2.75, -8], tall ? 40 : 38); }
      if (t >= T.smile) { const v = t - T.smile, i = still ? +(v > 1) : Math.max(0, Math.min(6, Math.floor((v - .9) * 7))); mouth.forEach((c, j) => { c.hidden = j !== i; c.style.transform = still ? '' : `scale(${1 + ease(v / 3.8) * .07})`; }); }
      const l = t > T.fall + 2.5 && t < T.fall + 8.1; /* it is still being said when the others look up */ if (l !== said) { said = l; cap.classList.toggle('on', l); if (l) cap.innerHTML = '<b>Department 4</b> <span>A door that has been waiting since 1874 is allowed to be there.</span>'; }
    };
  });
}
