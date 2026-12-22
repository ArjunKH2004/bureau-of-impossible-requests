// THE ILLUSTRATOR. Draws engraved characters, one frame at a time, from a posed 3D skeleton.
// Every frame is a complete redraw (contour, wash, cross-contour hatching), never a transformed bitmap.
// Body space: a = lateral, y = up, b = forward (units ~ cm). yaw 0 faces the viewer, 90 faces screen right.
export const CELL_W = 320, CELL_H = 480, UNIT = 2.3, BASE = 462;
const INK = '#241a17', SS = 2, PAPER = '#eadfc6';
const { sin, cos, PI, abs, max, min, hypot, sqrt, floor } = Math;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => max(a, min(b, x));
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jit = k => (rnd() - .5) * k;

export class Illustrator {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.width = CELL_W * SS; this.cv.height = CELL_H * SS;
    this.g = this.cv.getContext('2d');
  }
  // ---- low level pen -------------------------------------------------
  smooth(pts, closed) {
    const g = this.g, n = pts.length; g.beginPath();
    if (closed) {
      const m = (i) => { const p = pts[i % n], q = pts[(i + 1) % n]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
      const s = m(n - 1); g.moveTo(s[0], s[1]);
      for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
      g.closePath();
    } else {
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      g.lineTo(pts[n - 1][0], pts[n - 1][1]);
    }
  }
  // swelling line, like a burin: thin at both ends unless flat
  pen(pts, w = 1, flat = 0, col = INK) {
    const g = this.g; g.strokeStyle = col; g.lineCap = 'round';
    const d = []; // resample
    for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], k = max(1, floor(hypot(q[0] - p[0], q[1] - p[1]) / 2.2)); for (let j = 0; j < k; j++) d.push([lerp(p[0], q[0], j / k), lerp(p[1], q[1], j / k)]); }
    d.push(pts[pts.length - 1]);
    const n = d.length, ph = rnd() * 9;
    for (let i = 0; i < n - 1; i++) {
      const t = i / max(1, n - 1), s = flat ? 1 : .35 + .65 * sin(PI * t);
      g.lineWidth = w * s * (1 + .22 * sin(i * .35 + ph)); g.beginPath(); g.moveTo(d[i][0], d[i][1]); g.lineTo(d[i + 1][0], d[i + 1][1]); g.stroke();
    }
  }
  curve(pts) { // catmull-rom to polyline
    const o = [], n = pts.length; for (let i = 0; i < n - 1; i++) { const p0 = pts[max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[min(n - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3))); } } o.push(pts[n - 1]); return o;
  }
  poly(pts, fill, w = 1.5, o = {}) { // washed, shaded, outlined polygon (already dense)
    const g = this.g; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (o.hatch) { g.save(); g.clip(); this.hatch(pts, o.hatch); g.restore(); }
    if (w) this.pen([...pts, pts[0]], w, 1);
  }
  // straight hatching in a clipped region; width follows shade(u,v), u,v = 0..1 in the bbox
  hatch(pts, { ang = -.7, gap = 2.3, w = .8, shade = (u) => u, col }) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = hypot(x1 - x0, y1 - y0) / 2 + 2, c = cos(ang), s = sin(ang), g = this.g;
    g.strokeStyle = col || INK; g.lineCap = 'butt';
    for (let k = -R; k < R; k += gap) {
      const kk = k + jit(gap * .3); let prev = null;
      for (let t = -R; t <= R; t += 2.4) {
        const x = cx + c * t - s * kk, y = cy + s * t + c * kk + sin(t * .06 + k) * .25, u = (x - x0) / (x1 - x0 || 1), v = (y - y0) / (y1 - y0 || 1);
        const q = (u < -.05 || u > 1.05 || v < -.05 || v > 1.05) ? 0 : shade(clamp(u), clamp(v));
        if (prev && q > .12) { g.lineWidth = w * min(1.35, q * 1.25); g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(x, y); g.stroke(); }
        prev = [x, y];
      }
    }
  }
  // ---- projection ------------------------------------------------------
  P(a, y, b, yaw = this.yaw) { return [CELL_W / 2 + (a * cos(yaw) + b * sin(yaw) + this.lean * (y / 100)) * UNIT, BASE - y * UNIT, b * cos(yaw) - a * sin(yaw)]; }
  // ring at param t of a turned surface
  ring(R, t) {
    const n = R.length - 1, f = clamp(t) * n, i = min(n - 1, floor(f)), u = f - i, p = R[max(0, i - 1)], q = R[i], r = R[i + 1], s = R[min(n, i + 2)];
    return [0, 1, 2, 3].map(k => .5 * (2 * (q[k] || 0) + ((r[k] || 0) - (p[k] || 0)) * u + (2 * (p[k] || 0) - 5 * (q[k] || 0) + 4 * (r[k] || 0) - (s[k] || 0)) * u * u + (3 * (q[k] || 0) - (p[k] || 0) - 3 * (r[k] || 0) + (s[k] || 0)) * u * u * u));
  }
  // screen point on surface: az = body azimuth (0 front)
  on(S, az, t, k = 1) { const [y, wa, wb, cb] = this.ring(S.R, t), a = wa * sin(az) * k, b = wb * cos(az) * k + (cb || 0); const p = this.P((S.a || 0) + a, y + (S.y || 0), b + (S.b || 0), S.yaw); p[1] += cos(az - S.yaw) * (S.sag ?? .12) * wa * UNIT; p[3] = cos(az + S.yaw); return p; }
  // silhouette-relative: phi -90..90 across the visible face
  face(S, phi, t) { return this.on(S, phi - S.yaw, t); }
  sil(S, t0 = 0, t1 = 1, n = 26) { const L = [], R = []; for (let i = 0; i <= n; i++) { const t = lerp(t0, t1, i / n); L.push(this.face(S, -PI / 2, t)); R.push(this.face(S, PI / 2, t)); } const bot = []; for (let k = 1; k < 10; k++) bot.push(this.face(S, lerp(PI / 2, -PI / 2, k / 10), t0)); const top = []; for (let k = 1; k < 10; k++) top.push(this.face(S, lerp(-PI / 2, PI / 2, k / 10), t1)); return [...L, ...top, ...R.reverse(), ...bot]; }
  // a full turned form: wash, cross-contour hatch, contour
  turned(S, fill, o = {}) {
    const g = this.g, { t0 = 0, t1 = 1, w = 1.7, gap = 2.6, dark = 0, lw = .85, vert = 0 } = o;
    const pts = o.pts || this.sil(S, t0, t1);
    g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill(); g.clip();
    const yb = this.ring(S.R, 0)[0], yt = this.ring(S.R, 1)[0], H = abs(yt - yb) * UNIT, n = max(4, floor(H / gap));
    g.lineCap = 'butt'; g.strokeStyle = o.ink || INK;
    const shade = (phi, t) => { let s = clamp(sin(phi) * .75 + .22 + dark); if (phi > 1.32) s *= .55; if (phi < -1.25) s = max(s, .38); if (o.folds) s += o.folds(phi - S.yaw, t); return clamp(s); };
    if (vert) for (let i = 0; i < vert; i++) { const phi = lerp(-1.5, 1.5, (i + .5) / vert) + jit(.02); let pv = null; for (let k = 0; k <= 30; k++) { const t = k / 30, p = this.face(S, phi, t), s = shade(phi, t); if (pv && s > .14) { g.lineWidth = lw * s * 1.3; g.beginPath(); g.moveTo(pv[0], pv[1]); g.lineTo(p[0], p[1]); g.stroke(); } pv = p; } }
    else for (let i = 0; i < n; i++) { const t = (i + .5 + jit(.25)) / n; let pv = null; for (let k = 0; k <= 22; k++) { const phi = lerp(-PI / 2, PI / 2, k / 22), p = this.face(S, phi, t), s = shade(phi, t); if (pv && s > .16) { g.lineWidth = lw * s * 1.3; g.beginPath(); g.moveTo(pv[0], pv[1]); g.lineTo(p[0], p[1]); g.stroke(); } pv = p; } }
    // second, crossing set in the deep shade
    this.hatch(pts, { ang: o.ang ?? .95, gap: gap * 1.25, w: lw * .85, shade: (u) => clamp((u - .62 + dark) * 2.4) });
    if (o.detail) o.detail(S);
    g.restore();
    if (w) { this.pen([...pts, pts[0]], w, 1); }
  }
  line(S, pts, w = 1.2, o = 0) { // pts [az,t] on a surface; drawn only where visible
    let run = []; const flush = () => { if (run.length > 1) this.pen(this.curve(run), w, o); run = []; };
    for (const [az, t] of pts) { const p = this.on(S, az, t); if (p[3] > .02) run.push(p); else flush(); } flush();
  }
  patch(S, pts, fill, w = 1.2, o = {}) { const q = pts.map(([az, t]) => this.on(S, clamp(az + S.yaw, -PI / 2, PI / 2) - S.yaw, t, o.k || 1)); if (!pts.some(([az]) => cos(az + S.yaw) > .05)) return; this.poly(o.raw ? q : this.curve([...q, q[0]]), fill, w, o); }
  // tapered tube through points
  tube(P, r, fill, o = {}) {
    const L = [], R = [], c = P.length > 2 ? this.curve(P) : P, n = c.length;
    for (let i = 0; i < n; i++) { const p = c[max(0, i - 1)], q = c[min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1, t = i / (n - 1) * (r.length - 1), k = min(r.length - 2, floor(t)), rr = lerp(r[k], r[k + 1], t - k) * UNIT; L.push([c[i][0] - dy / l * rr, c[i][1] + dx / l * rr]); R.push([c[i][0] + dy / l * rr, c[i][1] - dx / l * rr]); }
    const pts = [...L, ...R.reverse()]; const g = this.g;
    g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill();
    if (o.cap) { const e = c[0]; g.beginPath(); g.arc(e[0], e[1], r[0] * UNIT, 0, 7); g.fill(); }
    g.clip(); const m = L.length; g.strokeStyle = INK; g.lineCap = 'butt';
    if (!o.bare) for (let i = 0; i < m - 1; i += 1) { // rings of hatching round the limb
      const steps = max(1, floor(hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 2.7)); const Rr = [...R].reverse();
      for (let s = 0; s < steps; s++) { const f = s / steps, a = [lerp(L[i][0], L[i + 1][0], f), lerp(L[i][1], L[i + 1][1], f)], b = [lerp(Rr[i][0], Rr[i + 1][0], f), lerp(Rr[i][1], Rr[i + 1][1], f)]; const [lo, hi] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a]; const k0 = (o.dark ? .1 : .42) + jit(.16); g.lineWidth = .85; g.beginPath(); g.moveTo(lerp(lo[0], hi[0], k0), lerp(lo[1], hi[1], k0)); g.lineTo(hi[0], hi[1]); g.stroke(); }
    }
    g.restore(); const w = o.w ?? 1.6; this.pen(pts.slice(0, m), w, 1); this.pen(pts.slice(m), w, 1); if (!o.open) this.pen([pts[m - 1], pts[m]], w * .8, 1);
  }
  ik(s, h, l1, l2, hint) { // body space two-bone
    let d = [h[0] - s[0], h[1] - s[1], h[2] - s[2]], L = hypot(...d), M = (l1 + l2) * .995; if (L > M) { d = d.map(v => v * M / L); h = [s[0] + d[0], s[1] + d[1], s[2] + d[2]]; L = M; }
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = sqrt(max(0, l1 * l1 - x * x)), u = d.map(v => v / L), dt = u[0] * hint[0] + u[1] * hint[1] + u[2] * hint[2]; let q = hint.map((v, i) => v - u[i] * dt); const ql = hypot(...q) || 1; q = q.map(v => v / ql);
    return [[0, 1, 2].map(i => s[i] + u[i] * x + q[i] * y), h];
  }
  hand(p, from, kind, skin, sc = 1) {
    const g = this.g, a = Math.atan2(p[1] - from[1], p[0] - from[0]), u = UNIT * sc, fs = kind === 'point' ? [[0, 8.5], [.5, 4], [.85, 3.6]] : kind === 'open' ? [[-.85, 6.5], [-.38, 8], [0, 8.4], [.38, 7.6], [1.15, 5.4]] : kind === 'hold' ? [[-.5, 4.6], [-.1, 5], [.3, 4.6], [1.1, 4]] : [[-.25, 6.2], [.05, 6.8], [.35, 6], [.95, 4.2]];
    const c = [p[0] + cos(a) * 2.2 * u, p[1] + sin(a) * 2.2 * u];
    const draw = (w, col) => { g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; for (const [d, l] of fs) { g.lineWidth = 2.1 * u + w; const bend = kind === 'hold' || kind === 'rest' ? .5 : .1; g.beginPath(); g.moveTo(c[0], c[1]); g.quadraticCurveTo(c[0] + cos(a + d) * l * .6 * u, c[1] + sin(a + d) * l * .6 * u, c[0] + cos(a + d + bend) * l * u, c[1] + sin(a + d + bend) * l * u); g.stroke(); } g.beginPath(); g.ellipse(c[0], c[1], 3.6 * u + w / 2, 3 * u + w / 2, a, 0, 7); g.fill(); };
    draw(2.6, INK); draw(0, skin);
    for (const [d, l] of fs.slice(0, 3)) this.pen([[c[0] + cos(a + d + .16) * 2.8 * u, c[1] + sin(a + d + .16) * 2.8 * u], [c[0] + cos(a + d + .16) * l * .8 * u, c[1] + sin(a + d + .16) * l * .8 * u]], .8);
  }
  begin(yaw, lean, s) { seed = s * 7919 + 13; this.yaw = yaw; this.lean = lean; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(SS, 0, 0, SS, 0, 0); }
  // cut-out margin of bare paper round the figure, then downsample into the sheet
  finish(dst, x, y, halo = 2.6) {
    const t = this.t || (this.t = document.createElement('canvas')); t.width = this.cv.width; t.height = this.cv.height; const c = t.getContext('2d'); c.clearRect(0, 0, t.width, t.height);
    for (let i = 0; i < 20; i++) c.drawImage(this.cv, cos(i / 20 * 2 * PI) * halo * SS, sin(i / 20 * 2 * PI) * halo * SS);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = PAPER; c.fillRect(0, 0, t.width, t.height); c.globalCompositeOperation = 'source-over'; c.drawImage(this.cv, 0, 0);
    dst.imageSmoothingQuality = 'high'; dst.save(); dst.beginPath(); dst.rect(x, y, CELL_W, CELL_H); dst.clip(); dst.drawImage(t, x, y, CELL_W, CELL_H); dst.restore();
  }
}
export { lerp, clamp, INK, PAPER };
