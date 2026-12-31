// BLOTTER, the office cat. Drawn like everyone else here: a complete picture for every frame.
import { INK, BASE, lerp } from './rig.js';
const { sin, cos, PI } = Math, K = 1.42, FUR = '#4b4543', CREAM = '#ece2cb', PINK = '#c98f80', RED = '#94393d', BRASS = '#c79a55';
const X = 160, at = (x, y) => [X + x * K, BASE - y * K]; // cat space: centimetres-ish, facing right, floor at 0
const S = { hatch: { ang: .9, gap: 2.3, w: .9, shade: (u, v) => .25 + v * .75 } };
const loop = (I, P) => { const n = P.length, o = I.curve([P[n - 1], ...P, P[0], P[1]]); return o.slice(6, o.length - 6); };
const blob = (I, pts, fill, w = 1.6, o = S) => I.poly(loop(I, pts.map(p => at(...p))), fill, w, o);
const line = (I, pts, w = 1.2, col) => I.pen(I.curve(pts.map(p => at(...p))), w, 1, col);
const limb = (I, pts, r, fill = FUR) => I.tube(pts.map(p => at(...p)), r.map(q => q * K / 2.3), fill, { w: 1.4, cap: 1 });
const paw = (I, x, y) => blob(I, [[x - 3, y + 1], [x - 2, y + 4.6], [x + 2.6, y + 4.4], [x + 5, y + 1.4], [x + 3, y - .2]], CREAM, 1.3, {});
const tail = (I, pts) => { limb(I, pts, [3, 2.8, 2.5, 1.8]); const e = pts.at(-1), d = pts.at(-2), k = .32; limb(I, [[lerp(e[0], d[0], k), lerp(e[1], d[1], k)], e], [2, 1.7], CREAM); };
// head at (x,y); turn 0 = towards us, 1 = in profile; eyes 0..1
function head(I, x, y, { turn = .45, eyes = 1, tilt = 0, mouth = 0, ear = 0 } = {}) {
  const g = I.g, c = at(x, y); g.save(); g.translate(...c); g.rotate(tilt); g.translate(-c[0], -c[1]); const f = turn * 4.2;
  for (const s of [-1, 1]) { const w = s < 0 ? 1 : 1 - turn * .28, bx = x + s * 6.3 * w + f * .15; I.poly([[bx - 4.2, y + 4.6], [bx + s * 1.8 - ear * s, y + 14.6 - ear * 2.5], [bx + 4, y + 4.4]].map(p => at(...p)), FUR, 1.6, S); I.poly([[bx - 2, y + 6], [bx + s * 1.3 - ear * s, y + 12 - ear * 2.4], [bx + 2, y + 5.8]].map(p => at(...p)), PINK, .8); }
  blob(I, [[x - 10, y + .5], [x - 7.6, y + 6.6], [x, y + 8.6], [x + 7.8, y + 6.2], [x + 9.6 + turn, y], [x + 7 + turn * 2.6, y - 5.4], [x + f, y - 7.8], [x - 7.4, y - 5.8]], FUR);
  blob(I, [[x + f - 5, y - 2.6], [x + f - 1.4, y + 1.2], [x + f, y + 6.4], [x + f + 1.5, y + 1.2], [x + f + 5 - turn, y - 2.6], [x + f + 3, y - 6.6], [x + f, y - 7.5], [x + f - 4, y - 6.6]], CREAM, .9, {}); // the blaze, as if somebody had dabbed it off
  for (const s of [-1, 1]) { const e = at(x + f + s * (4.9 - turn * .5), y + 1), w = (s > 0 ? 1 - turn * .32 : 1) * 2.7 * K, h = 2.5 * K * eyes; if (eyes > .2) { g.fillStyle = '#d9b65c'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.ellipse(e[0], e[1], w, h, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(e[0] + turn, e[1], w * .36, h * .86, 0, 0, 7); g.fill(); } else { /* shut: one soft line, hanging like a hammock, kept clear of the white of the face */ const q = w * .86, m = e[0] + s * 1.5; I.pen(I.curve([[m - q, e[1] - .6], [m - q * .5, e[1] + 1.9], [m + q * .5, e[1] + 1.9], [m + q, e[1] - .6]]), 1.5, 1, '#a3957f'); } }
  I.poly([[x + f - 1.5, y - 2], [x + f + 1.5, y - 2], [x + f, y - 3.8]].map(p => at(...p)), PINK, 1); if (mouth) blob(I, [[x + f - 1.6, y - 5], [x + f, y - 4.4], [x + f + 1.6, y - 5], [x + f, y - 7.4]], '#7a3a35', 1, {}); else for (const s of [-1, 1]) line(I, [[x + f, y - 3.8], [x + f + s * 1, y - 5.3], [x + f + s * 2.8, y - 4.9]], 1.1);
  for (const s of [-1, 1]) for (const k of [-1, .3, 1.6]) line(I, [[x + f + s * 3.6, y - 3.4 - k * .5], [x + f + s * 13, y - 3 - k * 1.7]], .8, s > 0 || turn < .7 ? '#6b5f55' : '#8a7d70'); g.restore();
}
const collar = (I, x, y, w = 6.4) => { line(I, [[x - w, y + 1], [x, y - 1.5], [x + w, y + .6]], 5.4); line(I, [[x - w, y + 1], [x, y - 1.5], [x + w, y + .6]], 3.4, RED); const t = at(x + 1.5, y - 4), g = I.g; g.fillStyle = BRASS; g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); g.arc(t[0], t[1], 3.4, 0, 7); g.fill(); g.stroke(); };
function stand(I, p) { // on four feet; ph = stride phase, or null when still
  const st = p.ph === undefined ? 0 : 7, a = p.ph || 0, b = st ? Math.abs(sin(a * 2)) * .9 : 0, leg = (x, o, back) => { const s = sin(a + o), l = Math.max(0, cos(a + o)) * (st ? 3.2 : 0), fx = x + s * st; limb(I, back ? [[x - 1, 19 + b], [x - 4 + s * 2, 10], [fx - 1, 3 + l]] : [[x, 19 + b], [x + 1 + s * 2, 10], [fx, 3 + l]], back ? [4.6, 2.9, 2.2] : [3.8, 2.6, 2.2]); paw(I, fx, l); };
  const sw = sin(a) * 3 + (p.sway || 0); tail(I, [[-20, 24 + b], [-28, 30 + b], [-30 + sw, 42], [-25 + sw * 1.6, 52]]); leg(-14, PI, 1); leg(15, 0);
  blob(I, [[-22, 23 + b], [-16, 31 + b], [-2, 30 + b], [12, 32 + b], [21, 29 + b], [22, 20 + b], [14, 14 + b], [0, 14.5 + b], [-14, 14 + b], [-22, 17 + b]], FUR); blob(I, [[15, 22 + b], [22, 27 + b], [23, 19 + b], [17, 13.6 + b], [11, 14.6 + b]], CREAM, .9, {}); leg(-16, 0, 1); leg(17, PI); collar(I, 21, 30 + b, 5.6); head(I, 24, 39 + b * 1.4, { turn: .85, eyes: p.eyes ?? 1 });
}
function sit(I, p) {
  const b = (p.br || 0) * .6, h = p.h || [2, 41, { turn: .3 }]; tail(I, p.tail || [[-13, 4], [-22, 4.5], [-28, 9], [-27 + (p.sway || 0), 17]]);
  blob(I, [[-15, 1], [-17, 11 + b], [-11, 25 + b], [-7, 35], [7, 35], [11, 25], [14, 11], [13, 1]], FUR); blob(I, [[-5, 34], [-6.4, 24], [-3, 14], [3, 12], [7.6, 22], [6.6, 34]], CREAM, .9, { hatch: { ang: 1.2, gap: 3, w: .6, shade: (u, v) => v * .5 } });
  line(I, [[-15, 12], [-9, 14], [-6, 8], [-7, 2]], 1.4); if (!p.wash) limb(I, [[5, 20], [7, 10], [6, 3]], [3, 2.4, 2.1]); limb(I, [[-4, 20], [-4, 10], [-3, 3]], [3, 2.4, 2.1]); paw(I, -3, 0); if (!p.wash) paw(I, 6, 0); paw(I, -12, 0); collar(I, h[0] - 1, 33.4); head(I, h[0], h[1] + b, h[2]); if (p.wash) { const [x, y] = p.wash; limb(I, [[7, 21], [13, 25], [x, y]], [3, 2.6, 2.3]); blob(I, [[x - 3, y - 1], [x - 2.4, y + 3.8], [x + 1.6, y + 4.4], [x + 3.4, y + 1], [x + 1, y - 2]], CREAM, 1.3, {}); }
}
function curl(I, p) { // asleep, in the shape of a comma
  const b = (p.br || 0) * 1.3; blob(I, [[-22, 1], [-24, 9 + b * .4], [-16, 17 + b], [-2, 20 + b], [12, 17 + b], [21, 9], [20, 1], [0, -.4]], FUR); line(I, [[-18, 6], [-12, 12 + b], [-4, 11], [-2, 4]], 1.3); head(I, 13, 9 + b * .3, { turn: .1, eyes: 0, tilt: .3, ear: .6 }); limb(I, [[-20, 5], [-10, 1.8], [2, 1.8], [12, 2.6]], [3, 2.8, 2.6, 2.1]); limb(I, [[8, 2.1], [13, 2.8]], [2.4, 1.9], CREAM);
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * PI * 2));
const A = {
  idle: { fps: 3, loop: 1, frames: range(6, (i, a) => ({ of: sit, br: sin(a), sway: sin(a) * 3.5, h: [2, 41, { turn: .3 }] })) }, blink: { fps: 9, frames: [{ of: sit, h: [2, 41, { turn: .3, eyes: .1 }] }] },
  walk: { fps: 11, loop: 1, frames: range(8, (i, a) => ({ of: stand, ph: a })) }, stand: { fps: 3, loop: 1, frames: range(3, (i, a) => ({ of: stand, sway: sin(a) * 3 })) },
  sleep: { fps: 1.6, loop: 1, frames: range(4, (i, a) => ({ of: curl, br: .5 + .5 * sin(a) })) },
  wash: { fps: 5, loop: 1, frames: range(4, (i, a) => ({ of: sit, br: .3, wash: [13 + sin(a), 40 + cos(a) * 3.6], h: [2, 40, { turn: .5, eyes: .1, tilt: .16 + cos(a) * .06, mouth: i === 2 }] })) },
  pet: { fps: 4, loop: 1, frames: range(4, (i, a) => ({ of: sit, br: .5 + sin(a) * .5, sway: sin(a) * 6, h: [3 + sin(a) * 1.2, 42.5, { turn: .3, eyes: .1, tilt: sin(a) * .14 - .05, ear: .5 }] })) },
};
export const catAnims = () => A;
export function drawCat(I, p, seed) { I.begin(0, 0, seed); p.of(I, p); }
