// OTHER VISITORS. Whoever has the page open walks the same rooms (claude.ai "room"), and anyone may leave one pinned
// note behind (claude.ai "db"). Hosted elsewhere, cloud.js offers the same from server/. Nobody types to anybody: people are known by queue number, and every word is chosen
// from the lists below, so only small whole numbers travel. Without the service the building is simply quiet.
import { P } from './settings.js';
import * as THREE from '../vendor/three.module.min.js';
import { use as cloud } from './cloud.js';
import * as Look from './look.js';
import { Figure, loadSheet, sheetMeta, sheetURL } from './figure.js';
export const SAY = ['Hello.', 'Follow me.', 'Look at this.', 'Did you see that?', 'Good luck with your form.', 'Thank you.'];
export const ABOUT = ['The tall clock', 'The old photograph', 'Mrs Thrane', 'The free-standing door', 'The printing engine', 'The quiet person on the stairs', 'My request', 'The rain'];
export const THINK = ['is worth a second look.', 'was kinder than I expected.', 'made me laugh.', 'made me miss somebody.', 'is not what it says it is.', 'is waiting for you.'];
export const WAVE = SAY.length, STAMP = WAVE + 1; // two things that are done rather than said; server/ knows how many there are
const PUBLIC = ['street', 'reception', 'temporal', 'emotional', 'alternate', 'records', 'room4', 'canteen'], MAX = 8; // figures drawn at once
const int = (n, L) => Number.isInteger(n) && n >= 0 && n < L, num = q => /^\d{4}$/.test(q) ? q : '', here = id => PUBLIC.includes(id) ? id : null;
export const title = q => num(q) ? 'Visitor no. ' + q : 'A visitor without a number';
// another visitor's sheet: their own description, drawn at half size, a little at a time
const drawn = new Map(); let line = Promise.resolve();
function sheetFor(look) {
  const key = Object.values(look).join(); if (drawn.has(key)) { const p = drawn.get(key); drawn.delete(key); drawn.set(key, p); return p; }
  const p = line = line.catch(() => { }).then(async () => { const F = Look.frames(look), c = document.createElement('canvas'), one = document.createElement('canvas'); c.width = 1280; c.height = Math.ceil(F.list.length / 8) * 240; one.width = 320; one.height = 480; const x = c.getContext('2d'), y = one.getContext('2d'); x.imageSmoothingQuality = 'high'; for (let i = 0; i < F.list.length; i++) { y.clearRect(0, 0, 320, 480); Look.draw(F, i, y); x.drawImage(one, i % 8 * 160, (i / 8 | 0) * 240, 160, 240); await new Promise(r => setTimeout(r, 12)); } return { tex: Look.texture(c), meta: (await sheetMeta()).visitor }; });
  drawn.set(key, p); return p;
}
// until that is ready they wear the Bureau's standard overcoat, so that nobody is ever here and unseen
let coat = null; const plain = () => coat ||= Promise.all([new THREE.TextureLoader().loadAsync(sheetURL('visitor')), sheetMeta()]).then(([t, m]) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return { tex: t, meta: m.visitor }; }).catch(e => { coat = null; throw e; });
const trim = used => { for (const [k, p] of drawn) { if (drawn.size <= MAX + 4) break; if (!used.has(k)) { drawn.delete(k); p.then(s => s.tex.dispose(), () => { }); } } };

export class Others {
  constructor(h) { this.h = h; this.live = new Map(); this.notes = []; this.count = 0; this.sent = {}; this.t = 0; this.n = 0; this.open(); }
  async open() {
    const use = n => Promise.resolve(window.claude?.use ? window.claude.use(n) : cloud(n)).catch(() => null);
    use('room').then(r => { if (!r) { this.none = 1; return this.census([]); } this.room = r; r.onPeers(c => this.census(c.peers), () => { this.room = null; this.none = 1; this.census([]); }); });
    const [db, user] = await Promise.all([use('db'), use('user')]); if (!db) return; this.db = db;
    /* the root is locked to the owner, so can('data.write') says nothing about notes/{self}: try, and let the write decide */ this.id = !user ? null : await user.id().catch(() => null);
    db.collection('notes').onSnapshot(s => { this.notes = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(n => int(n.a, ABOUT.length) && int(n.b, THINK.length)).sort((a, b) => (+b.t || 0) - (+a.t || 0)); }, () => { });
  }
  get state() { return !this.shown || this.none ? '' : !this.room || this.room.up === false ? 'Looking for other visitors…' : 'No other visitors just now'; }
  get shown() { return P.meet; }
  census(peers) { // who is in the building, told apart by document so that a second tab is a second visitor
    const seen = new Set(), was = this.count; for (const p of peers) { if (p.sameTab || p.kind !== 'viewer' || !p.presence || p.presence.on !== 1) continue; seen.add(p.peer); let o = this.live.get(p.peer); if (!o) this.live.set(p.peer, o = { id: p.peer, say: null }); o.p = p.presence; }
    for (const [k, o] of this.live) if (!seen.has(k)) { this.remove(o); this.live.delete(k); } this.count = this.live.size; if (this.shown && this.count > was && was === 0) this.h.note('You are not the only visitor today.'); this.h.tally(this.shown ? this.count : 0);
  }
  remove(o) { if (o.fig) { o.fig.group.removeFromParent(); o.fig.mesh.geometry.dispose(); o.fig.sg.dispose(); o.S.veil = o.S.veil.filter(v => v !== o.v); } o.fig = o.v = o.S = null; o.bub?.remove(); o.bub = null; }
  things() { return [...this.live.values()].filter(o => o.fig).map(o => o.item); }
  say(i, to) { this.n = this.n % 1e6 + 1; this.put({ w: [i, this.n, to || ''] }); }
  put(patch) { this.room?.presence(patch).catch(() => { }); }
  // called every frame with the visitor's own position
  tick(dt, S, me, started) {
    if (!this.room) return; if ((this.t -= dt) < 0) { this.t = .15; const s = this.h.save(), m = started && this.shown ? { on: 1, r: here(S.id), x: +me.x.toFixed(2), z: +me.z.toFixed(2), d: me.d, f: me.f ? 1 : 0, s: me.s | 0, q: num(s.queue), l: Object.values(Look.clean(s.look)) } : { on: 0 }; if (m.on !== this.sent.on) this.sent = {}; /* arriving: say everything */ const diff = {}; for (const k in m) if (JSON.stringify(m[k]) !== JSON.stringify(this.sent[k])) diff[k] = m[k]; if (Object.keys(diff).length) { Object.assign(this.sent, diff); this.put(diff); } }
    const near = [...this.live.values()].filter(o => this.shown && started && here(S.id) && o.p.r === S.id && Number.isFinite(o.p.x) && Number.isFinite(o.p.z)).map(o => { const b = S.bounds; o.x1 = Math.max(b[0], Math.min(b[2], o.p.x)); o.z1 = Math.max(b[1], Math.min(b[3], o.p.z)); /* two people on one spot: draw them side by side */ const g = .62 - Math.hypot(o.x1 - me.x, (o.z1 - me.z) * 1.4); if (g > 0 && o.p.s !== 1 && !me.s) { const k = o.x1 + g < b[2] && (o.x1 >= me.x || o.x1 - g < b[0]) ? 1 : -1; o.x1 += k * g; } return o; }).sort((a, b) => Math.hypot(a.x1 - me.x, a.z1 - me.z) - Math.hypot(b.x1 - me.x, b.z1 - me.z)).slice(0, MAX), keep = new Set(near);
    for (const o of this.live.values()) if (o.fig && (!keep.has(o) || o.S !== S)) this.remove(o); for (const o of near) this.step(o, dt, S);
  }
  step(o, dt, S) {
    const look = Look.clean(Object.fromEntries(Object.keys(Look.DEFAULT).map((k, i) => [k, Array.isArray(o.p.l) ? o.p.l[i] : 0]))), key = Object.values(look).join();
    if (o.fig && o.key !== key && o.key !== 'plain') this.remove(o);
    const here = () => this.h.scene() === S && this.live.get(o.id) === o && o.p.r === S.id;
    if (o.key !== key || !o.fig) { if (o.wait !== key) { o.wait = key; sheetFor(look).then(sh => { if (o.wait === key) o.wait = null; if (here() && !(o.fig && o.key === key)) this.dress(o, sh, key, S); }, () => { setTimeout(() => { if (o.wait === key) o.wait = null; }, 3000); }); }
      if (!o.fig && !o.early) { o.early = 1; plain().then(sh => { o.early = 0; if (here() && !o.fig) this.dress(o, sh, 'plain', S); }, () => { setTimeout(() => o.early = 0, 3000); }); } if (!o.fig) return; }
    const f = o.fig, dx = o.x1 - o.x, dz = o.z1 - o.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-dt * 9); if (d > 5) { o.x = o.x1; o.z = o.z1; } else { o.x += dx * k; o.z += dz * k; }
    const dir = ['f', 's', 'b'].includes(o.p.d) ? o.p.d : 'f'; f.flip = o.p.f === 1; f.mat.uniforms.uFlip.value = f.flip ? 1 : 0; const w = o.p.w; if (Array.isArray(w) && w[1] !== o.w) { o.w = w[1]; const to = w[2] && w[2] === this.self(); if (w[0] === WAVE) { if (o.p.s !== 1) f.play('wave', { force: 1 }); o.busy = 1.9; if (to) this.h.waved(o); } else if (w[0] === STAMP) { f.play('reach', { once: 1, force: 1 }); o.busy = 1.4; if (to) this.h.stamped(o); } else if (int(w[0], SAY.length)) { this.bubble(o, SAY[w[0]]); f.play('reach', { once: 1, force: 1 }); o.busy = 1.4; if (to) this.h.greeted(o); } }
    /* a diagonal is not sent, it is seen */ if (d > .09) o.tilt = Math.abs(dx) > Math.abs(dz) * .36; const t = o.tilt && dir !== 's' ? 'Tilt' : ''; const rest = o.p.s === 1 ? 'sit' : o.p.s === 2 ? 'crouch' : dir === 's' ? 'idleSide' : (dir === 'b' ? 'idleBack' : 'idle') + t; if (d > .09) { o.busy = 0; f.play(dir === 's' ? 'walk' : (dir === 'b' ? 'walkBack' : 'walkFront') + t); } else if ((o.busy = Math.max(0, (o.busy || 0) - dt)) === 0 && !/^blink/.test(f.name)) f.play(rest); f.base = rest;
    f.group.position.set(o.x, S.floor(o.x, o.z), o.z); f.tick(dt); if (o.bub) this.h.place(o.bub, o.x, f.group.position.y + 2.05, o.z, o);
  }
  dress(o, sh, key, S) { // put a figure in the room; if they were already standing here, it takes the same place
    const was = o.fig && o.S === S; if (o.fig) this.remove(o); o.fig = new Figure(sh, {}); o.S = S; o.key = key; if (!was) { o.x = o.x1; o.z = o.z1; o.w = o.p.w?.[1]; }
    o.v = { n: { fig: o.fig }, op: 1, u: o.fig.mat.uniforms.uOp = { value: 1 }, meshes: [o.fig.mesh], boxes: [] }; S.veil.push(o.v); S.scene.add(o.fig.group);
    o.item = { peer: o, r: 1.5, get x() { return o.x; }, get z() { return o.z; }, get y() { return S.floor(o.x, o.z) + 1.95; }, label: () => 'Greet ' + title(o.p.q).replace(/^V|^A/, c => c.toLowerCase()), act: G => G.greet(o) }; trim(new Set([...this.live.values()].map(q => q.key)));
  }
  self() { return this.room?.peers().find(p => p.sameTab)?.peer; }
  bubble(o, text) { o.bub?.remove(); const b = o.bub = document.createElement('div'); b.className = 'bub paper'; b.textContent = text; document.body.append(b); setTimeout(() => { b.remove(); if (o.bub === b) o.bub = null; }, 4200); }
  // ---- the noticeboard
  text(n) { return `${ABOUT[n.a]} ${THINK[n.b]}`; }
  get mine() { return this.id && this.notes.find(n => n.id === this.id); }
  pin(a, b, q) { return this.db.doc('notes/' + this.id).set({ a, b, q: num(q), t: Date.now() }); }
}
