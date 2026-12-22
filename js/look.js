// THE VISITOR'S DESCRIPTION. A look is a handful of choices; every choice is redrawn through all of the visitor's
// frames by the same pen that drew the staff (js/pen), so nothing is tinted, scaled or pasted on.
import * as THREE from '../vendor/three.module.min.js';
import { Illustrator, CELL_W, CELL_H, UNIT, lerp, clamp } from './pen/rig.js';
import { drawFigure } from './pen/figure.js';
import { CAST, animations, ball, disc, curl, btn, vline, hline, lapels, vee, folds } from './pen/cast.js';
const { sin, cos, PI, abs } = Math;
const mix = (h, k, to = '#241a17') => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), a = p(h), b = p(to); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };

// name, value(s). Colours stay inside the Bureau's palette.
export const CHOICES = {
  build: { q: 'Build', o: ['Slight', 'Middling', 'Broad'] },
  skin: { q: 'Complexion', c: 1, o: [['Paper', '#eed8bb'], ['Parchment', '#e2c7a4'], ['Honey', '#cfa577'], ['Sienna', '#b58058'], ['Umber', '#92613f'], ['Walnut', '#70482f']] },
  hair: { q: 'Hair', o: ['Tousled', 'Cropped', 'Curls', 'Coils', 'Bob', 'Long', 'Bun', 'None', 'Headscarf'] },
  tone: { q: 'Hair colour', c: 1, o: [['Brown', '#6a4a34'], ['Black', '#35292a'], ['Chestnut', '#85472f'], ['Straw', '#c2a062'], ['Copper', '#b0653a'], ['Silver', '#c3bcac'], ['Ministry green', '#4a7565']] },
  beard: { q: 'Whiskers', o: ['None', 'Moustache', 'Beard'] },
  specs: { q: 'Eyeglasses', o: ['None', 'Round', 'Monocle'] },
  hat: { q: 'Hat', o: ['None', 'Bowler', 'Flat cap', 'Wide brim'] },
  cut: { q: 'Clothing', o: ['Overcoat', 'Caped coat', 'Skirted coat', 'Short jacket'] },
  coat: { q: 'Coat colour', c: 1, o: [['Brown', '#a98a5e'], ['Moss', '#6f7d5c'], ['Green', '#4a6b5e'], ['Slate', '#5f6c78'], ['Plum', '#79566a'], ['Rust', '#a0603f'], ['Charcoal', '#57504f']] },
  scarf: { q: 'Scarf', c: 1, o: [['Red', '#9a3a3e'], ['Green', '#3f6655'], ['Yellow', '#c29a4c'], ['Blue', '#506a86'], ['White', '#e9e0cb']] },
};
export const DEFAULT = { build: 1, skin: 1, hair: 0, tone: 0, beard: 0, specs: 0, hat: 0, cut: 0, coat: 0, scarf: 0 };
export const clean = l => Object.fromEntries(Object.keys(DEFAULT).map(k => [k, Number.isInteger(l?.[k]) && CHOICES[k].o[l[k]] ? l[k] : DEFAULT[k]]));
export const isDefault = l => Object.keys(DEFAULT).every(k => l[k] === DEFAULT[k]);
export const random = () => Object.fromEntries(Object.keys(DEFAULT).map(k => [k, Math.random() * CHOICES[k].o.length | 0]));
export const words = l => { l = clean(l); const n = k => CHOICES[k].o[l[k]][0].toLowerCase(), garment = ['coat', 'caped coat', 'long coat', 'jacket'][l.cut]; return { coat: `${n('coat')} ${garment}`, scarf: `${n('scarf')} scarf`, garment }; };
// the person you almost became: the same face, the other choice each time
export const almost = l => ({ ...clean(l), coat: { 0: 3, 1: 5, 2: 5, 3: 0, 4: 1, 5: 3, 6: 0 }[clean(l).coat], scarf: { 0: 1, 1: 0, 2: 3, 3: 2, 4: 0 }[clean(l).scarf], hat: 0, hair: { 0: 1, 1: 0 }[clean(l).hair] ?? clean(l).hair, specs: clean(l).specs ? 0 : 1 });

export function spec(look) {
  const L = clean(look), col = k => CHOICES[k].o[L[k]][1], V = CAST.visitor, k = [.87, 1, 1.17][L.build], coat = col('coat'), skin = col('skin'), scarf = col('scarf'), wrap = L.hair === 8, hair = wrap ? mix(scarf, .12) : col('tone'), hat = L.hat > 0;
  const strand = wrap ? '#241a17' : L.tone === 1 ? '#5d4a43' : mix(hair, .72), wear = mix(coat, .18), light = mix(coat, .16, '#f0e4c8');
  const h = { ...V.head, w: V.head.w * [.94, 1, 1.05][L.build], strand, nose: { ...V.head.nose, col: mix(skin, .16, '#c0603a') } };
  const C = { ...V, H: null, skin, hair, coat, sleeve: coat, cuff: wear, scarf, shW: V.shW * k, slW: V.slW * [.92, 1, 1.12][L.build], legW: V.legW * [.9, 1, 1.12][L.build], browCol: wrap ? mix(col('tone'), .25) : L.tone === 1 ? null : mix(col('tone'), .3), head: h };
  if (!C.browCol) delete C.browCol;
  // ---- hair
  const mass = (R, d = 0) => (I, mk) => I.turned(mk(R), hair, { gap: 2.4, dark: d, vert: 26, lw: 1.1, w: 1.7, ink: strand });
  const LONG = mass([[-1.95, .62, .3, -.62], [-1.6, 1.0, .5, -.58], [-1.0, 1.12, .72, -.42], [-.3, 1.16, .9, -.24], [.4, 1.14, 1.0, -.12], [.85, .8, .7, -.08]], .05), BOB = mass([[-.92, .98, .72, -.26], [-.75, 1.17, .92, -.22], [-.2, 1.2, 1.0, -.16], [.4, 1.14, 1.04, -.1], [.85, .8, .7, -.08]], .05), WRAP = mass([[-1.5, 1.05, .8, -.1], [-1.15, .78, .74, -.1], [-.7, .92, .84, -.16], [0, 1.1, 1.0, -.12], [.5, 1.08, 1.02, -.08], [.95, .5, .5, -.05]], .08);
  const hang = m => { h.back = (I, S, p, at, mk, hy) => { if (cos(hy) > -.2) m(I, mk); }; return (I, S, p, at, mk, hy) => { if (cos(hy) <= -.2) m(I, mk); }; };
  const ringlets = (A, B, T) => { h.back = (I, S, p, at) => { for (const [a, y, b, r] of A) curl(I, at(a, y, b), r, hair); }; return (I, S, p, at, mk, hy) => { if (cos(hy) < .2) for (const [a, y, b, r] of B) curl(I, at(a, y, b), r, hair); if (!hat) for (const [a, y, b, r] of T) curl(I, at(a, y, b), r, hair); }; };
  let tail = null; const swept = a => a < .5 ? .82 : a < 1.3 ? .81 - (a - .5) * .2 : a < 2.15 ? .52 : .2;
  if (L.hair === 1) Object.assign(h, { wild: 0, vol: 1.05, volW: 1.05, line: a => a < .6 ? .83 : a < 1.25 ? .82 - (a - .6) * .3 : a < 2.15 ? .54 : .26 });
  if (L.hair === 2) { Object.assign(h, { wild: .05, vol: 1.16, volW: 1.1, tuft: 1.4, line: a => a < 1.2 ? .8 - a * .1 : .3 }); tail = ringlets([[-1, .1, -.3, 7], [1, .1, -.3, 7], [-.95, .65, -.3, 8], [.95, .65, -.3, 8], [-.6, -.3, -.7, 6.6], [.6, -.3, -.7, 6.6]], [[0, .9, -.8, 9], [-.6, .45, -.9, 8.5], [.6, .45, -.9, 8.5], [0, .1, -1, 9], [-.45, -.3, -.9, 7], [.45, -.3, -.9, 7]], [[-.72, .92, .35, 5.6], [-.2, 1.08, .5, 5.8], [.35, 1.06, .45, 5.6], [.8, .86, .3, 5.4]]); }
  if (L.hair === 3) { Object.assign(h, { wild: .04, vol: hat ? 1.05 : 1.34, volW: 1.2, tuft: 1, line: a => a < 1.2 ? .82 - a * .06 : .34 }); const cloud = []; for (let i = 0; i < 15; i++) { const a = -.35 + i / 14 * (PI + .7); cloud.push([cos(a) * 1.26, hat ? Math.min(.45, .3 + sin(a) * .9) : .3 + sin(a) * 1.02, -.25, 5.6]); } tail = ringlets(cloud, [[0, .75, -1, 10], [-.6, .6, -.95, 9], [.6, .6, -.95, 9], [-.35, .1, -1.05, 9], [.35, .1, -1.05, 9], [-.8, .1, -.8, 7], [.8, .1, -.8, 7]], [-.85, -.5, -.12, .3, .68, .95].map((a, i) => [a, 1.24 - a * a * .42 + (i % 2) * .05, .25, 5.4])); }
  if (L.hair === 4) { Object.assign(h, { wild: 0, vol: 1.12, volW: 1.13, part: .3, line: a => a < .75 ? .72 : a < 1.15 ? .5 : .08, noEar: 1 }); tail = hang(BOB); }
  if (L.hair === 5) { Object.assign(h, { wild: 0, vol: 1.12, volW: 1.12, part: 0, line: a => a < .3 ? .84 : a < 1.15 ? .83 - (a - .3) * .34 : .06, noEar: 1 }); tail = hang(LONG); C.over = function (I, S, p) { if (cos(I.yaw) > -.2) V.over.call(this, I, S, p); }; C.dress = function (I, S, p) { if (cos(I.yaw) <= -.2) V.over.call(this, I, S, p); }; }
  if (L.hair === 6) { Object.assign(h, { wild: 0, vol: 1.08, volW: 1.07, part: 0, line: swept }); const B = ball(hat ? .15 : .98, hat ? -1.05 : -.55, 6.8, 6.2, hair); h.back = (I, S, p, at, mk, hy) => { if (cos(hy) > -.2) B(I, S, p, at); }; tail = (I, S, p, at, mk, hy) => { if (cos(hy) <= -.2) B(I, S, p, at); }; }
  if (L.hair === 7) h.line = null;
  if (wrap) { Object.assign(h, { wild: 0, vol: 1.1, volW: 1.1, noEar: 1, part: 0, line: a => a < .62 ? .82 - a * .12 : a < .92 ? .74 - (a - .62) * 2.2 : .03 }); tail = hang(WRAP); }
  if (hat) { h.wild = 0; h.vol = Math.min(h.vol || 1, 1.04); }
  // ---- whiskers
  if (L.beard && !wrap) { const wh = L.tone === 5 ? hair : mix(col('tone'), .08); h.stache = (I, S, p, at, vis) => { const d = p.mouth === 'shut' ? 0 : -1, s0 = (q, w = 1.5) => { const P = q.map(([a, t]) => { const r = I.on(S, clamp(a + S.yaw, -1.5, 1.5) - S.yaw, t, 1.05); return [r[0], r[1] + d]; }); I.poly(P, wh, w, { hatch: { ang: 1.25, gap: 2.1, w: .85, col: strand, shade: u => .4 + u * .4 } }); };
    if (L.beard === 2 && vis(0) > -.75) s0([[-1.5, .52], [-1.12, .36], [-.62, .3], [-.42, .19], [-.2, .165], [.2, .165], [.42, .19], [.62, .3], [1.12, .36], [1.5, .52], [1.45, .22], [1.0, .03], [.5, -.02], [0, -.03], [-.5, -.02], [-1.0, .03], [-1.45, .22]]);
    if (vis(0) > -.1) s0([[0, .325], [.28, .315], [.52, .25], [.66, .2], [.46, .222], [.24, .258], [0, .268], [-.24, .258], [-.46, .222], [-.66, .2], [-.52, .25], [-.28, .315]], 1.3); }; }
  if (L.specs) Object.assign(h, { specs: L.specs === 2 ? 'mono' : 1, specR: 1.02, specCol: '#7a5a2c' });
  // ---- hat, last of all
  const w = h.w * 1.16, felt = [0, '#4a4340', mix(coat, .3), '#5b4c40'][L.hat];
  const lid = L.hat === 1 ? (I, at) => { disc(I, at, .62, w * 1.24, .05, felt, { sq: .2, dark: .15 }); disc(I, at, .67, w * .98, .52, felt, { sq: .18, top: w * .86, dome: 2.6 }); disc(I, at, .67, w * 1.0, .13, '#2c2524', { sq: .18 }); } : L.hat === 2 ? (I, at, hy) => { const f = at(0, .6, .75), s = sin(hy); if (cos(hy) > -.3) I.poly(I.curve([[f[0] - (13 + 2 * abs(s)) * UNIT * .9 + s * 14, f[1] - 2], [f[0] + s * 26, f[1] + 11], [f[0] + (13 + 2 * abs(s)) * UNIT * .9 + s * 14, f[1] - 2], [f[0], f[1] - 9], [f[0] - (13 + 2 * abs(s)) * UNIT * .9 + s * 14, f[1] - 2]]), mix(felt, .25), 1.6, { hatch: { ang: .1, gap: 2.2, w: .8, shade: () => .7 } }); disc(I, at, .62, w * 1.03, .2, felt, { sq: .16, top: w * 1.2, dome: 1.9 }); const b = at(0, .98, .1); I.g.fillStyle = felt; I.g.beginPath(); I.g.ellipse(b[0], b[1] - 5, 4, 2.4, 0, 0, 7); I.g.fill(); I.pen([[b[0] - 4, b[1] - 5], [b[0], b[1] - 7.6], [b[0] + 4, b[1] - 5]], 1.3, 1); } : L.hat === 3 ? (I, at) => { disc(I, at, .6, w * 1.72, .035, felt, { sq: .2, dark: .1 }); disc(I, at, .65, w * .98, .5, felt, { sq: .16, top: w * .82, dome: 1.5 }); disc(I, at, .65, w * 1.0, .15, scarf, { sq: .16 }); } : null;
  h.front = (I, S, p, at, mk, hy) => { tail?.(I, S, p, at, mk, hy); lid?.(I, at, hy); };
  // ---- clothes
  const pockets = (I, S) => { for (const s of [-1, 1]) I.patch(S, [[s * .55, .42], [s * 1.15, .43], [s * 1.15, .385], [s * .55, .375]], wear, 1.2, { raw: 1 }); }, dark = mix(coat, .55);
  C.body = V.body; C.detail = (I, S) => { vline(I, S, .04, 0, .8, 1.6); lapels(I, S, .5, .74, light); for (const t of [.38, .5, .62]) for (const s of [-1, 1]) btn(I, S, s * .28, t, 2.8, dark); hline(I, S, .055, .9); pockets(I, S); vline(I, S, PI, .0, .4, 1.5); hline(I, S, .47, 1.6, 2.2, 4.1); };
  if (L.cut === 1) { const under = C.dress; C.dress = (I, S, p) => { const N = 24, a = [], b = [], d = []; for (let i = 0; i <= N; i++) { const ph = lerp(-PI / 2, PI / 2, i / N); a.push(I.face(S, ph, .975)); const q = I.face(S, ph, .57), m = (i / N - .5) * 26; b.push([q[0] + m, q[1] + sin(i * 1.3) * 1.6]); } I.poly([...b, ...a.reverse()], light, 1.7, { hatch: { ang: 1.45, gap: 2.7, w: .85, shade: u => .1 + u * .75 } }); I.pen(b.map(q => [q[0] * .985 + 2.4, q[1] - 5]), 1, 1); if (cos(S.yaw) > -.1) { const u = I.on(S, 0, .92), v = I.on(S, 0, .57); I.pen([[u[0], u[1]], [v[0], v[1] + 1]], 1.5, 1); } under?.call(C, I, S, p); }; }
  if (L.cut === 2) { C.skirt = 1; C.stance = 5; C.legW *= .85; C.folds = folds(8, .45); C.body = [[7, 25.5, 23], [26, 23, 20.5], [50, 19.5, 17], [72, 16.5, 14], [87, 13.8, 11], [104, 16.8, 12], [120, 17.6, 11.2], [128, 12.5, 9.2], [131, 7.5, 7]]; C.detail = (I, S) => { vline(I, S, .04, 0, .84, 1.5); lapels(I, S, .46, .8, light); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) btn(I, S, s * .24, .54 + i * .065, 2.4, dark); hline(I, S, .5, 4.6); hline(I, S, .5, 2.2); hline(I, S, .05, 1.3); hline(I, S, .075, .9); for (const s of [-1, 1]) I.line(S, [[s * .6, .5], [s * .8, .64], [s * .95, .8]], 1.1); }; }
  if (L.cut === 3) { C.long = 0; C.folds = folds(3, .2); C.legW *= 1.06; C.trouser = '#625a50'; C.body = [[60, 17.6, 14.4], [70, 17.4, 14], [82, 16.4, 12.8], [94, 16.6, 12.4], [107, 18, 12.4], [120, 18.4, 11.4], [128, 13, 9.5], [131, 7.5, 7]]; C.detail = (I, S) => { vee(I, S, .42, .6, '#e9e0cb'); vline(I, S, .05, 0, .6, 1.6); lapels(I, S, .46, .58, light); for (const t of [.14, .28, .42]) btn(I, S, .16, t, 2.8, dark); hline(I, S, .07, 1); for (const s of [-1, 1]) I.patch(S, [[s * .6, .3], [s * 1.2, .31], [s * 1.2, .24], [s * .6, .23]], wear, 1.2, { raw: 1 }); }; }
  C.body = C.body.map(([y, a, b, c]) => [y, a * k, b * lerp(1, k, .8), c]);
  return C;
}

const COLS = 8, breathe = () => new Promise(r => setTimeout(r));
export const frames = look => { const C = spec(look), A = animations('visitor', C), list = [], at = {}; for (const [n, a] of Object.entries(A)) { at[n] = [list.length, a.frames.length, a.fps]; list.push(...a.frames); } return { C, list, at }; };
let pen = null; export const draw = (F, i, x, X = 0, Y = 0) => { pen ||= new Illustrator(); drawFigure(pen, F.C, F.list[i], i + 1); pen.finish(x, X, Y); };
const newSheet = n => { const c = document.createElement('canvas'); c.width = CELL_W * COLS; c.height = CELL_H * Math.ceil(n / COLS); return c; };
// draw every frame into a sheet, a few at a time so the page stays awake
export async function engrave(look, onProgress) { const F = frames(look), c = newSheet(F.list.length), x = c.getContext('2d'); let t = performance.now(); for (let i = 0; i < F.list.length; i++) { draw(F, i, x, i % COLS * CELL_W, (i / COLS | 0) * CELL_H); if (performance.now() - t > 30) { onProgress?.((i + 1) / F.list.length); await breathe(); t = performance.now(); } } return c; }
export const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
export function portrait(look) { const F = frames(look), c = document.createElement('canvas'); c.width = CELL_W; c.height = CELL_H; draw(F, 1, c.getContext('2d')); const o = document.createElement('canvas'); o.width = 184; o.height = 224; o.getContext('2d').drawImage(c, 84, 34, 160, 195, 0, 0, 184, 224); return o.toDataURL('image/png'); }

// ---- Form R-1. A specimen walks and turns beside the choices while you make them.
export function form(UI, look, today) {
  const L = clean(look), views = [['idle', 'Front'], ['walkFront', 'Walking'], ['walk', 'In profile'], ['idleBack', 'From behind']];
  const row = ([k, d]) => `<fieldset class="lk" data-k="${k}"><legend>${d.q}</legend><div>${d.o.map((o, i) => d.c ? `<label class="sw" title="${o[0]}"><input type="radio" name="lk-${k}" value="${i}" aria-label="${o[0]}" ${L[k] === i ? 'checked' : ''}><i style="background-color:${o[1]}"></i></label>` : `<label class="ch"><input type="radio" name="lk-${k}" value="${i}" ${L[k] === i ? 'checked' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>`;
  let stop = false;
  return UI.doc(`<div class="lkgrid"><div class="fig"><canvas width="${CELL_W}" height="${CELL_H}" role="img" aria-label="Your visitor, as currently described"></canvas><button class="lnk" id="lkturn">Turn round</button></div><div class="opts"><h2>Description of the Visitor</h2><div class="ref"><span>Form R-1</span><span>${today}</span></div>${Object.entries(CHOICES).map(row).join('')}<div class="act"><button class="btn alt" id="lkrand">Surprise the clerk</button><button class="btn" id="lkok">This is me</button></div></div></div>`, { cls: 'form look', setup(n, close) {
    const cv = n.querySelector('canvas'), x = cv.getContext('2d'); let F = frames(L), memo = {}, v = 0, f = 0, last = 0, busy = false;
    const show = i => { if (!memo[i]) { const c = memo[i] = document.createElement('canvas'); c.width = CELL_W; c.height = CELL_H; draw(F, i, c.getContext('2d')); } x.clearRect(0, 0, CELL_W, CELL_H); x.drawImage(memo[i], 0, 0); };
    const loop = t => { if (stop || !n.isConnected) return; requestAnimationFrame(loop); if (busy) return; const [s, c, fps] = F.at[views[v][0]]; if (t - last < 1000 / fps) return; last = t; show(s + f++ % c); };
    const redo = () => { F = frames(L); memo = {}; f = 0; show(F.at[views[v][0]][0]); }; show(0); requestAnimationFrame(loop);
    n.addEventListener('change', e => { const k = e.target.name?.slice(3); if (!(k in L)) return; L[k] = +e.target.value; if (k === 'beard' && L.beard && L.hair === 8) { L.hair = 0; n.querySelector('[name=lk-hair][value="0"]').checked = true; } if (k === 'hair' && L.hair === 8 && L.beard) { L.beard = 0; n.querySelector('[name=lk-beard][value="0"]').checked = true; } redo(); });
    n.querySelector('#lkturn').onclick = () => { v = (v + 1) % views.length; f = 0; };
    n.querySelector('#lkrand').onclick = () => { Object.assign(L, random()); if (L.hair === 8) L.beard = 0; for (const k in L) n.querySelector(`[name=lk-${k}][value="${L[k]}"]`).checked = true; redo(); };
    n.querySelector('#lkok').onclick = async e => { const b = e.currentTarget; busy = true; n.querySelectorAll('input,button').forEach(q => { q.disabled = true; }); const sheet = isDefault(L) ? null : await engrave(L, p => { b.textContent = `Engraving, ${Math.round(p * 100)}%`; }); if (n.isConnected) close({ look: L, sheet }); };
  } }).then(r => { stop = true; return r; });
}
