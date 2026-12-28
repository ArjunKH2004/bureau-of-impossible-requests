// AnimatedFigure: a flat, illustrated person standing in a solid room.
// Plays frame sequences from a baked sheet, with per-frame holds, transitions, idle variation and a floor shadow.
import * as THREE from '../vendor/three.module.min.js';
import { spriteMat, shadeMat, U } from './engrave.js';
const UNIT = 2.3, BASE = 462, W = 320 / UNIT / 100, H = 480 / UNIT / 100, FOOT = (480 - BASE) / UNIT / 100;
let META = null; const cache = new Map();
export async function sheetMeta() { return META ||= await (await fetch('assets/sprites/sheets.json')).json(); }
const redrawn = new Map(); // sheets drawn on this machine from the visitor's own description
export function setSheet(id, tex) { redrawn.get(id)?.dispose(); tex ? redrawn.set(id, tex) : redrawn.delete(id); }
export async function loadSheet(id) { await sheetMeta(); if (redrawn.has(id)) return { tex: redrawn.get(id), meta: META[id] }; if (cache.has(id)) return cache.get(id); const p = new THREE.TextureLoader().loadAsync(`assets/sprites/${id}.webp`).then(t => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return { tex: t, meta: META[id] }; }); cache.set(id, p); return p; }
const small = matchMedia('(pointer:coarse)').matches; // a crowd at full size is more than a phone can hold
export const crowdKey = id => small ? id + '-half' : id;
export async function loadCrowd(id) { const k = crowdKey(id); if (k === id) return loadSheet(id); await sheetMeta(); if (!cache.has(k)) cache.set(k, new THREE.ImageLoader().loadAsync(`assets/sprites/${id}.webp`).then(im => { const cv = document.createElement('canvas'); cv.width = im.width / 2; cv.height = im.height / 2; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cv.width, cv.height); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return { tex: t, meta: META[id] }; })); return cache.get(k); }
export async function keepOnly(ids) { for (const [id, p] of [...cache]) if (!ids.includes(id)) { cache.delete(id); (await p).tex.dispose(); } }

export class Figure {
  constructor(sheet, o = {}) {
    this.meta = sheet.meta; this.o = o; this.group = new THREE.Group(); this.group.userData.noShade = true; const m = this.mat = spriteMat(sheet.tex); if (o.tint) m.uniforms.uTint.value.set(...o.tint);
    const g = new THREE.PlaneGeometry(W, H); g.translate(0, H / 2 - FOOT, 0); this.mesh = new THREE.Mesh(g, m); this.group.add(this.mesh);
    const s = new THREE.PlaneGeometry(W, H); this.sg = s; this.shade = new THREE.Mesh(s, shadeMat(sheet.tex, m.uniforms.uCell, m.uniforms.uFlip)); this.shade.frustumCulled = false; this.group.add(this.shade); this.cast(U.uKeyDir.value);
    this.flip = !!o.left; m.uniforms.uFlip.value = this.flip ? 1 : 0; this.t = Math.random(); this.wait = 1 + Math.random() * 5; this.blinkIn = 1 + Math.random() * 4; this.base = o.base || 'idle'; this.play(this.base); this.f = Math.random() * this.a.count | 0; this.draw();
  }
  cast(d) { const p = this.sg.attributes.position, k = 1.15, dx = -d.x * k, dz = -Math.abs(d.z) * k - .15, y = .012; const w = W / 2, f = FOOT / H; // sheared onto the floor; feet pinned
    p.setXYZ(0, -w + dx, y, dz); p.setXYZ(1, w + dx, y, dz); p.setXYZ(2, -w - dx * f, y, -dz * f); p.setXYZ(3, w - dx * f, y, -dz * f); p.needsUpdate = true; }
  has(n) { return !!this.meta.anims[n]; }
  play(n, o = {}) { if (!this.has(n)) n = 'idle'; if (this.name === n && !o.once && !o.force) return this; this.name = n; this.a = this.meta.anims[n]; this.f = 0; this.ft = 0; this.once = !!o.once; this.then = o.then; this.draw(); return this; }
  one(n) { return new Promise(r => this.play(n, { once: 1, force: 1, then: r })); } // play through, then resolve
  face(left) { if (left === this.flip || this.turning) return; if (this.has('turn')) { this.turning = 1; const b = this.name; this.play('turn', { once: 1, force: 1, then: () => { this.flip = left; this.mat.uniforms.uFlip.value = left ? 1 : 0; this.turning = 0; this.play(b, { force: 1 }); } }); } else { this.flip = left; this.mat.uniforms.uFlip.value = left ? 1 : 0; } }
  draw() { const i = this.a.start + this.f, c = this.meta.cols, r = this.meta.rows; if (i === this.li) return; this.li = i; this.mat.uniforms.uCell.value.set((i % c) / c, 1 - (Math.floor(i / c) + 1) / r, 1 / c, 1 / r); }
  tick(dt) {
    this.ft += dt; const hold = (this.a.dur?.[this.f] || 1) / this.a.fps * (1 + ((this.f * 7 + (this.o.seed || 0)) % 5 - 2) * .06);
    if (this.ft >= hold) { this.ft = 0; const last = this.f >= this.a.count - 1; if (this.a.hit !== undefined && this.f + 1 === this.a.hit) this.onhit?.();
      if (!last) this.f++; else if (this.once) { const th = this.then; this.once = false; this.then = null; if (this.a.hold) this.a = { ...this.a }; else this.play(this.base, { force: 1 }); th?.(); } else if (this.a.loop) { this.f = 0; if (this.name === 'walk' || this.name.startsWith('walk')) this.onstep?.(); } else if (!this.a.hold) this.play(this.base, { force: 1 }); if (this.name.startsWith('walk') && this.f === 4) this.onstep?.(); this.draw(); }
    if (this.name === 'idle' || this.name === 'idleSide') { this.blinkIn -= dt; if (this.blinkIn < 0) { this.blinkIn = 2 + Math.random() * 4.5; this.play(this.name === 'idle' ? 'blink' : 'blinkSide', { once: 1, then: null }); } }
    if (this.busy || !this.o.mix) return; // autonomous life
    this.wait -= dt; if (this.wait < 0 && !this.once) { const r = Math.random(); let a = 0, pick = 'idle'; for (const [n, p] of this.o.mix) { a += p; if (r < a) { pick = n; break; } } if (this.meta.anims[pick]?.loop) { this.base = pick; this.play(pick); this.wait = 4 + Math.random() * 9; } else { this.play(pick, { once: 1 }); this.wait = 2 + Math.random() * 5; } }
  }
  engage(on) { this.busy = on; if (on) { this.base = 'listen'; this.play('listen', { force: 1 }); } else { this.base = this.o.base || 'idle'; this.play(this.base, { force: 1 }); this.wait = 3; } }
}
