// Draws one character (a spec from cast.js) in one pose.
import { Illustrator, UNIT, INK, lerp, clamp, CELL_W } from './rig.js';
const { sin, cos, PI, abs, max, min, hypot } = Math, D = PI / 180;
export const REST = { yaw: 24, lean: 0, breath: 0, head: 0, nod: 0, tilt: 0, open: 1, gx: 0, gy: 0, brow: 0, frown: 0, mouth: 'shut', hr: null, hl: null, fr: [0, 0], fl: [0, 0], kr: 'rest', kl: 'rest', bob: 0 };

export function drawFigure(I, C, pose, seed) {
  const p = { ...REST, ...pose }, yaw = p.yaw * D, g = I.g;
  I.begin(yaw, p.lean + (C.stoop || 0) * sin(yaw), seed);
  const by = p.bob + p.breath * .9, sh = C.sh, br = p.breath;
  // torso as a turned form; ring = [y, half width, half depth, forward offset]
  const T = { R: C.body.map(([y, a, b, c], i, A) => { const k = i / (A.length - 1); return [y + (i ? by * k : 0), a * (1 + br * .012 * k), b * (1 + br * .03 * k), (c || 0)]; }), yaw, sag: C.sag ?? .12 };
  const flare = (p.fr[0] - p.fl[0]) * .1 * (C.skirt ? 1 : .55); T.R[0] = [T.R[0][0], T.R[0][1] + abs(flare) * .3, T.R[0][2] + abs(flare) * .9, T.R[0][3]];
  if (p.sit) { const up = C.body.filter(r => r[0] > C.legY + 12).map(([y, a, b, c]) => [y + by, a, b, c || 0]), h = C.legY + p.bob; T.R = [...(C.skirt || C.long ? [[5, 17, 11, 25], [h * .6, 17, 12, 23]] : []), [h - 7, 17, 20, 11], [h + 5, 18, 20, 9], [h + 13, 16.5, 13.5, 2], ...up]; }
  // ---- legs
  const leg = s => {
    const f = s > 0 ? p.fl : p.fr, hip = [s * C.hip, C.legY + p.bob, 0], ft = [s * (C.stance ?? 6.5), 5 + f[1], f[0]];
    const [kn, an] = I.ik(hip, ft, (C.legY - 3.5) * .5, (C.legY - 3.5) * .5, [s * .15, 0, 1]);
    const pts = [hip, kn, an].map(q => I.P(...q));
    if (!C.skirt && !C.long) I.tube(pts, [C.legW, C.legW * .9, C.legW * .72], C.trouser, { dark: 1 });
    if (C.ankle) { const q = I.P(an[0], an[1] + 5, an[2]); I.tube([q, I.P(an[0], an[1] - 1, an[2])], [C.legW * .62, C.legW * .6], C.ankle, { w: 1.2 }); }
    const pitch = f[1] > 1 ? -f[1] * .45 : 0, heel = I.P(an[0], 3.2 + f[1] - pitch * .4, an[2] - 4), toe = I.P(an[0] + s * 1.5, 2.6 + f[1] + pitch * .7, an[2] + 11);
    toe[1] += (1 - abs(sin(yaw))) * (cos(yaw) > 0 ? 5 : -2); shoe(I, heel, toe, C.shoe || '#3a2c27');
  };
  const near = sin(yaw) >= 0 ? -1 : 1;
  { leg(-near); leg(near); }
  // ---- arms
  const arm = s => {
    const S = [s * C.shW, C.shY + by, 0], h = (s > 0 ? p.hl : p.hr) || [s * (C.shW + 4.5), C.shY - C.arm * 1.86 + by, 3 + (s > 0 ? -1 : 1) * 0];
    const H = [h[0], h[1] + (p.hl || p.hr ? br * .4 : 0), h[2]], [e, w] = I.ik(S, H, C.arm, C.arm, [s * .5, -.9, -.5]);
    const pts = [S, e, w].map(q => I.P(...q)), kind = s > 0 ? p.kl : p.kr;
    const z = (I.P(...e)[2] + I.P(...w)[2] * 2) / 3;
    // the shoulder on the far side belongs behind the chest, wherever the hand has got to; then only the forearm comes round in front
    const tuck = s * sin(yaw) > -.12, rr = C.slim ? [C.slW * .95, C.slW * .85, C.slW * .7] : [C.slW * (C.puff || 1), C.slW * .92, C.slW * .98], col = C.sleeve || C.coat;
    const round = () => { const q = pts[0], d = Math.atan2(pts[1][1] - q[1], pts[1][0] - q[0]), o = q[0] < I.P(0, S[1], 0)[0] ? 1 : -1, L = []; for (let i = 0; i <= 12; i++) { const a = d + o * (PI / 2 + i / 12 * PI * .62); L.push([q[0] + cos(a) * rr[0] * UNIT, q[1] + sin(a) * rr[0] * UNIT]); } I.pen(L, 1.6, 1); };
    const out = Math.sign(pts[0][0] - I.P(0, S[1], 0)[0]) || s, edge = y => { let m = -1e9; for (const q of I.sil(T)) if (abs(q[1] - y) < 7) m = max(m, q[0] * out); return m * out; }, held = s > 0 ? p.pl : p.pr, clear = tuck && s * H[0] > C.shW + 1 && !(held && !PROPS[held].behind) && (pts[2][0] - edge(pts[2][1])) * out > -5; // clear: the whole arm hangs beside the body
    return { z: clear ? -1 : z, tuck, upper: () => { I.tube(pts, rr, col, { cap: 1 }); round(); }, draw: part => {
      const prop = s > 0 ? p.pl : p.pr; if (prop && PROPS[prop].behind) PROPS[prop].draw(I, pts[2], C, p, s);
      if (kind !== 'none') I.hand(pts[2], pts[1], kind, C.skin, C.handS || 1, s);
      if (part) { const g = I.g, L = I.sil(T), e2 = [edge(pts[1][1]) - out * 2, pts[1][1]], m = [lerp(e2[0], pts[2][0], .5), lerp(e2[1], pts[2][1], .5) + 2]; // in from the edge of the body, never out of the middle of it
        g.save(); g.beginPath(); L.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.clip(); I.tube([[e2[0] + out * 14, e2[1] - 3], m, pts[2]], [rr[1] * 1.05, (rr[1] + rr[2]) / 2, rr[2]], col); g.restore();
      } else { I.tube(pts, rr, col, { cap: 1 }); round(); }
      const u = I.P(...w.map((v, i) => lerp(v, e[i], .1))), v = I.P(...w.map((x, i) => lerp(x, e[i], C.guard ? .85 : .24)));
      if (C.cuff) I.tube([u, v], [C.slW * (C.slim ? .78 : 1.02), C.slW * (C.guard ? .95 : 1)], C.cuff, { w: 1.3, dark: C.guard });
      if (prop && !PROPS[prop].behind) PROPS[prop].draw(I, pts[2], C, p, s);
    } };
  };
  const A = [arm(-1), arm(1)].sort((a, b) => a.z - b.z);
  A.filter(a => a.z < 0).forEach(a => a.draw()); A.filter(a => a.z >= 0 && a.tuck).forEach(a => a.upper());
  { const Y = C.head.y + by, n0 = I.P(0, C.shY + by - 2, 0), n1 = I.P(0, Y - C.head.h * .55, (C.head.fwd || 0) * .8), w = C.head.neck || 5; I.tube([n0, n1], [w * 1.15, w], C.skin, { w: 1.3, open: 1 }); }
  I.turned(T, C.coat, { gap: 2.7, dark: C.dark || 0, folds: C.folds, vert: C.vert || 0, detail: C.detail && (S => C.detail(I, S, p)) });
  if (C.dress) C.dress(I, T, p, by);
  const front = A.filter(a => a.z >= 0);
  const headFirst = cos(yaw) > -.2;
  if (!headFirst) front.forEach(a => a.draw(a.tuck));
  head(I, C, p, by);
  if (C.over) C.over(I, T, p, by);
  if (headFirst) front.forEach(a => a.draw(a.tuck));
}

function shoe(I, h, t, col) {
  const r0 = 3.1 * UNIT, r1 = 2.7 * UNIT, a = Math.atan2(t[1] - h[1], t[0] - h[0]), L = hypot(t[0] - h[0], t[1] - h[1]), o = [];
  if (L < 6) { for (let i = 0; i < 20; i++) o.push([t[0] + cos(i / 20 * 2 * PI) * r1 * 1.25, t[1] - 2 + sin(i / 20 * 2 * PI) * r1]); }
  else { for (let i = 0; i <= 8; i++) { const q = a + PI / 2 + i / 8 * PI; o.push([h[0] + cos(q) * r0, h[1] + sin(q) * r0]); } for (let i = 0; i <= 8; i++) { const q = a - PI / 2 + i / 8 * PI; o.push([t[0] + cos(q) * r1, t[1] + sin(q) * r1]); } }
  I.poly(o, col, 1.5, { hatch: { ang: .3, gap: 2.1, w: .9, shade: (u, v) => v * .9 } });
  I.pen([[t[0] - 3, t[1] - r1 * .45], [t[0] + r1 * .5, t[1] - r1 * .35]], 1.1, 0, '#d9caa8');
}

function head(I, C, p, by) {
  const h = C.H || (C.H = { ...C.head, h: C.head.h * 1.13, w: C.head.w * 1.16, d: C.head.d * 1.13, y: C.head.y + C.head.h * .1, eye: (C.head.eye || 1) * 1.1 }), hy = (p.yaw + p.head) * D, nod = p.nod, Y = h.y + by - nod * .15, sy = I.yaw;
  const cf = (h.fwd || 0) + nod * .12, off = [0, 0, cf]; // head centre, carried by the body
  const base = I.P(0, 0, cf, sy)[0] - CELL_W / 2, kb = base / UNIT; // lateral screen shift
  const mk = (R, s = 1) => ({ R: R.map(([y, a, b, c]) => [y * h.h * s + Y, a * h.w * s, b * h.d * s, (c || 0) * h.d]), yaw: hy, sag: -nod * .012 + .03 });
  const prof = h.prof || [[-1, .42, .4, .28], [-.78, .7 * (h.jaw || 1), .72, .12], [-.35, .95 * (h.jaw ? lerp(1, h.jaw, .4) : 1), .97, .02], [.15, 1, 1, 0], [.55, .96, .98, -.02], [.86, .66, .7, -.04], [1, .12, .12, -.04]];
  const S = mk(prof), g = I.g; g.save(); g.translate(base, 0);
  const cx = CELL_W / 2, cyy = I.P(0, Y - h.h * .8, 0)[1]; g.translate(cx, cyy); g.rotate(p.tilt * D); g.translate(-cx, -cyy);
  const lean0 = I.lean;
  const at = (a, y, b) => I.P(a * h.w, Y + y * h.h, b * h.d, hy), vis = az => cos(az + hy);
  if (h.back) h.back(I, S, p, at, mk, hy);
  // ears behind/over
  const ear = s => { const q = I.on(S, s * PI / 2, .5), d = -s * sin(hy); if (d < -.75) return; const k = max(.35, abs(cos(hy)) * .55 + max(0, d) * .75), w = 3 * UNIT * k * (h.ear || 1), H = 4.1 * UNIT * (h.ear || 1), o = []; for (let i = 0; i < 18; i++) { const t = i / 18 * 2 * PI; o.push([q[0] + cos(t) * w + s * cos(hy) * w * .5, q[1] + sin(t) * H * (sin(t) > 0 ? .85 : 1)]); } I.poly(o, C.skin, 1.4); I.pen([[q[0] + s * cos(hy) * w * .6 + w * .35, q[1] - H * .5], [q[0] + s * cos(hy) * w * .6 - w * .2, q[1]], [q[0] + s * cos(hy) * w * .6 + w * .1, q[1] + H * .4]], 1); };
  const earFar = sin(hy) > 0 ? 1 : -1; if (!h.noEar) { ear(earFar); if (abs(sin(hy)) < .5) ear(-earFar); }
  I.turned(S, C.skin, { gap: 3, lw: .62, dark: h.shade ?? -.2, w: 1.8 });
  if (!h.noEar && abs(sin(hy)) >= .5) ear(-earFar);
  // cheek hollow / wrinkles
  const w = (pts, lw = .9) => I.line(S, pts, lw);
  if (h.lines) for (const s of [-1, 1]) { w([[s * .4, .4], [s * .5, .34], [s * .49, .26]], .9); /* the fold beside the mouth, clear of the eye */ if (h.lines > 1) { w([[s * .3, .82], [s * .1, .83]], .7); w([[s * .3, .87], [s * .08, .875]], .7); w([[s * .8, .6], [s * .95, .63]], .7); w([[s * .8, .57], [s * .97, .57]], .7); } }
  if (h.gaunt) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) w([[s * (.62 + i * .06), .48 - i * .035], [s * (.8 + i * .03), .4 - i * .035]], .9);
  if (h.freck) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = I.on(S, s * (.4 + (i % 3) * .14), .47 + (i > 2 ? .035 : 0)); if (q[3] > .2) { g.fillStyle = '#7a4a34'; g.fillRect(q[0], q[1], 1.5, 1.5); } }
  // ---- eyes
  const ey = h.eyeY ?? .06, eyeT = .5 + ey * .5, es = (h.eye || 1) * UNIT;
  for (const s of [-1, 1]) {
    const az = s * (h.eyeAz || .43), q = I.on(S, az, eyeT), v = vis(az); if (v < .12) continue;
    const ew = 2.9 * es * (.35 + .65 * v), eh = 1.9 * es * p.open * (p.wide ? 1.4 : 1) * (h.lid || 1);
    if (p.open > .15) {
      g.fillStyle = '#f3ead6'; g.beginPath(); g.ellipse(q[0], q[1], ew, eh, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = INK; g.beginPath(); g.ellipse(q[0] + p.gx * ew * .5 + sin(hy) * ew * .25, q[1] + p.gy * eh * .5 + (h.lid ? eh * .1 : 0), 1.25 * es * (p.wide ? .8 : 1) * (.5 + .5 * v), 1.35 * es * (p.wide ? .8 : 1), 0, 0, 7); g.fill(); g.fillStyle = '#f3ead6'; g.fillRect(q[0] + p.gx * ew * .5 + sin(hy) * ew * .25 - 1.6, q[1] - 2, 1.6, 1.6); g.restore();
      const lid = []; for (let i = 0; i <= 8; i++) { const t = PI + i / 8 * PI; lid.push([q[0] + cos(t) * ew * 1.12, q[1] + sin(t) * eh * 1.05]); } I.pen(lid, 2, 1);
      const lo = []; for (let i = 1; i <= 7; i++) { const t = i / 8 * PI; lo.push([q[0] + cos(t) * ew, q[1] + sin(t) * eh]); } I.pen(lo, .8);
      if (h.lid && h.lid < 1) I.pen([[q[0] - ew, q[1] - eh * 1.6], [q[0], q[1] - eh * 2.1], [q[0] + ew, q[1] - eh * 1.5]], .9);
    } else I.pen([[q[0] - ew * 1.1, q[1]], [q[0], q[1] + 1.7 * es * .5], [q[0] + ew * 1.1, q[1]]], 2, 1);
    if (h.lash === 1) I.pen([[q[0] + s * ew, q[1] - eh * .4], [q[0] + s * ew * 1.5, q[1] - eh * 1.1]], 1.2);
    if (h.lash === 2) { const shut = p.open <= .15, H = Math.max(eh, .3); for (const f of v > .7 ? [s] : [Math.sign(sin(hy)) || s]) { const L = []; for (const [a, l] of [[.95, 3.4], [.55, 4.6], [.2, 5]]) { const bx = q[0] + f * cos(a) * ew * 1.1, b0 = shut ? q[1] + 1.5 : q[1] - sin(a) * H * 1.05; I.pen([[bx, b0], [bx + f * cos(a * .8) * l, b0 + (shut ? 1 : -1) * (.45 + sin(a)) * l * .75]], 1.4, 1); } if (!shut) { for (let i = 0; i <= 7; i++) { const t = PI + (f > 0 ? .3 + i / 7 * (PI - .35) : PI - .3 - i / 7 * (PI - .35)); L.push([q[0] + cos(t) * ew * 1.12, q[1] + sin(t) * eh * 1.1 - .5]); } I.pen(L, 2.5, 1); } } }
    if (h.bags) { I.pen([[q[0] - ew, q[1] + eh + 2.5], [q[0], q[1] + eh + 5], [q[0] + ew, q[1] + eh + 2]], 1); I.pen([[q[0] - ew * .7, q[1] + eh + 5.5], [q[0], q[1] + eh + 7.6], [q[0] + ew * .8, q[1] + eh + 5]], .8); }
    // brow
    const bq = I.on(S, az, eyeT + .115 + p.brow * .035 + (h.browUp || 0)), bw = ew * 1.35, x0 = I.face(S, -PI / 2, eyeT + .1)[0] + 3, x1 = I.face(S, PI / 2, eyeT + .1)[0] - 3, on = L => L.map(([x, y]) => [clamp(x, x0, x1), y]) /* never past the edge of the face */, tl = s * p.frown * 2.4 + s * (h.browSlope || 0) * 2;
    I.pen(on(I.curve([[bq[0] - bw, bq[1] + (s < 0 ? 1.5 : 0) + tl], [bq[0], bq[1] - 2.2], [bq[0] + bw, bq[1] + (s > 0 ? 1.5 : 0) - tl]])), h.browW || 2.4, 0, C.browCol || C.hair || INK); if (C.browCol || h.browOut) I.pen(on([[bq[0] - bw, bq[1] + 1 + tl], [bq[0], bq[1] - 3.4], [bq[0] + bw, bq[1] + 1 - tl]]), .9);
  }
  // ---- mouth
  if (vis(0) > .05) {
    const mt = h.mouthT ?? .225, mw = (h.mouthW || .3), up = (h.smile || 0) + (p.smile || 0), m = p.mouth, P = (az, dt) => I.on(S, az, mt + dt * .01);
    if (m === 'shut') { I.pen(I.curve([P(-mw, up), P(-mw * .4, -up * .5), P(mw * .4, -up * .5), P(mw, up)]), 1.7); I.pen([P(-mw * .35, -3.4), P(mw * .35, -3.4)], .9); }
    else { const H = { a: 3.2, e: 1.7, o: 3.6, O: 6 }[m], W = mw * ({ a: .95, e: 1.15, o: .55, O: .6 }[m]), o = []; for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * PI; o.push(P(cos(t) * W, sin(t) * H * (sin(t) < 0 ? 1.3 : .75) + up * .5 * abs(cos(t)))); } I.poly(o, '#4a2320', 1.5); if (m !== 'o') { I.pen([P(-W * .65, H * .35), P(W * .65, H * .35)], 2.2, 1, '#eee2cb'); } }
  }
  if (h.face) h.face(I, S, p, at, vis, w);
  // ---- nose, last: it breaks the contour in profile
  if (cos(hy) > -.18) {
    const n = h.nose, br = at(0, .1, .98), tip = at(0, n.y ?? -.14, 1 + n.l), bs = at(0, (n.y ?? -.14) - .16, 1.0), mid = at(0, (n.y ?? -.14) * .3 + .04, 1 + n.l * (n.hump ?? .55)), dir = sin(hy) >= 0 ? 1 : -1, r = (n.r || 2.2) * UNIT, front = abs(sin(hy)) < .16;
    const wing = [bs[0] - dir * r * 1.0 * abs(cos(hy)), bs[1] - r * .55];
    const o = I.curve([br, mid, [tip[0] + dir * r * .3, tip[1] - r * .25], [tip[0] + dir * r * .15, tip[1] + r * .55], [lerp(tip[0], bs[0], .6), bs[1] + r * .15], [wing[0], wing[1] + r * .45], [wing[0] - dir * r * .15, wing[1] - r * .4], [lerp(br[0], wing[0], .5), lerp(br[1], wing[1], .6)]]);
    g.fillStyle = n.col || C.skin; g.beginPath(); o.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill();
    g.save(); g.clip(); I.hatch(o, { ang: .5, gap: 2.2, w: .8, shade: (u, v) => clamp((dir > 0 ? u : 1 - u) * .5 + v - .75) }); g.restore();
    I.pen(o.slice(0, 26), 1.7, 1); I.pen(o.slice(26, 36), 1.4);
    I.pen([[wing[0] + dir * r * .6, bs[1]], [wing[0] + dir * r * 1.2, bs[1] - 1]], 2);
  }
  if (h.stache) h.stache(I, S, p, at, vis);
  // ---- hair: everything above a hairline drawn round the skull
  if (h.line) {
    const HS = mk((h.hairProf || prof).map(([y, a, b, c]) => [y * (y > 0 ? (h.vol || 1.08) : 1.02), a * (h.volW || 1.09) + .02, b * (h.volW || 1.09) + .02, c]));
    // roots sit on the skull itself, so no bare strip shows between hair and forehead; the hairline is softened, and closes just behind the ear
    const at0 = (a, az) => { const b = a > 1.84 ? a + clamp((a - 1.84) / .22) * .45 : a; return h.line(b, az < 0 ? -b : b); }, root = az => { const a = abs(az); let t = 0; for (const d of [-.12, -.06, 0, .06, .12]) t += at0(abs(a + d), az) / 5; return clamp(t + max(0, t - .5) * ((h.vol || 1.08) - 1) * .5, .02, .97); }, wrap = phi => ((phi - hy + 3 * PI) % (2 * PI)) - PI;
    const N = 48, low = [], hi = []; for (let i = 0; i <= N; i++) { const phi = lerp(PI / 2, -PI / 2, i / N), t = root(wrap(phi)) + (h.tuft || 0) * sin(i * 2.3) * .02; low.push(I.face(S, phi, clamp(t, .02, .97))); }
    const tl = root(wrap(-PI / 2)), tr = root(wrap(PI / 2));
    const rise = (phi, t0, i) => { const t = lerp(t0, 1, i / 14), a = I.face(S, phi, t), b = I.face(HS, phi, t), k = clamp(i / 5), e = k * k * (3 - 2 * k); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; }; // lifts away from the skull gradually
    for (let i = 0; i <= 14; i++) hi.push(rise(-PI / 2, tl, i)); for (let i = 14; i >= 0; i--) hi.push(rise(PI / 2, tr, i));
    const spiky = (h.wild || 0), hh = hi.map((q, i) => { const c0 = at(0, .3, 0), d = [q[0] - c0[0], q[1] - c0[1]], k = 1 + (i % 2 ? spiky : 0) * (.6 + .4 * sin(i * 5)); return [c0[0] + d[0] * k, c0[1] + d[1] * k]; });
    const o = [...low, ...hh]; g.beginPath(); o.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = C.hair; g.fill(); g.save(); g.clip();
    const crown = I.on(HS, h.part ?? PI, .93); // strands fall from the crown/parting
    for (let i = 0; i <= 46; i++) { const phi = lerp(-PI / 2, PI / 2, i / 46), e = I.face(HS, phi, .1), m = I.face(HS, phi * .96, .72), k = .5 + .6 * clamp(sin(phi) + .3); I.pen(I.curve([crown, m, I.face(HS, phi * .99, .42), e]), (i % 3 ? .8 : 1.3) * k + .2, 1, h.strand || INK); }
    g.restore(); I.pen(low, 1.4, 1); I.pen(hh, 1.7, 1);
  }
  if (h.front) h.front(I, S, p, at, mk, hy);
  if (h.specs) {
    const q = [-1, 1].map(s => { const az = s * (h.eyeAz || .43), e = I.on(S, az, eyeT - .012, 1.05); return { e, v: vis(az), s }; }); g.lineWidth = 1.5; g.strokeStyle = h.specCol || INK;
    for (const { e, v, s } of q) if (v > .1 && (h.specs !== 'mono' || s === 1)) { const r = 3.9 * es * (h.specR || 1); g.fillStyle = 'rgba(240,232,212,.28)'; g.beginPath(); g.ellipse(e[0], e[1], r * (.3 + .7 * v), r, 0, 0, 7); g.fill(); g.stroke(); I.pen([[e[0] - r * .4 * v, e[1] + r * .1], [e[0] + r * .1 * v, e[1] - r * .5]], .8, 0, '#fff8e6'); }
    if (h.specs !== 'mono') { if (q[0].v > .1 && q[1].v > .1) { const r = 3.9 * es * (h.specR || 1); I.pen([[q[0].e[0] + r * (.3 + .7 * q[0].v), q[0].e[1]], [(q[0].e[0] + q[1].e[0]) / 2, q[0].e[1] - 3], [q[1].e[0] - r * (.3 + .7 * q[1].v), q[1].e[1]]], 1.5, 1); } }
    else if (q[1].v > .1) I.pen(I.curve([[q[1].e[0] + 4, q[1].e[1] + 9], [q[1].e[0] + 7, q[1].e[1] + 34], [q[1].e[0] - 2, q[1].e[1] + 56]]), .9, 1);
  }
  g.restore();
}

// ---- hand props. (I, hand point, spec, pose, side)
const quad = (I, c, w, h, a, fill, o) => { const k = cos(a), s = sin(a), q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [c[0] + x * k - y * s, c[1] + x * s + y * k]); I.poly(q, fill, 1.5, o); return (x, y) => [c[0] + x * w * k - y * h * s, c[1] + x * w * s + y * h * k]; };
export const PROPS = {
  pen: { draw(I, p) { I.pen([[p[0] - 2, p[1] + 9], [p[0] + 5, p[1] - 8], [p[0] + 12, p[1] - 24]], 4.4, 1); I.pen([[p[0] + 5, p[1] - 8], [p[0] + 12, p[1] - 23]], 2.4, 1, '#e4d8bb'); I.pen([[p[0] + 9, p[1] - 15], [p[0] + 15, p[1] - 20]], 1); } },
  paper: { draw(I, p, C, P) { const f = quad(I, [p[0], p[1] - 12], 17, 23, P.pa ?? -.12, '#e6decb', { hatch: { gap: 3, w: .5, shade: u => u * .6 } }); for (let i = 0; i < 7; i++) I.pen([f(-.72, -.6 + i * .21), f(i % 3 == 2 ? .2 : .7, -.6 + i * .21)], .9, 1); } },
  letter: { draw(I, p, C, P) { const f = quad(I, [p[0] + 3, p[1] - 6], 19, 13, P.pa ?? -.18, '#e6decb', {}); I.pen([f(-1, -1), f(0, .15), f(1, -1)], 1.1, 1); const g = I.g; const s = f(0, .1); g.fillStyle = '#8d3338'; g.beginPath(); g.arc(s[0], s[1], 4.6, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); } },
  cup: { draw(I, p) { const x = p[0] + 3, y = p[1] - 9; I.pen(I.curve([[x + 11, y - 5], [x + 21, y - 4], [x + 18, y + 7], [x + 8, y + 8]]), 3.4, 1); I.poly(I.curve([[x - 13, y - 10], [x - 11, y + 4], [x - 5, y + 12], [x + 5, y + 12], [x + 11, y + 4], [x + 13, y - 10], [x - 13, y - 10]]), '#e9e0cb', 1.6, { hatch: { gap: 2.4, w: .8, shade: u => u * .7 } }); I.pen([[x - 11, y - 2], [x + 11, y - 2]], 1.8, 1, '#8d3338'); } },
  book: { draw(I, p, C, P) { const f = quad(I, [p[0] + 6, p[1] - 9], 23, 15, P.pa ?? -.1, '#e6decb', {}); I.pen([f(0, -1), f(0, 1)], 1.6, 1); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) I.pen([f(s * .15, -.65 + i * .3), f(s * .85, -.65 + i * .3)], .8, 1); } },
  stamp: { draw(I, p) { quad(I, [p[0] + 2, p[1] + 13], 9, 5, 0, '#8d3338', {}); I.pen([[p[0] + 2, p[1] + 9], [p[0] + 2, p[1] - 9]], 7, 1); I.pen([[p[0] + 2, p[1] + 8], [p[0] + 2, p[1] - 8]], 4.6, 1, '#8a6238'); const g = I.g; g.fillStyle = '#8a6238'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.arc(p[0] + 2, p[1] - 12, 5.4, 0, 7); g.fill(); g.stroke(); } },
  files: { draw(I, p, C, P, s) { const cols = ['#d8c9a9', '#a5a58d', '#e6decb', '#8d3338', '#d8c9a9', '#4d6257', '#e6decb']; const n = P.stack || 7; for (let i = 0; i < n; i++) { const c = [p[0] - s * 8 + sin(i * 2.1) * 2.5, p[1] - 4 - i * 9]; const f = quad(I, c, 25 - (i % 3), 4.2, sin(i * 1.7) * .05, cols[i % 7], { hatch: { gap: 2.3, w: .7, shade: u => u - .3 } }); I.pen([f(-.9, .2), f(.9, .2)], .7, 1); } } },
  case: { behind: 1, draw(I, p, C, P) { const sq = .35 + .65 * abs(cos(I.yaw + PI / 2)); const f = quad(I, [p[0], p[1] + 31], 24 * max(.5, sq), 17, 0, '#7c5a3c', { hatch: { ang: -.6, gap: 2.5, w: .9, shade: (u, v) => u * .8 + v * .2 } }); I.pen(I.curve([[p[0] - 8, p[1] + 14], [p[0] - 5, p[1] + 5], [p[0] + 5, p[1] + 5], [p[0] + 8, p[1] + 14]]), 3, 1); for (const x of [-.55, .55]) { I.pen([f(x, -1), f(x, 1)], 4.4, 1); I.pen([f(x, -.95), f(x, .95)], 2.4, 1, '#b58a50'); } I.pen([f(-1, -.25), f(1, -.25)], 1.2, 1); } },
  cane: { behind: 1, draw(I, p) { const y = 462 - 3; I.pen([[p[0], p[1] - 3], [p[0] + 1, y]], 5, 1); I.pen([[p[0], p[1]], [p[0] + 1, y - 2]], 2.6, 1, '#6d4a31'); I.g.fillStyle = '#b58a50'; I.g.strokeStyle = INK; I.g.lineWidth = 1.5; I.g.beginPath(); I.g.arc(p[0], p[1] - 5, 5.6, 0, 7); I.g.fill(); I.g.stroke(); } },
  brolly: { behind: 1, draw(I, p) { const y = 460; I.poly(I.curve([[p[0] - 3, p[1] + 14], [p[0] - 7, p[1] + 34], [p[0], y - 14], [p[0] + 7, p[1] + 34], [p[0] + 3, p[1] + 14], [p[0] - 3, p[1] + 14]]), '#3c3432', 1.5, { hatch: { ang: 1.4, gap: 2.2, w: .9, shade: () => .7 } }); I.pen([[p[0], y - 14], [p[0], y]], 2.4, 1); I.pen(I.curve([[p[0], p[1] + 14], [p[0], p[1] - 8], [p[0] + 5, p[1] - 14], [p[0] + 10, p[1] - 8]]), 4, 1); } },
  lamp: { behind: 1, draw(I, p) { quad(I, [p[0], p[1] + 24], 9, 12, 0, '#d9a94e', {}); quad(I, [p[0], p[1] + 38], 12, 3, 0, '#b58a50', {}); quad(I, [p[0], p[1] + 10], 10, 3, 0, '#b58a50', {}); I.pen([[p[0] - 3, p[1] + 13], [p[0] - 3, p[1] + 35]], 1.2, 1); I.pen([[p[0] + 3, p[1] + 13], [p[0] + 3, p[1] + 35]], 1.2, 1); I.pen(I.curve([[p[0] - 8, p[1] + 8], [p[0], p[1] - 4], [p[0] + 8, p[1] + 8]]), 1.8, 1); } },
  keys: { draw(I, p) { const g = I.g; g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.arc(p[0] + 2, p[1] + 10, 9, 0, 7); g.stroke(); g.strokeStyle = '#b58a50'; g.lineWidth = 1.7; g.stroke(); for (const a of [.9, 1.5, 2.1]) { const e = [p[0] + 2 + cos(a) * 9, p[1] + 10 + sin(a) * 9], f = [e[0] + cos(a) * 17, e[1] + sin(a) * 17 + 3]; I.pen([e, f], 3.8, 1); I.pen([e, f], 1.9, 1, '#b58a50'); I.pen([f, [f[0] + 4, f[1] - 1]], 2.6, 1); } } },
};
