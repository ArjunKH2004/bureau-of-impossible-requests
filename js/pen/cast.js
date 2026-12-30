// Character specs: turned-body profiles, costume detail, and the frame-by-frame animation tables.
import { UNIT, INK, lerp, clamp } from './rig.js';
const { sin, cos, PI, abs } = Math;
const G = { green: '#3f5f53', sage: '#a5a58d', parch: '#d8c9a9', brown: '#6b4f3c', red: '#9a3a3e', brass: '#b58a50', paper: '#e9e0cb', iron: '#5b5d5f', dark: '#3a3433' };
export const btn = (I, S, az, t, r = 2.6, col = G.brass) => { const p = I.on(S, az, t); if (p[3] < .1) return; const g = I.g; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.ellipse(p[0], p[1], r * (.4 + .6 * p[3]), r, 0, 0, 7); g.fill(); g.stroke(); };
export const vline = (I, S, az, t0, t1, w = 1.3, f = 1) => { const L = []; for (let i = 0; i <= 8; i++) L.push([az, lerp(t0, t1, i / 8)]); I.line(S, L, w, f); };
export const hline = (I, S, t, w = 1.2, a0 = -PI, a1 = PI) => { const L = []; for (let i = 0; i <= 40; i++) L.push([lerp(a0, a1, i / 40), t]); I.line(S, L, w, 1); };
export const vee = (I, S, w, t0, fill) => I.patch(S, [[-w, 1], [0, t0], [w, 1]], fill, 1.3, { raw: 1 });
export const lapels = (I, S, w, t0, fill) => { I.patch(S, [[-w, 1], [-w * 1.75, .9], [-w * 1.35, .86], [-w * 1.5, .83], [-.03, t0], [-w * .3, lerp(t0, 1, .5)]], fill, 1.4, { raw: 1, hatch: { ang: .9, gap: 2.6, w: .7, shade: () => .55 } }); I.patch(S, [[w, 1], [w * 1.75, .9], [w * 1.35, .86], [w * 1.5, .83], [.03, t0], [w * .3, lerp(t0, 1, .5)]], fill, 1.4, { raw: 1, hatch: { ang: -.9, gap: 2.4, w: .8, shade: () => .7 } }); };
const tie = (I, S, col, t0 = .72) => { I.patch(S, [[-.07, .985], [.07, .985], [.13, t0 + .06], [0, t0], [-.13, t0 + .06]], col, 1.2, { raw: 1 }); };
const bow = (I, S, col, t = .965) => { for (const s of [-1, 1]) I.patch(S, [[0, t], [s * .34, t + .02], [s * .34, t - .045]], col, 1.3, { raw: 1, hatch: { gap: 2, w: .7, shade: () => .5 } }); btn(I, S, 0, t - .008, 2.4, col); };
const collar = (I, S, w = .3, col = G.paper) => { for (const s of [-1, 1]) I.patch(S, [[s * .03, .985], [s * w, 1.0], [s * w * 1.25, .955], [s * .18, .925]], col, 1.2, { raw: 1 }); };
export const folds = (n, k = .3) => (az, t) => max0(sin(az * n) * k * (1 - t * 1.3));
const max0 = x => Math.max(0, x);
export const ball = (y, b, rx, ry, col, strands = 9) => (I, S, p, at, mk, hy) => { const c = at(0, y, b), o = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; o.push([c[0] + cos(a) * rx * UNIT, c[1] + sin(a) * ry * UNIT]); } I.poly(o, col, 1.7); for (let i = 0; i < strands; i++) { const a = -1.4 + i / (strands - 1) * 2.8; I.pen(I.curve([[c[0] + sin(a) * rx * UNIT * .25, c[1] - ry * UNIT * .85], [c[0] + sin(a) * rx * UNIT * .95, c[1]], [c[0] + sin(a) * rx * UNIT * .3, c[1] + ry * UNIT * .85]]), i > 5 ? 1.3 : .9, 1); } };
export const disc = (I, at, y, r, h, col, o = {}) => { // hat element: a short drum around the skull
  const c = at(0, y, o.b || 0), t = at(0, y + h, o.b || 0), R = r * UNIT, T = (o.top ?? r) * UNIT, k = o.sq ?? .2, P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; P.push([c[0] + cos(a) * R, c[1] + sin(a) * R * k]); } for (let i = 0; i <= 14; i++) { const a = PI + i / 14 * PI; P.push([t[0] + cos(a) * T, t[1] + sin(a) * T * k * (o.dome || 1)]); }
  I.poly(P, col, 1.7, { hatch: { ang: PI / 2 + .02, gap: 2.4, w: .95, shade: u => clamp(u * 1.2 - .1 + (o.dark || 0)) } }); };

export const CAST = {
  visitor: {
    skin: '#e2c7a4', hair: '#6a4a34', coat: '#a98a5e', sleeve: '#a98a5e', cuff: '#8c6f49', trouser: '#56504b', shoe: '#4a3327', ankle: null,
    sh: 0, shW: 15, shY: 122, hip: 6.5, legY: 66, legW: 6.2, arm: 27, slW: 5.6, folds: folds(5, .35),
    body: [[34, 23, 17], [52, 21, 15.5], [72, 18, 13.5], [90, 16.5, 12.5], [106, 18, 12.5], [120, 18.5, 11.5], [128, 13, 9.5], [131, 7.5, 7]],
    head: { y: 150, h: 18, w: 14, d: 14.5, jaw: .92, fwd: 2, nose: { l: .26, y: -.2, r: 2, hump: .35, col: '#dfb592' }, line: a => a < .55 ? .8 - a * .06 : a < 1.25 ? .77 - (a - .55) * .16 : a < 2.15 ? .5 : .2, vol: 1.2, volW: 1.14, wild: .07, part: .5, strand: '#2f1e16', eye: 1.08, smile: .7 },
    detail(I, S) { vline(I, S, .04, 0, .8, 1.6); lapels(I, S, .5, .74, '#b99a6d'); for (const t of [.38, .5, .62]) for (const s of [-1, 1]) btn(I, S, s * .28, t, 2.8, '#5b4331'); hline(I, S, .055, .9); for (const s of [-1, 1]) { I.patch(S, [[s * .55, .42], [s * 1.15, .43], [s * 1.15, .385], [s * .55, .375]], '#9b7d53', 1.2, { raw: 1 }); } vline(I, S, PI, .0, .4, 1.5); hline(I, S, .47, 1.6, 2.2, 4.1); },
    over(I, S, p) { // the red scarf: the one strong colour that walks through the building
      const N = 22, a = [], b = []; for (let i = 0; i <= N; i++) { const ph = lerp(-PI / 2, PI / 2, i / N); a.push(I.face(S, ph, .985)); const q = I.face(S, ph, .86); b.push([q[0], q[1] + cos(ph) * 5]); } const lo = b.map(q => q), hi = a.map(([x, y]) => [x + (x - 160) * .12, y - 6]);
      const sc = this.scarf || G.red; I.poly([...lo, ...hi.reverse()], sc, 1.7, { hatch: { ang: 1.1, gap: 2.4, w: .9, shade: u => .25 + u * .7 } }); I.pen(lo.map((q, i) => [q[0], lerp(q[1], hi[N - i][1], .45)]), 1.2);
      const e = I.on(S, .42, .9), sw = sin(I.yaw), k = (p.fr[0] || 0) * .25; if (e[3] > -.1) { const c = I.curve([[e[0], e[1]], [e[0] + 2 - k * .3, e[1] + 26], [e[0] - 1 - k, e[1] + 56]]); const o = [...c.map(q => [q[0] - 6.5, q[1]]), ...c.reverse().map(q => [q[0] + 6.5, q[1] + 1])]; I.poly(o, sc, 1.6, { hatch: { ang: .2, gap: 2.6, w: .9, shade: u => .2 + u * .7 } }); const m = c[0]; for (let i = -2; i <= 2; i++) I.pen([[m[0] + i * 3, m[1]], [m[0] + i * 3.4, m[1] + 7]], 1.4, 1); }
    }, prop: 'case',
  },
  thrane: { // The Receptionist
    skin: '#e4d0b2', hair: '#b9b3a4', browCol: '#6d665c', coat: '#4a6157', sleeve: '#4a6157', cuff: G.paper, trouser: '#2b2624', shoe: '#2b2320', skirt: 1, slim: 1,
    sh: 0, shW: 13.5, shY: 129, hip: 5, legY: 70, legW: 5, arm: 27.5, slW: 5.6, folds: folds(9, .5), stance: 5,
    body: [[5, 25, 23], [20, 23, 21], [48, 19, 17], [72, 16, 14, -1], [88, 11.5, 9.5], [104, 14, 11, 1], [120, 15.5, 10.5, 1], [131, 12.5, 8.5], [138, 6, 5.8], [146, 5.7, 5.5, 1]],
    head: { y: 163, h: 17.5, w: 11.2, d: 13, jaw: .82, fwd: 2, neck: 4.3, nose: { l: .34, y: -.22, r: 1.7, hump: .7 }, line: a => a < .3 ? .84 : a < 1.3 ? .82 - (a - .3) * .2 : a < 2.15 ? .55 : .22, vol: 1.12, volW: 1.09, part: 0, strand: '#554e47', lines: 2, lid: .8, lash: 0, mouthW: .24, specs: 1, specR: .95, specCol: '#7a5a2c', browUp: .015,
      back(I, S, p, at, mk, hy) { if (cos(hy) > -.2) ball(1.02, -.5, 6.6, 6, '#b9b3a4')(I, S, p, at); }, front(I, S, p, at, mk, hy) { if (cos(hy) <= -.2) ball(.85, -.95, 7, 6.6, '#b9b3a4')(I, S, p, at); const c = at(.3, 1.2, -.6); I.pen([[c[0] - 20, c[1] - 9], [c[0] + 17, c[1] + 6]], 4, 1); I.pen([[c[0] - 19, c[1] - 8.6], [c[0] + 16, c[1] + 5.6]], 2, 1, G.red); } },
    detail(I, S) { for (let i = 0; i < 8; i++) btn(I, S, 0, .5 + i * .046, 1.9); vline(I, S, .1, .44, .88, 1); vline(I, S, -.1, .44, .88, 1); for (const s of [-1, 1]) { I.line(S, [[s * .35, .46], [s * .5, .6], [s * .62, .78]], 1.1); I.line(S, [[s * .7, .46], [s * .85, .6], [s * .95, .74]], 1); } hline(I, S, .455, 3.4); hline(I, S, .055, 1.4); hline(I, S, .075, 1); hline(I, S, .885, 1.4); I.patch(S, [[-PI, .89], [-1, .89], [0, .89], [1, .89], [1, 1], [0, 1], [-1, 1]], null, 0); const q = I.on(S, 0, .872); if (q[3] > .2) { btn(I, S, 0, .872, 5.4, G.brass); I.pen([[q[0], q[1] - 3], [q[0], q[1] + 3]], 1.3, 1); } const c = I.on(S, .55, .76); if (c[3] > .2) { I.g.fillStyle = G.paper; I.poly([[c[0] - 7, c[1] - 4], [c[0] + 7, c[1] - 4], [c[0] + 7, c[1] + 4], [c[0] - 7, c[1] + 4]], G.paper, 1.1); I.pen([[c[0] - 4, c[1]], [c[0] + 4, c[1]]], 1, 1); } }, work: 'write', prop: 'pen',
  },
  tace: { // Temporal Affairs: the tired clerk
    skin: '#dcc5a2', hair: '#54463b', coat: '#7d7460', sleeve: G.paper, cuff: '#3a3433', guard: 1, trouser: '#4c4744', shoe: '#2f2723', stoop: 9,
    sh: 0, shW: 14.5, shY: 113, hip: 6, legY: 64, legW: 6, arm: 26, slW: 4.8, folds: folds(3, .2),
    body: [[56, 16, 13.5, -1], [66, 16.5, 14, 1], [78, 16.5, 14, 2], [92, 16.5, 12.5, 1], [106, 17, 11.5, -1], [116, 15, 10, -1], [121, 7.5, 7, 0]],
    head: { y: 138, h: 18, w: 12.8, d: 13.5, jaw: .86, fwd: 7, nose: { l: .52, y: -.38, r: 2.9, hump: .75, col: '#d6ae8c' }, line: a => a < .9 ? .93 - a * .05 : a < 1.4 ? .88 - (a - .9) * .5 : a < 2.15 ? .5 : .24, vol: 1.05, volW: 1.07, strand: '#241a17', bags: 1, lid: .62, lines: 2, browSlope: -.7, gaunt: 1, mouthT: .2,
      stache(I, S, p, at, vis) { if (vis(0) < -.1) return; const d = p.mouth === 'shut' ? 0 : -1.2, L = [[0, .345], [.3, .32], [.58, .235], [.72, .12], [.55, .17], [.3, .255], [0, .275], [-.3, .255], [-.55, .17], [-.72, .12], [-.58, .235], [-.3, .32]].map(([a, t]) => { const q = I.on(S, clamp(a + S.yaw, -1.5, 1.5) - S.yaw, t, 1.07); return [q[0], q[1] + d]; }); I.poly(L, '#54463b', 1.5, { hatch: { ang: 1.2, gap: 2, w: .9, shade: () => .7 } }); },
      front(I, S, p, at, mk, hy) { const c = cos(hy), s = sin(hy); disc(I, at, .56, 13.8, .2, '#2e4a40', { sq: .16 }); if (c > -.25) { const q = I.curve([at(-1.08, .58, .1), at(-.95, .46, 1.15), at(0, .4, 1.85), at(.95, .46, 1.15), at(1.08, .58, .1)]); const e = I.curve([at(1.08, .62, .1), at(.8, .6, .9), at(0, .6, 1.05), at(-.8, .6, .9), at(-1.08, .62, .1)]); I.poly([...q, ...e], '#4a7565', 1.7, { hatch: { ang: .15, gap: 2.4, w: .8, shade: (u, v) => .3 + v * .6 } }); } } },
    detail(I, S, p) { vee(I, S, .55, .72, G.paper); tie(I, S, '#3a3433', .7); vline(I, S, .0, .02, .72, 1.4); for (let i = 0; i < 5; i++) btn(I, S, .1, .12 + i * .125, 2.1); for (const s of [-1, 1]) { I.line(S, [[s * .5, 1], [s * .35, .85], [0, .71]], 1.5, 1); I.line(S, [[s * .5, .3], [s * 1.05, .33]], 1.5, 1); } for (let i = 0; i < 9; i++) vline(I, S, -2.8 + i * .7, .02, .9, .7); const a = I.on(S, .15, .38), b = I.on(S, .8, .3); if (a[3] > .1) I.pen(I.curve([a, [(a[0] + b[0]) / 2, a[1] + 11], b]), 1.6, 1, '#8a6a34'); collar(I, S); }, work: 'stamp', prop: 'stamp',
  },
  marrow: { // Emotional Affairs
    skin: '#d9b48c', hair: '#4b2e26', coat: '#7b6463', sleeve: '#7b6463', cuff: '#e0d3b8', trouser: '#3a302e', shoe: '#33241f', skirt: 1,
    sh: 0, shW: 14.5, shY: 108, hip: 5, legY: 60, legW: 5, arm: 24, slW: 6, folds: folds(7, .4), stance: 5,
    body: [[5, 28, 25], [22, 27, 24], [46, 24.5, 21.5], [64, 20.5, 18], [78, 18, 15], [92, 20, 16, 2], [104, 18.5, 13, 1], [112, 13, 9.5], [118, 6.5, 6]],
    head: { y: 136, h: 16.5, w: 14.6, d: 14.5, jaw: 1.06, fwd: 2, neck: 5, nose: { l: .2, y: -.16, r: 2.2, hump: .2, col: '#cf9d78' }, line: a => a < 1.2 ? .8 - a * .1 : .28, vol: 1.2, volW: 1.12, wild: .06, tuft: 1.6, strand: '#1f120f', eye: 1.12, lash: 1, smile: .9, mouthW: .27,
      back(I, S, p, at, mk, hy) { const col = '#4b2e26'; for (const [a, y, b, r] of [[-1, .1, -.3, 8], [1, .1, -.3, 8], [-.95, .7, -.3, 8.5], [.95, .7, -.3, 8.5], [0, 1.05, -.4, 9.5], [-.55, -.35, -.75, 7.5], [.55, -.35, -.75, 7.5], [0, .3, -.8, 11]]) { const c = at(a, y, b); curl(I, c, r, col); } },
      front(I, S, p, at, mk, hy) { if (cos(hy) < .2) for (const [a, y, b, r] of [[0, .9, -.8, 9], [-.6, .45, -.9, 8.5], [.6, .45, -.9, 8.5], [0, 0, -1, 9], [-.4, -.4, -.9, 7], [.4, -.4, -.9, 7]]) curl(I, at(a, y, b), r, '#4b2e26'); for (const [a, y, b, r] of [[-.72, .92, .35, 5.6], [-.2, 1.08, .5, 5.8], [.35, 1.06, .45, 5.6], [.8, .86, .3, 5.4]]) curl(I, at(a, y, b), r, '#4b2e26'); } },
    detail(I, S) { hline(I, S, .06, 1.4); hline(I, S, .085, .9); I.patch(S, [[-.75, .46], [.75, .46], [.62, .2], [.0, .13], [-.62, .2]], '#cfc0a2', 1.3, { hatch: { ang: 1.3, gap: 3.2, w: .6, shade: u => u * .8 } }); hline(I, S, .47, 3); },
    dress(I, S, p, by) { // shawl
      const N = 24, a = [], b = []; for (let i = 0; i <= N; i++) { const ph = lerp(-PI / 2, PI / 2, i / N), az = ph - I.yaw, f = abs(((az + 3 * PI) % (2 * PI)) - PI); a.push(I.face(S, ph, .975)); const q = I.face(S, ph, f < .28 ? .8 : lerp(.7, .55, clamp(f / 2))); const m = (i / N - .5) * 9; b.push([q[0] + m, q[1]]); }
      I.poly([...b, ...a.reverse()], '#9c8b72', 1.7, { hatch: { ang: .6, gap: 2.5, w: .8, shade: u => .15 + u * .75 } }); for (let i = 0; i < N; i++) { const x = lerp(b[i][0], b[i + 1][0], .5), y = lerp(b[i][1], b[i + 1][1], .5); I.pen([[x, y], [x + .5, y + 9]], 1.5, 1); } btn(I, S, .0, .84, 4.4, G.red); }, work: 'letter', prop: 'letter',
  },
  pip: { // the unusually helpful employee
    skin: '#e6c8a4', hair: '#a5653a', coat: '#b59c67', sleeve: G.paper, cuff: G.paper, trouser: '#4d6257', ankle: G.paper, shoe: '#4c3024',
    sh: 0, shW: 11.5, shY: 121, hip: 4.6, legY: 74, legW: 4.4, arm: 30, slW: 4, folds: () => 0,
    body: [[66, 11.5, 9.5], [78, 11.5, 9.5], [92, 11.5, 9], [108, 13, 9.5], [119, 12.5, 8.5], [126, 9, 7], [130, 5, 5]],
    head: { y: 149, h: 18.5, w: 12, d: 13, jaw: .85, fwd: 2, neck: 3.9, ear: 1.35, nose: { l: .42, y: -.12, r: 1.9, hump: .1, col: '#dfa883' }, line: a => a < .9 ? .79 + .02 * sin(a * 9) : a < 1.5 ? .74 - (a - .9) * .3 : a < 2.15 ? .5 : .26, vol: 1.3, volW: 1.1, wild: .24, part: .9, strand: '#4a2412', eye: 1.2, smile: 2.4, mouthW: .4, freck: 1, browUp: .03 },
    detail(I, S) { vee(I, S, .5, .66, G.paper); for (let i = 0; i < 16; i++) vline(I, S, -PI + i * .4, 0, .92, 1.5); vee(I, S, .5, .66, G.paper); vline(I, S, 0, 0, .66, 1.4); for (let i = 0; i < 4; i++) btn(I, S, .13, .1 + i * .15, 2); for (const s of [-1, 1]) I.line(S, [[s * .52, 1], [s * .4, .82], [0, .65]], 1.5, 1); collar(I, S, .34); bow(I, S, G.red, .93); }, work: 'read', prop: 'book',
  },
  moll: { // the Records Officer
    skin: '#d8bd98', hair: '#8f8a80', browCol: '#8f8a80', coat: '#6d6a62', long: 1, sleeve: '#6d6a62', cuff: '#54514b', trouser: '#3d3835', shoe: '#2c2420',
    sh: 0, shW: 17.5, shY: 96, hip: 7.5, legY: 44, legW: 7, arm: 24, slW: 7, stance: 9, folds: folds(6, .35),
    body: [[7, 27.5, 22.5], [32, 26, 21.5], [50, 25, 21, 2], [68, 24, 20, 3], [84, 22.5, 16, 1], [96, 20.5, 13], [103, 13, 10], [107, 7, 7]],
    head: { y: 124, h: 17, w: 14.5, d: 14.5, fwd: 5, neck: 6, nose: { l: .42, y: -.12, r: 3.5, hump: .55, col: '#cb9a7c' }, line: a => a < 1.1 ? .86 : a < 2.15 ? .5 : .2, vol: 1.04, volW: 1.08, strand: '#4b4741', lines: 1, lid: .72, browW: 5.5, browUp: .0, browOut: 1,
      stache(I, S, p, at, vis) { const c = at(0, -.5, .55), front = vis(0) > -.2; if (!front) return; const m = p.mouth === 'shut' ? 0 : 3.2, W = 14 * UNIT, H = 25 * UNIT, sy = sin(I.yaw) * 7, L = []; const top = at(0, -.18, 1.0); for (let i = 0; i <= 24; i++) { const a = PI * i / 24; const wob = 1 + .05 * sin(i * 2.7) + (i % 2) * .05; L.push([c[0] + cos(a) * W * wob, c[1] + 4 + m + sin(a) * H * wob]); } const l = at(-1.0, .3, .12), r = at(1.0, .3, .12); const o = [r, ...L, l, [lerp(l[0], top[0], .5), top[1] + 5], [top[0], top[1] + 1], [lerp(r[0], top[0], .5), top[1] + 5]]; I.poly(o, '#a39d91', 1.7); for (let i = 0; i <= 26; i++) { const u = i / 26, a = PI * (1 - u), e = [c[0] + cos(a) * W * .96, c[1] + 4 + m + sin(a) * H * .96], s0 = [lerp(l[0], r[0], .2 + u * .6), top[1] + 7]; I.pen(I.curve([s0, [lerp(s0[0], e[0], .75), lerp(s0[1], e[1], .4)], e]), (u > .55 ? 1.35 : .85), 1); }
        if (p.mouth !== 'shut') { I.g.fillStyle = '#3d1f1c'; I.g.beginPath(); I.g.ellipse(top[0], top[1] + 13, 7, 3.4, 0, 0, 7); I.g.fill(); } const mk2 = .3 + .7 * abs(vis(0)); for (const s of [-1, 1]) I.pen(I.curve([[top[0], top[1] + 3], [top[0] + s * 13 * mk2, top[1] + 8], [top[0] + s * 25 * mk2, top[1] + 3]]), 6, 0, '#8f8a80'); for (const s of [-1, 1]) I.pen(I.curve([[top[0], top[1] + 6], [top[0] + s * 13 * mk2, top[1] + 12], [top[0] + s * 26 * mk2, top[1] + 4]]), 1.5); },
      front(I, S, p, at) { disc(I, at, .6, 16.2, .5, '#3f4a46', { sq: .2, top: 13.5, dome: 2.4 }); disc(I, at, .56, 16.8, .16, '#2f3936', { sq: .17 }); } },
    detail(I, S) { vline(I, S, .05, 0, 1, 1.8); for (let i = 0; i < 4; i++) btn(I, S, -.08, .22 + i * .14, 3); hline(I, S, .4, 4.6); hline(I, S, .4, 2.4); for (const s of [-1, 1]) I.patch(S, [[s * .45, .33], [s * 1.1, .33], [s * 1.1, .15], [s * .45, .15]], '#5f5c55', 1.3, { raw: 1 }); const q = I.on(S, .9, .39); if (q[3] > .1) { I.g.strokeStyle = INK; I.g.lineWidth = 1.6; I.g.beginPath(); I.g.arc(q[0], q[1] + 8, 6, 0, 7); I.g.stroke(); for (const d of [-5, 0, 5]) I.pen([[q[0] + d * .7, q[1] + 14], [q[0] + d * 1.3, q[1] + 28]], 2, 1); } }, work: 'read', prop: 'book', carry: 'lamp',
  },
  caul: { // the Senior Administrator
    skin: '#dfcfb4', hair: '#e3dccb', browCol: '#8b8477', coat: '#474246', long: 1, sleeve: '#474246', cuff: G.brass, trouser: '#2f2b2c', shoe: '#231d1c', slim: 1, dark: .06,
    sh: 0, shW: 15, shY: 136, hip: 5.5, legY: 76, legW: 5, arm: 30, slW: 5.8, folds: folds(5, .3),
    body: [[6, 21.5, 18.5], [36, 19.5, 16], [66, 16.5, 13], [88, 14.5, 11], [108, 16.5, 11.5], [126, 17.5, 11], [138, 14, 9], [144, 7, 6.5], [151, 6.6, 6.2]],
    head: { y: 168, h: 17.5, w: 10.8, d: 13.4, jaw: .8, fwd: 2, neck: 4.6, nose: { l: .5, y: -.3, r: 1.7, hump: 1.05 }, line: a => a < .4 ? .85 : a < 1.3 ? .85 - (a - .4) * .18 : a < 2.15 ? .55 : .15, vol: 1.18, volW: 1.12, part: .2, strand: '#8d867a', lines: 2, gaunt: 1, lid: .7, specs: 'mono', specR: 1, specCol: '#8a6630', mouthW: .23, smile: -.6, browUp: .01 },
    detail(I, S) { vline(I, S, .16, 0, .9, 1.7); for (let i = 0; i < 6; i++) { btn(I, S, .3, .42 + i * .075, 2.4); btn(I, S, -.02, .42 + i * .075, 2.4); } I.patch(S, [[-1.0, .83], [-.62, .87], [.25, .56], [.95, .41], [1.35, .37], [1.35, .31], [.9, .35], [.1, .5]], G.red, 1.5, { hatch: { ang: .6, gap: 2.3, w: .8, shade: u => .2 + u * .6 } }); hline(I, S, .875, 1.8); hline(I, S, .05, 1.2); const q = I.on(S, .62, .72); if (q[3] > .2) { btn(I, S, .62, .72, 6, G.brass); btn(I, S, .62, .72, 3, G.green); } }, work: 'watch', prop: 'cane', always: 'cane',
  },
  courier: {
    skin: '#d2a884', hair: '#33241e', coat: '#56685d', sleeve: '#56685d', cuff: G.brass, trouser: '#3d3b3a', shoe: '#2b211d', slim: 1,
    sh: 0, shW: 13, shY: 108, hip: 5.5, legY: 64, legW: 5.4, arm: 23, slW: 5, folds: () => 0,
    body: [[56, 15, 12], [66, 14.5, 11.5], [78, 13, 10.5], [92, 14.5, 11], [104, 15, 10.5], [111, 11, 8.5], [118, 6, 5.8]],
    head: { y: 134, h: 16, w: 12.4, d: 13, fwd: 2, nose: { l: .22, y: -.12, r: 1.7, hump: .3 }, line: a => a < 1.4 ? .7 : a < 2.15 ? .5 : .22, vol: 1.05, volW: 1.07, strand: '#120b09', eye: 1.15, front(I, S, p, at) { disc(I, at, .62, 12.6, .55, '#8d3338', { sq: .2, top: 12 }); disc(I, at, .62, 12.9, .12, G.brass, { sq: .18 }); } },
    detail(I, S) { vline(I, S, 0, 0, .9, 1.4); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) btn(I, S, s * .32, .2 + i * .115, 2.1); hline(I, S, .3, 3); hline(I, S, .88, 1.6); }, carryFiles: 1,
  },
  hob: { // at war with the printer
    skin: '#dcb28c', hair: '#5a3d2b', coat: '#d6c8a8', sleeve: '#d6c8a8', trouser: '#5d5148', shoe: '#34271f',
    sh: 0, shW: 16.5, shY: 110, hip: 7, legY: 56, legW: 7, arm: 24.5, slW: 5.8, folds: folds(3, .2),
    body: [[48, 19, 17.5, 2], [60, 21.5, 20, 4], [74, 22, 20.5, 5], [90, 20, 15.5, 2], [104, 19, 12.5], [112, 14, 10], [117, 7, 7]],
    head: { y: 135, h: 17, w: 14.6, d: 14.5, jaw: 1.08, fwd: 3, neck: 6.4, nose: { l: .3, y: -.14, r: 3.3, hump: .2, col: '#cf8f70' }, line: a => a < 1.15 ? .99 : a < 2.15 ? .66 : .25, vol: .98, volW: 1.14, strand: '#26160e', browW: 4, lines: 1, mouthW: .28, smile: -.8,
      stache(I, S, p, at, vis) { if (vis(0) < 0) return; for (const s of [-1, 1]) { const L = [[0, .34], [s * .3, .34], [s * .45, .29], [s * .3, .275], [0, .285]].map(([a, t]) => I.on(S, a, t, 1.05)); I.poly(L, '#5a3d2b', 1.3); } } },
    detail(I, S) { for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 8; i++) L.push([s * lerp(.62, .45, i / 8), i / 8 * .92]); I.line(S, L, 5.6, 1); I.g.save(); const old = INK; I.g.restore(); const M = L.map(([a, t]) => I.on(S, a, t)).filter(q => q[3] > .02); if (M.length > 1) I.pen(M, 3.4, 1, G.red); } vline(I, S, 0, 0, .9, 1.2); for (let i = 0; i < 4; i++) btn(I, S, 0, .22 + i * .17, 1.7, G.paper); hline(I, S, .03, 4); collar(I, S, .34, '#e9e0cb'); }, rolled: 1, cuff: '#dcb28c', guard: 1, slim: 1,
  },
  quist: { // has been waiting
    skin: '#dcc9ab', hair: '#cfc8b8', browCol: '#a59d8d', coat: '#5e5860', sleeve: '#5e5860', cuff: '#46404c', trouser: '#6a645b', shoe: '#2d2522', stoop: 7,
    sh: 0, shW: 14, shY: 112, hip: 6, legY: 62, legW: 5.4, arm: 26, slW: 5.4, folds: folds(5, .4),
    body: [[26, 21, 18], [46, 19, 16], [68, 16, 13], [84, 14.5, 11.5], [100, 16.5, 11.5], [112, 16, 10.5], [119, 10, 8.5], [123, 6.5, 6.5]],
    head: { y: 140, h: 17, w: 12, d: 13, jaw: .88, fwd: 5, nose: { l: .4, y: -.26, r: 2.2, hump: .7 }, line: a => a < 1.1 ? .74 : a < 2.15 ? .5 : .1, vol: 1.03, volW: 1.16, strand: '#8b8375', lines: 2, lid: .85, smile: .8, bags: 1,
      face(I, S, p, at, vis) { for (const s of [-1, 1]) { const L = [[s * 1.35, .56], [s * .95, .42], [s * .85, .2], [s * 1.2, .12], [s * 1.55, .3], [s * 1.6, .5]]; if (vis(s * 1.2) > .1) { const q = L.map(([a, t]) => I.on(S, a, t, 1.09)); I.poly(I.curve([...q, q[0]]), '#cfc8b8', 1.3, { hatch: { ang: 1.3, gap: 2.4, w: .8, shade: () => .6 } }); } } },
      front(I, S, p, at) { disc(I, at, .64, 20, .05, '#3a3438', { sq: .2, dark: .2 }); disc(I, at, .7, 12.4, 1.25, '#453e44', { sq: .16, top: 13.6, dark: .1 }); disc(I, at, .7, 12.7, .2, G.red, { sq: .16 }); } },
    detail(I, S) { vee(I, S, .42, .74, G.paper); lapels(I, S, .5, .66, '#6d6675'); bow(I, S, '#3a3438', .95); vline(I, S, .03, 0, .66, 1.6); for (const t of [.42, .53, .63]) btn(I, S, .16, t, 2.6, '#2d2522'); vline(I, S, PI, 0, .45, 1.5); }, work: 'watch', prop: 'brolly', always: 'brolly',
  },
};
CAST.ottery = { // the canteen, and whatever people leave in it
  skin: '#c99872', hair: '#d9d3c4', browCol: '#8f887b', coat: '#4d6b62', sleeve: '#4d6b62', cuff: '#e9e0cb', trouser: '#3a302e', shoe: '#33241f', skirt: 1,
  sh: 0, shW: 16, shY: 104, hip: 5.5, legY: 58, legW: 5.4, arm: 23.5, slW: 6.6, folds: folds(7, .35), stance: 6,
  body: [[6, 27, 24], [24, 27.5, 25], [46, 27, 25, 1], [62, 25, 23, 2], [78, 23, 19, 2], [92, 22.5, 17, 1.5], [101, 19, 13, 1], [108, 13, 10], [114, 7, 6.5]],
  head: { y: 131, h: 16, w: 15.4, d: 15, jaw: 1.12, fwd: 2, neck: 5.8, nose: { l: .2, y: -.15, r: 2.8, hump: .15, col: '#bd7f5c' }, line: a => a < 1.2 ? .76 - a * .08 : a < 2.15 ? .5 : .24, vol: 1.12, volW: 1.12, strand: '#8f887b', lines: 1, smile: 1.3, mouthW: .32, eye: 1.08, lash: 1,
    front(I, S, p, at, mk, hy) { const col = '#b0483f', b = at(0, 1.42, -.18); const N = 26, HS = mk([[-.1, 1.18, 1.18, 0], [.35, 1.2, 1.2, -.02], [.8, .95, 1.0, -.06], [1.16, .3, .34, -.1]]), lo = [], hi = []; for (let i = 0; i <= N; i++) { const ph = lerp(-PI / 2, PI / 2, i / N), az = abs(((ph - hy + 3 * PI) % (2 * PI)) - PI); lo.push(I.face(HS, ph, lerp(.44, .12, clamp(az / 2)))); hi.push(I.face(HS, ph, lerp(.5, 1, cos(ph)))); } /* a headscarf, knotted on top */
      I.poly([...lo, ...hi.reverse()], col, 1.7, { hatch: { ang: .7, gap: 2.5, w: .9, shade: u => .1 + u * .75 } }); for (let i = 2; i < N; i += 4) { const q = lo[i], r = hi[N - i]; for (const k of [.3, .66]) { I.g.fillStyle = '#ecdcb6'; I.g.beginPath(); I.g.arc(lerp(q[0], r[0], k), lerp(q[1], r[1], k), 2, 0, 7); I.g.fill(); } }
      for (const s of [-1, 1]) I.poly(I.curve([[b[0], b[1] + 4], [b[0] + s * 13, b[1] - 9], [b[0] + s * 18, b[1] + 1], [b[0], b[1] + 5]]), col, 1.5); I.poly([[b[0] - 4, b[1] - 2], [b[0] + 4, b[1] - 2], [b[0] + 4, b[1] + 7], [b[0] - 4, b[1] + 7]], col, 1.4); } },
  detail(I, S) { I.patch(S, [[-.62, .9], [.62, .9], [.7, .56], [1.05, .5], [.95, .04], [-.95, .04], [-1.05, .5], [-.7, .56]], '#e6dcc4', 1.6, { hatch: { ang: 1.3, gap: 3.2, w: .6, shade: u => u * .8 } }); hline(I, S, .54, 5); hline(I, S, .54, 2.8); I.patch(S, [[-.4, .4], [.4, .4], [.36, .24], [-.36, .24]], '#d8ccb0', 1.3, { raw: 1 }); for (const [a, t] of [[-.1, .7], [.25, .66], [.5, .16]]) I.patch(S, [[a - .07, t], [a, t + .03], [a + .08, t], [a, t - .02]], '#a9774d', .8); btn(I, S, -.45, .82, 4.6); hline(I, S, .04, 1.5); }, work: 'cup', prop: 'cup',
};
CAST.almost = { ...CAST.visitor, scarf: G.green, coat: '#5a626b', sleeve: '#5a626b', cuff: '#474e56', hair: '#4a3a30', head: { ...CAST.visitor.head, wild: 0, vol: 1.1, line: a => a < .55 ? .84 : a < 1.25 ? .82 - (a - .55) * .2 : a < 2.15 ? .5 : .2 } }; // the person the visitor almost became
export function curl(I, c, r, col) { const R = r * UNIT * .62, o = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; o.push([c[0] + cos(a) * R * (1 + .07 * sin(i * 3)), c[1] + sin(a) * R]); } I.poly(o, col, 1.5); for (let k = 0; k < 2; k++) { const L = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 4.6 + c[0] * .3 + k * 2, q = R * (.82 - i / 16 * .6); L.push([c[0] + cos(a) * q, c[1] + sin(a) * q]); } I.pen(L, 1.1, 1, '#1a0f0c'); } }

// ---------------------------------------------------------------------------
// ANIMATION TABLES -> { name: { fps, loop, frames:[pose...] } }
export function animations(id, C) {
  const A = {}, add = (n, frames, fps, o = {}) => A[n] = { frames, fps, ...o };
  const y = C.shY, sw = C.shW, chest = y - 14, hr = (a, h, b) => [-sw + a, h, b], hl = (a, h, b) => [sw + a, h, b];
  const hold = C.always ? { hl: hl(id === 'moll' ? 10 : 3, y * .56, 17), kl: 'hold', pl: C.always } : (id === 'visitor' || id === 'almost') ? { hl: [sw + 5, y - 52, 2], kl: 'hold', pl: 'case' } : {};
  if (C.carry) Object.assign(hold, { hl: hl(5, y * .52, 14), kl: 'hold', pl: C.carry });
  const base = { ...hold, ...(id === 'thrane' ? { hr: hr(9, 88, 13), hl: hl(-9, 87, 14), kr: 'hold', kl: 'rest' } : id === 'caul' ? { hr: hr(6, 82, -11) } : id === 'marrow' ? { hr: hr(10, 74, 20), hl: hl(-10, 74, 20) } : {}) };
  const f = o => ({ ...base, ...o });
  const breath = [0, .35, .8, 1, .85, .5, .15, 0];
  if (id === 'courier') {
    const cr = { hr: hr(6, 68, 17), hl: hl(-6, 68, 17), kr: 'hold', kl: 'hold', pl: 'files' };
    add('idle', breath.slice(0, 4).map(b => ({ ...cr, breath: b })), 4); walk('walk', 72, cr, 8); walk('walkFront', 0, cr, 8); return A;
  }
  function walk(n, yaw, o, N = 8) {
    const st = C.skirt || C.long ? 13 : 21 * (C.legY / 70), fr = [];
    for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, s = sin(a), c = cos(a), arm = 17 * s; fr.push({ ...o, yaw, fr: [s * st, Math.max(0, c) * 8], fl: [-s * st, Math.max(0, -c) * 8], bob: abs(c) * 2.4 - 1.2, lean: 2.5 * sin(yaw * PI / 180), head: yaw % 180 ? -yaw * .12 : 0, nod: abs(c) * 2, hr: o.hr || [-(sw + 3), y - C.arm * 1.75 + abs(arm) * .15, -arm], hl: o.pl === 'case' ? [sw + 4.5, y - 52 + c * .8, arm * .28] : o.hl || [sw + 3, y - C.arm * 1.75 + abs(arm) * .15, arm] }); }
    add(n, fr, 10, { loop: 1 });
  }
  const you = id === 'visitor' || id === 'almost', sq = you ? { yaw: 0 } : {}; /* the visitor meets the camera squarely, coming and going */
  add('idle', breath.map(b => f({ ...sq, breath: b })), 4, { loop: 1 });
  add('blink', [...(you ? [] : [f({ open: .4, breath: .2 })]), f({ ...sq, open: 0, breath: .2 })], 12);
  if (you) {
    add('idleSide', [0, .6, 1, .5].map(b => f({ yaw: 78, breath: b })), 4, { loop: 1 }); add('blinkSide', [f({ yaw: 78, open: 0, breath: .3 })], 10);
    add('idleBack', [0, .6, 1, .5].map(b => f({ yaw: 180, breath: b })), 4, { loop: 1 });
    walk('walkFront', 0, hold); walk('walk', 80, hold); walk('walkBack', 180, hold);
    if (id === 'visitor') { /* on the diagonal: half turned, to whichever side */ walk('walkFrontTilt', 18, hold); walk('walkBackTilt', 162, hold); add('idleTilt', [0, .6, 1, .5].map(b => f({ yaw: 18, breath: b })), 4, { loop: 1 }); add('blinkTilt', [f({ yaw: 18, open: 0, breath: .3 })], 10); add('idleBackTilt', [0, .6, 1].map(b => f({ yaw: 162, breath: b })), 3, { loop: 1 }); }
    add('turnFS', [f({ yaw: 42, head: 18 }), f({ yaw: 62, head: 10 })], 14); add('turnSB', [f({ yaw: 105, head: 18 }), f({ yaw: 132, head: 14 })], 14);
    add('reach', [f({ yaw: 40, hr: hr(6, 84, 14), kr: 'open' }), f({ yaw: 44, hr: hr(8, 100, 34), kr: 'point', lean: 4 })], 8, { hold: 1 });
    add('surprise', [f({ wide: 1, brow: 1, mouth: 'o', bob: 1 }), f({ wide: 1, brow: 1.8, mouth: 'O', bob: 3.5, hr: hr(-2, 112, 12), kr: 'open' })], 8, { hold: 1 });
    add('listen', [f({ yaw: 40, tilt: 3, breath: .2 }), f({ yaw: 40, tilt: 4, breath: .8, gy: -.2 })], 2, { loop: 1 }); 
    add('talk', ['e', 'a', 'shut', 'o'].map((m, i) => f({ yaw: 40, mouth: m, nod: [0, 4, 1, 3][i], hr: hr(4, 84 + i * 2, 18 + i), kr: 'open' })), 7, { loop: 1 });
    add('read', [f({ nod: 20, gy: 1, hr: hr(10, 98, 21), kr: 'hold', pr: 'paper' }), f({ nod: 20, gy: 1, gx: .4, breath: .7, hr: hr(10, 98.6, 21), kr: 'hold', pr: 'paper' })], 1.5, { loop: 1 });
    /* these six fill the sheet's last row exactly (64 cells): one more would make it too tall for some phones */
    add('wave', [f({ yaw: 24, hr: hr(-33, y + 22, 8), kr: 'open', mouth: 'e', brow: 1 }), f({ yaw: 24, hr: hr(-22, y + 30, 9), kr: 'open', mouth: 'e', brow: 1, tilt: 3 })], 5, { loop: 1 });
    add('sit', [{ yaw: 62, sit: 1, bob: 50 - C.legY, breath: .3, fr: [32, 0], fl: [28, 0], hr: [-7, 60, 24], hl: [7, 61, 25], head: -8, smile: .4 }], 1, { loop: 1 });
    const low = (h, o) => ({ yaw: 70, sit: 1, bob: h - C.legY, fr: [10, 0], fl: [24, 0], hl: [8, h + 15, 27], kr: 'open', gy: 1, smile: 1, ...o });
    add('stoop', [low(40, { lean: 12, nod: 10, hr: [-6, 50, 38] })], 9); add('crouch', [low(13, { lean: 24, nod: 6, hr: [-6, 33, 50] }), low(13, { lean: 26, nod: 8, hr: [-6, 27, 60], breath: .6 })], 2.4, { loop: 1 });
    return A;
  }
  add('look', [f({ head: -16, gx: -.6 }), f({ head: -44, gx: -.9 }), f({ head: -46, gx: -.9, breath: .7 }), f({ head: -14 }), f({ head: 26, gx: .7 }), f({ head: 40, gx: .9, breath: .6 }), f({ head: 16 })], 5, { dur: [1, 4, 5, 1, 1, 6, 1] });
  const smug = id === 'pip' ? { brow: .8 } : {};
  add('talk', [['e', 0, 0], ['a', 5, 1], ['shut', 2, .6], ['o', 6, .3], ['a', 3, .8], ['e', -2, .5]].map(([m, n, b], i) => f({ ...smug, mouth: m, nod: n, breath: b, yaw: 20, ...(C.always || id === 'thrane' ? {} : { hr: hr(1, chest - 8 + (i % 3) * 3, 20 + i % 2), kr: 'open' }) })), 7, { loop: 1 });
  add('gesture', [f({ mouth: 'a', hr: hr(-8, y - 24, 22), kr: 'open' }), f({ mouth: 'e', hr: hr(-20, y - 14, 24), kr: 'open', head: -10 }), f({ mouth: 'a', hr: hr(-35, y - 4, 22), kr: 'point', head: -18, lean: -1 }), f({ mouth: 'o', hr: hr(-35, y - 6, 22), kr: 'point', head: -14, lean: -1 }), f({ mouth: 'shut', hr: hr(-14, y - 24, 22), kr: 'open' })], 6);
  add('listen', [f({ tilt: 4, nod: 3, breath: .2 }), f({ tilt: 5, nod: 4, breath: .8 }), f({ tilt: 4, nod: 9, breath: .5, open: .7 })], 2.2, { loop: 1 });
  add('surprise', [f({ wide: 1, brow: 1, mouth: 'o', bob: 1.5 }), f({ wide: 1, brow: 2, mouth: 'O', bob: 2.5, nod: -7, hr: hr(-4, y - 6, 15), kr: 'open' }), f({ wide: 1, brow: 2, mouth: 'O', nod: -6, hr: hr(-4, y - 7, 15), kr: 'open', breath: .8 }), f({ brow: 1, mouth: 'shut', nod: 2, tilt: 5 })], 6);
  add('turn', [f({ yaw: 12, head: -4 }), f({ yaw: 0, head: 0 })], 14);
  walk('walk', 74, C.carry || C.always ? { ...hold } : {});
  if (id === 'hob') { // the argument with the printer
    const P = [{ hr: hr(-2, 92, 24), kr: 'point', mouth: 'a', frown: 1 }, { hr: hr(-4, 100, 26), kr: 'point', mouth: 'e', frown: 1, nod: 6 }, { hr: hr(-2, 92, 24), kr: 'point', mouth: 'a', frown: 1 }, { hr: hr(6, 66, 6), hl: hl(-6, 66, 6), mouth: 'shut', frown: 1 }, { hr: hr(6, 66, 6), hl: hl(-6, 66, 6), mouth: 'shut', frown: 1, breath: 1, nod: 8 }, { hr: hr(6, 118, 20), hl: hl(-6, 118, 20), kr: 'open', kl: 'open', mouth: 'O', brow: 1.5, nod: -8 }, { hr: hr(4, 122, 20), hl: hl(-4, 122, 20), kr: 'open', kl: 'open', mouth: 'a', brow: 1.5, nod: -10 }, { hr: hr(13, 124, 18), hl: hl(-10, 66, 6), kr: 'open', open: 0, nod: 14 }];
    add('work', P.map(q => f({ yaw: 52, ...q })), 4, { loop: 1, dur: [2, 1, 2, 4, 5, 2, 3, 7] });
  } else if (C.work === 'write') add('work', [0, 1, 2, 3, 4, 5].map(i => f({ yaw: 16, nod: 24 + (i % 2), gy: 1, gx: -.3 + i * .12, hr: hr(9 + i * 1.6, 86 + (i % 2) * 1.2, 21), kr: 'hold', pr: 'pen', hl: hl(-7, 85, 18), breath: i * .1, open: .75 })), 7, { loop: 1, dur: [1, 1, 1, 1, 1, 3] });
  else if (C.work === 'stamp') add('work', [{ hr: hr(6, 84, 26) }, { hr: hr(5, 100, 27) }, { hr: hr(5, 104, 27), nod: 12 }, { hr: hr(6, 80, 27), nod: 22, bob: -1.5 }, { hr: hr(6, 78, 27), nod: 23, bob: -1.8 }, { hr: hr(6, 86, 26) }, { hr: hr(6, 86, 25), hl: hl(-2, 84, 27) }, { hr: hr(6, 86, 25), hl: hl(3, 85, 24), open: .4 }].map(q => f({ yaw: 18, nod: 18, gy: 1, open: .7, hl: hl(-8, 82, 24), kl: 'open', kr: 'hold', pr: 'stamp', ...q })), 9, { loop: 1, dur: [2, 1, 2, 1, 3, 2, 2, 4], hit: 3 });
  else if (C.work === 'letter') add('work', [0, 1, 2, 3, 4, 5].map(i => f({ yaw: 18, nod: 18, gy: 1, gx: -.5 + i * .2, hr: hr(10, 88 + sin(i) * .8, 23), kr: 'hold', pr: 'letter', pa: -.18 + i * .02, hl: i > 3 ? hl(-10, 96, 22) : hl(-9, 86, 23), kl: 'open', open: i === 4 ? 0 : .8, breath: i / 6, tilt: i > 3 ? 7 : 3 })), 3, { loop: 1, dur: [2, 2, 2, 2, 3, 3] });
  else if (C.work === 'read') add('work', [0, 1, 2, 3, 4, 5].map(i => f({ yaw: 20, nod: 17, gy: 1, gx: -.7 + i * .28, hr: hr(9, chest - 6, 22), kr: 'hold', pr: 'book', pa: -.1 + sin(i) * .02, hl: i > 3 && id !== 'moll' ? hl(-14, chest + 4 + i, 22) : base.hl || hl(-8, chest - 9, 21), kl: base.kl || 'hold', breath: i / 6 })), 3, { loop: 1, dur: [2, 2, 2, 2, 1, 2] });
  else if (C.work === 'cup') add('work', [0, 1, 2, 3, 4, 5].map(i => f({ yaw: 18, nod: 14, gy: 1, hr: hr(9, 82, 24), kr: 'hold', pr: 'cup', hl: hl(-13 + sin(i / 3 * PI) * 3, 84 + cos(i / 3 * PI) * 3, 26), kl: 'open', breath: i / 6, tilt: 3 + (i % 3), smile: .4 })), 6, { loop: 1, dur: [1, 1, 1, 1, 1, 2] });
  else add('work', [{ hr: hr(9, chest - 6, 17), nod: 16, gy: 1, kr: 'hold' }, { hr: hr(9, chest - 5, 18), nod: 20, gy: 1, kr: 'hold', open: .7 }, { hr: hr(9, chest - 5, 18), nod: 20, gy: 1, kr: 'hold', breath: .8 }, { head: 30, gx: .8, nod: -3 }, { head: 32, gx: .9, nod: -4, breath: .8 }, { open: 0, nod: 6, breath: 1 }].map(q => f(q)), 2, { loop: 1, dur: [1, 2, 3, 3, 3, 2] });
  add('stretch', [f({ hr: hr(0, y + 14, 8), kr: 'open', open: .3, nod: -6 }), f({ hr: hr(3, y + 40, 2), kr: 'open', open: 0, nod: -14, mouth: 'O', bob: 1.5 }), f({ hr: hr(1, y + 41, 0), kr: 'open', open: 0, nod: -15, mouth: 'O', bob: 2 }), f({ hr: hr(-2, y + 4, 10), kr: 'open', open: .5 })], 3);
  return A;
}
