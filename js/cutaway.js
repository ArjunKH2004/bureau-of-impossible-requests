// Whatever stands between the camera and the visitor is printed faintly, at a quarter of its strength.
// On entering a room its merged geometry is divided into obstacles, one per solid footprint; each frame a sheaf of
// sightlines from the camera to the visitor decides which of them are in the way.
import * as THREE from '../vendor/three.module.min.js';
import { U } from './engrave.js';
export const GHOST = .25; // opacity of an obstacle in front of the visitor
const MARGIN = .75, SPAN = 7, box = new THREE.Box3(), v = new THREE.Vector3();
const touch = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];

export function divide(S) {
  // touching footprints make one piece of furniture, but never a chain running the length of a wall
  const F = []; for (const s of S.fixed) { let f = [...s]; for (let i = 0; i < F.length; i++) if (touch(F[i], f)) { const g = F[i], u = [Math.min(f[0], g[0]), Math.min(f[1], g[1]), Math.max(f[2], g[2]), Math.max(f[3], g[3])]; if (u[2] - u[0] > SPAN || u[3] - u[1] > SPAN / 2) continue; F.splice(i, 1); f = u; i = -1; } F.push(f); }
  const O = F.map(f => ({ f, op: 1, u: { value: 1 }, on: false, meshes: [], boxes: [], b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }));
  // an element belongs to the footprint that wholly contains it; floors, walls and long mouldings belong to none
  const owner = b => { if (b[4] < .02 || S.floor((b[0] + b[3]) / 2, (b[2] + b[5]) / 2) > b[4] - .05) return null; /* underfoot */ let best = null, bd = 1e9; for (const o of O) { const f = o.f; if (b[0] > f[0] - MARGIN && b[3] < f[2] + MARGIN && b[2] > f[1] - MARGIN && b[5] < f[3] + MARGIN) { const d = Math.hypot((b[0] + b[3] - f[0] - f[2]) / 2, (b[2] + b[5] - f[1] - f[3]) / 2); if (d < bd) { bd = d; best = o; } } } return best; };
  const take = (o, b) => { o.boxes.push(b); for (let i = 0; i < 3; i++) { o.b[i] = Math.min(o.b[i], b[i]); o.b[i + 3] = Math.max(o.b[i + 3], b[i + 3]); } };
  const own = (m, o) => { if (m.material.uniforms === U) { m.material = o.mats?.get(m.material) || (() => { const k = m.material, c = k.clone(); c.uniforms = { ...U, uOp: o.u }; (o.mats ||= new Map()).set(k, c); return c; })(); } else if (m.material.uniforms) m.material.uniforms.uOp = o.u; o.meshes.push(m); };
  S.scene.updateMatrixWorld(true); const all = []; S.scene.traverse(m => { if (m.isMesh && m.material.uniforms && !m.material.uniforms.uCell) all.push(m); });
  for (const m of all) {
    box.setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld); const whole = [...box.min.toArray(), ...box.max.toArray()], o = owner(whole);
    if (o) { own(m, o); take(o, whole); continue; }
    const P = m.geometry.userData.pieces; if (!P || m.parent !== S.scene || m.position.lengthSq()) continue;
    const src = m.geometry.index.array, keep = [], parts = new Map(); for (const [i0, i1, b] of P) { const q = owner(b); let L = keep; if (q) { L = parts.get(q); if (!L) parts.set(q, L = []); take(q, b); } for (let i = i0; i < i1; i++) L.push(src[i]); }
    if (!parts.size) continue; for (const [q, L] of parts) { const g = new THREE.BufferGeometry(); for (const k in m.geometry.attributes) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(L); const n = new THREE.Mesh(g, m.material); n.frustumCulled = false; own(n, q); S.scene.add(n); }
    m.geometry.setIndex(keep); }
  S.veil = O.filter(o => o.meshes.length); for (const n of S.npcs) S.veil.push({ n, op: 1, u: n.fig.mat.uniforms.uOp = { value: 1 }, meshes: [n.fig.mesh], boxes: [] });
}
const cuts = (a, b, d) => { let t0 = 0, t1 = 1; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (a[i] < b[i] || a[i] > b[i + 3]) return false; continue; } let p = (b[i] - a[i]) / d[i], q = (b[i + 3] - a[i]) / d[i]; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return false; } return true; };
// returns the obstacles that are currently less than solid
export function veil(S, cam, x, y, z, dt, active) {
  const R = [], a = cam.position.toArray(); v.set(1, 0, 0).applyQuaternion(cam.quaternion); for (const h of [.2, .6, 1, 1.4, 1.75]) for (const s of [-.2, 0, .2]) R.push([x + v.x * s - a[0], y + h - a[1], z + .02 - a[2]]);
  const out = []; for (const o of S.veil || []) { let n = 0; if (active) { if (o.n) { const p = o.n.fig.group.position; o.b = [p.x - .3, p.y, p.z - .01, p.x + .3, p.y + 1.8, p.z + .01]; if (!o.n.hidden && p.z < z + .1) o.b = null; } if (o.b && !(o.n?.hidden)) for (const d of R) if (cuts(a, o.b, d) && (o.n || o.boxes.some(b => cuts(a, b, d)))) n++; }
    o.on = o.on ? n > 0 : n > 2; const to = o.on ? GHOST : 1; o.op += (to - o.op) * (1 - Math.exp(-dt * 11)); if (Math.abs(o.op - to) < .01) o.op = to; o.u.value = o.op; if (o.op < 1) out.push(o); }
  return out;
}
