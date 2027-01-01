// BEFORE ANYTHING ELSE. A wet street, an office nobody mentions, and somebody inside carrying a lamp to the door.
import * as THREE from '../vendor/three.module.min.js';
import { U, plateMat } from './engrave.js';
import { Sound } from './audio.js';
import { part } from './reception.js';
import { C } from './build.js';
const Y = 1.28, cl = x => Math.max(0, Math.min(1, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a + (b - a) * u;

function pane(w, h, lit) { // one window, leaded, with or without a lamp behind it
  const c = document.createElement('canvas'), k = 90; c.width = w * k; c.height = h * k; const g = c.getContext('2d'), W = c.width, H = c.height;
  if (lit) { const r = g.createRadialGradient(W / 2, H * .6, 8, W / 2, H * .6, H * .75); r.addColorStop(0, '#fff3c4'); r.addColorStop(.5, '#f2cd72'); r.addColorStop(1, '#c98f3c'); g.fillStyle = r; } else g.fillStyle = '#2c3a38'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2a1f1b'; g.lineWidth = lit ? 3.4 : 2.6; const s = 42; g.beginPath(); for (let i = -H; i < W + H; i += s) { g.moveTo(i, 0); g.lineTo(i + H * .62, H); g.moveTo(i, H); g.lineTo(i + H * .62, 0); } g.stroke(); return new THREE.CanvasTexture(c);
}

// h: { S, me, cam, still, x, z }: x and z are where the visitor will stand. Resolves when it has been seen or skipped; h.l is where the camera was looking
export function play(h) {
  const { S, me, cam, still } = h; Sound.prime('rain', 'office', 'past', 'expected');
  const set = new THREE.Group(); S.scene.add(set); const win = (x, y, z, w, hh) => { const m = [0, 1].map(on => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), plateMat(pane(w, hh, on), { ink: on ? 0 : .3, glow: on ? .85 : .05 })); o.position.set(x, y + hh / 2, z); o.userData.noShade = true; set.add(o); return o; }); const f = on => { m[0].visible = !on; m[1].visible = !!on; }; f.off = () => { m[0].visible = m[1].visible = false; }; f(0); return f; };
  const up = {}, low = {}; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (4.6 + i * 3.4); up[s * (i + 1)] = win(x, Y + 6, -7.14, 1.4, 2.2); low[s * (i + 1)] = win(x, Y + 1.6, -7.14, 1.4, 3); } const fan = win(0, Y + 3.45, -7.42, 3.4, 1.7);
  const dead = [[5.4, 4.1, .5, .48, .62], [-5.4, 4.1, .5, .48, .62], [9, 3.6, 3.6, .42, .57], [-9, 3.6, 3.6, .42, .57]].map(([x, y, z, w, q]) => { const g = part(k => k.box(0, 0, 0, w, q, w, { c: 0x39413d, p: 0, ink: .2 }), x, y, z); set.add(g); return g; });
  const N = S.lights.map(l => l[3]), lamp = (i, v) => { dead[i].visible = !v; U.uL.value[i].w = N[i] * v; }; for (let i = 0; i < 4; i++) lamp(i, 0); U.uL.value[4].w = 0;
  const day = v => { U.uAmb.value = S.amb * mix(.62, 1, v); U.uKey.value = S.key * mix(.3, 1, v); }; day(0);
  const box = document.createElement('div'); box.id = 'film'; box.className = 'four'; box.innerHTML = '<p aria-live="polite"></p><button type="button">Skip</button>'; document.body.append(box); document.body.classList.add('film'); const cap = box.firstChild; h.l = new THREE.Vector3();
  const tall = () => cam.aspect < 1, look = (p, l, fov) => { cam.position.set(...p); h.l.set(...l); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(h.l); cam.updateMatrixWorld(); };
  me.group.visible = false; me.base = 'idleBack';
  const T = { front: 5.4, walk: 12.4, win: 16.6, home: 23.2, end: 26.2 }, SAY = [[.7, 5.2, 'rain', 'It is raining. It usually is, when somebody comes.'], [5.9, 12.2, 'office', 'There is an office at the end of this street. People go there to ask for the impossible.'], [13.2, 16.4, 'past', 'Most people walk straight past it.'], [21.2, 23.6, 'expected', 'You are expected.']];
  const W = T.win + .5, trail = [[0, up[-3], -11.4, 7.5], [.75, up[-2], -8, 7.5], [1.5, up[-1], -4.6, 7.5], [2.5, low[-1], -4.6, 4], [3.4, fan, 0, 4.4]], flick = (i, t) => still ? [[t, 1, i]] : [[t, 1, i], [t + .07, 0, i], [t + .2, 1, i], [t + .26, .3, i], [t + .36, 1, i]];
  const cues = [...SAY.map(s => [s[0], () => Sound.say(s[2])]), [0, () => Sound.swell(.35, 1)], ...flick(0, 2.3).map(([t, v, i], k) => [t, () => { lamp(i, v); if (v === 1) Sound.tick(null, k); }]), ...flick(1, 3.2).map(([t, v, i]) => [t, () => lamp(i, v)]), [4, () => lamp(2, 1)], [4.5, () => lamp(3, 1)],
    ...trail.map(([t, f], i) => [W + t, () => { f(1); if (i < 4) { for (let k = 0; k < 2; k++) setTimeout(() => h.run && Sound.step(1), k * 330); } else Sound.latch(); }]), ...trail.slice(0, 4).map(([, f], i) => [W + trail[i + 1][0] + .12, () => f(0)]), [T.win + 4.5, () => Sound.bell({ x: h.x, z: h.z - 9 })], [T.home, () => Sound.swell(1, 2.5)], ...[low[-1], low[1], up[-1], up[2], low[-2], up[1], low[3], up[-3], low[2], up[-2], up[3], low[-3], fan].map((f, i) => [T.home + .5 + i * .16, f.off]), // and then the whole building is awake
  ].map(q => ({ at: q[0], f: q[1] }));
  return new Promise(done => {
    let t = 0, said = null, over = 0;
    const finish = () => { if (over) return; over = 1; Sound.hush(); Sound.swell(1, 2); removeEventListener('keydown', key, true); h.run = null; document.body.classList.remove('film'); box.remove(); set.traverse(o => { o.geometry?.dispose(); o.material?.uniforms?.map?.value?.dispose?.(); }); set.removeFromParent(); day(1); S.lights.forEach((l, i) => { U.uL.value[i].w = l[3]; }); me.group.visible = true; me.group.position.set(h.x, S.floor(h.x, h.z), h.z); me.play('idleBack', { force: 1 }); done(); };
    const key = e => { if (/^(Escape|Enter| |e)$/i.test(e.key)) { e.stopPropagation(); e.preventDefault(); if (!e.repeat) finish(); } }; addEventListener('keydown', key, true); box.lastChild.onclick = finish;
    h.run = dt => {
      t += dt; if (t >= T.end) return finish(); for (const q of cues) if (!q.done && t >= q.at) { q.done = 1; q.f(); }
      const go = (a, b) => still ? .6 : ease((t - a) / (b - a)), run = (a, b) => still ? .6 : cl((t - a) / (b - a)), P = tall();
      // the visitor comes up the street, and stops where the visit begins
      const z = h.z + Math.max(0, T.walk + 4 - t) * 1.35, on = t > T.walk; me.group.visible = on; if (on) { me.group.position.set(h.x, 0, z); me.play(z > h.z + .01 ? 'walkBack' : 'idleBack'); me.tick(dt * (z > h.z + .01 ? .62 : 1)); }
      if (t < T.front) { const u = run(0, T.front); look([4.1 + u * .25, 3.5 + u * .1, 5 - u * .5], [5.4 - (P ? 0 : .7), 4.35, .5], P ? 44 : 34); }
      else if (t < T.walk) { const u = go(T.front, T.walk - .8); look([0, 1.7, (P ? 17 : 11) - u * .8], [0, mix(3.4, P ? 10 : 11.4, u), -6], P ? 62 : 46); }
      else if (t < T.win) { const u = run(T.walk, T.win); look([h.x + 1.5 - u * .2, .75, h.z + 7.6 - u * .5], [h.x + (P ? .2 : .9), 2.3, h.z - 4], P ? 50 : 40); }
      else if (t < T.home) { let i = trail.findIndex(q => W + q[0] > t); i = i < 0 ? trail.length : i; const a = trail[Math.max(0, i - 1)], b = trail[Math.min(trail.length - 1, i)], u = i && i < trail.length ? ease((t - W - a[0]) / (b[0] - a[0])) : 0, x = mix(a[2], b[2], u), y = mix(a[3], b[3], u), f = P ? 1 : .55; look(still ? [-3, 2.4, P ? 14 : 8] : [mix(-4.6, x, f) * (P ? .92 : .8), 2.4, P ? -.1 : 6.5], still ? [-4.6, 5, -7] : [mix(-4.6, x, f), mix(5.2, y, .8), -7], P ? still ? 66 : 60 : 44); }
      else { const u = go(T.home, T.end); day(u); look([h.x * mix(.6, .35, u), mix(1.5, 2, u), h.z + mix(7.4, 9.5, u)], [h.x * mix(.6, .35, u), mix(2.5, 3.1, u), h.z - 4], 44); box.style.setProperty('--bar', (1 - u) * (P ? 16 : 11.5) + '%'); box.lastChild.hidden = t > T.home + .6; }
      const l = SAY.find(s => t > s[0] && t < s[1]) || null; if (l !== said) { said = l; cap.classList.toggle('on', !!l); if (l) { cap.innerHTML = '<span></span>'; cap.firstChild.textContent = l[3]; } }
    };
  });
}
