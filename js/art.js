// Hand-authored plates: the seal, clock faces, signage, notices and charts, drawn with the same pen everywhere.
import * as THREE from '../vendor/three.module.min.js';
import { EMBLEM } from './emblem.js';
import { sheetURL } from './figure.js';
export const INK = '#2a1f1b', PAPER = '#e9e0cc', GREEN = '#2f4d42', RED = '#8d3338', BRASS = '#b58a50', PARCH = '#d8c9a9', SAGE = '#a5a58d';
const { PI, sin, cos, max, min, floor, abs } = Math, TAU = PI * 2;
export const F = { fell: '"IM Fell Double Pica SC"', corm: '"Cormorant Garamond"', bask: '"Libre Baskerville"', mono: '"IBM Plex Mono"', hand: '"La Belle Aurore"' };
export function sheet(w, h, fn, bg) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.strokeStyle = g.fillStyle = INK; fn(g, w, h); const t = new THREE.CanvasTexture(c); t.redraw = f => { f(g, w, h); t.needsUpdate = true; }; return t; }
const txt = (g, s, x, y, f, col = INK, al = 'center', sp = 0) => { g.font = f; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.letterSpacing = sp + 'px'; g.fillText(s, x + (al === 'center' ? sp / 2 : 0), y); g.letterSpacing = '0px'; };
const L = (g, x0, y0, x1, y1, w = 1) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const arc = (g, x, y, r, a = 0, b = TAU, w = 1) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
export function hatchIn(g, gap, ang, w, x, y, R) { g.save(); g.translate(x, y); g.rotate(ang); for (let k = -R; k < R; k += gap) L(g, -R, k + sin(k) * .4, R, k, w * (.7 + .5 * abs(sin(k * 3.1)))); g.restore(); }
export function wrap(g, s, x, y, w, lh) { let l = ''; for (const wd of s.split(' ')) { if (wd === '|') { g.fillText(l, x, y); l = ''; y += lh; continue; } const t = l ? l + ' ' + wd : wd; if (g.measureText(t).width > w) { g.fillText(l, x, y); l = wd; y += lh; } else l = t; } g.fillText(l, x, y); return y + lh; }
export function border(g, x, y, w, h, s = 1) { g.lineWidth = 3 * s; g.strokeRect(x, y, w, h); g.lineWidth = s; g.strokeRect(x + 7 * s, y + 7 * s, w - 14 * s, h - 14 * s); for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.save(); g.translate(cx, cy); g.scale(sx * s, sy * s); for (const r of [14, 20, 26]) arc(g, 7, 7, r, 0, PI / 2, 1); g.restore(); } }

// THE SEAL: an open eye inside the name of the office. One outline, printed in whatever ink is asked for.
let outline;
export function seal(g, x, y, R, ink = INK, bg = null) {
  g.save(); g.translate(x, y); g.scale(R / 512, R / 512);
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 512, 0, TAU); g.fill(); }
  g.translate(-512, -512); g.fillStyle = ink; g.fill(outline ||= new Path2D(EMBLEM)); g.restore();
}
// THE DECISION: one rubber stamp for every verdict. The emblem, the words, the office; the ink says which way it went.
const VERDICT = [[/APPROVED|GRANTED|APPOINTED|ADMIT/, '#2b5a46'], [/PENDING|REQUIRED|REFERRED/, '#84530f'], [/./, RED]];
export function stampCanvas(words, office) {
  const W = 1200, H = 432, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), ink = VERDICT.find(v => v[0].test(words))[1]; g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeRect(11, 11, W - 22, H - 22); g.lineWidth = 4; g.strokeRect(31, 31, W - 62, H - 62); seal(g, 216, H / 2, 158, ink); g.fillRect(402, 58, 4, H - 116);
  // the words are broken wherever they can be printed largest
  const w = words.split(' '), font = s => `700 ${s}px ${F.bask}`, wide = t => { g.font = font(100); return g.measureText(t).width / 100; }; let best = { s: 0 };
  for (let m = 0; m < 1 << w.length - 1; m++) { const L = [w[0]]; for (let i = 1; i < w.length; i++) m >> i - 1 & 1 ? L.push(w[i]) : L[L.length - 1] += ' ' + w[i]; const s = Math.min(132, 690 / Math.max(...L.map(wide)), 226 / L.length / 1.08); if (s > best.s) best = { s, L }; }
  const { s, L } = best; g.font = font(s); L.forEach((t, i) => g.fillText(t, 786, 176 + (i - (L.length - 1) / 2) * s * 1.08)); g.fillRect(446, 312, 680, 4); let k = 40; do g.font = `600 ${k}px ${F.mono}`; while (g.measureText(office).width > 680 && --k); g.fillText(office, 786, 353);
  // a dry pad: the same specks each time for the same words
  let r = 7; for (const x of words) r = r * 31 + x.charCodeAt(0) >>> 0; const n = () => (r = Math.imul(r, 1664525) + 1013904223 >>> 0) / 2 ** 32; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { g.globalAlpha = .35 + n() * .6; g.beginPath(); g.arc(n() * W, n() * H, .8 + n() ** 5 * 7, 0, TAU); g.fill(); } return c;
}
const PRINTS = {};
export const stamp = (words, office, cls = '') => `<div class="stamp ${cls}" role="img" aria-label="Stamped: ${words.toLowerCase()}. ${office.replace('&', '&amp;')}"><img alt="" src="${PRINTS[words + office] ||= stampCanvas(words, office).toDataURL()}"></div>`;
export const sealURL = (ink = INK, r = 256) => { const c = document.createElement('canvas'); c.width = c.height = r * 2; seal(c.getContext('2d'), r, r, r, ink); return c.toDataURL(); };

const ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export function clockFace(g, x, y, R, o = {}) {
  g.save(); g.translate(x, y); g.fillStyle = o.bg || PAPER; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = g.fillStyle = INK; arc(g, 0, 0, R * .985, 0, TAU, R * .02); arc(g, 0, 0, R * .93, 0, TAU, R * .006); arc(g, 0, 0, R * .87, 0, TAU, R * .006);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; L(g, cos(a) * R * .87, sin(a) * R * .87, cos(a) * R * .93, sin(a) * R * .93, i % 5 ? R * .006 : R * .02); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU * (o.rev ? -1 : 1); g.save(); g.rotate(a); txt(g, o.nums ? o.nums[i] : ROM[i], 0, -R * .74, `700 ${R * .19}px ${F.corm}`); g.restore(); }
  arc(g, 0, 0, R * .58, 0, TAU, R * .008); g.globalAlpha = .6; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; L(g, cos(a) * R * .3, sin(a) * R * .3, cos(a) * R * (i % 2 ? .5 : .56), sin(a) * R * (i % 2 ? .5 : .56), R * .005); } g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -R * .3, R * .045, R * .1, 0, 0, TAU); g.lineWidth = R * .006; g.fillStyle = o.bg || PAPER; g.fill(); g.stroke(); g.restore(); }
  if (o.window) { g.fillStyle = PAPER; g.fillRect(-R * .34, R * .26, R * .68, R * .16); g.lineWidth = R * .01; g.strokeRect(-R * .34, R * .26, R * .68, R * .16); txt(g, o.window, 0, R * .345, `600 ${R * .095}px ${F.mono}`); }
  if (o.hands) { const [h, m] = o.hands; for (const [a, l, w] of [[(h + m / 60) / 12, .48, .035], [m / 60, .76, .022]]) { g.save(); g.rotate(a * TAU); g.fillStyle = INK; g.beginPath(); g.moveTo(-R * w * .5, R * .1); g.lineTo(-R * w, -R * l * .55); g.lineTo(0, -R * l); g.lineTo(R * w, -R * l * .55); g.lineTo(R * w * .5, R * .1); g.fill(); g.restore(); } } g.fillStyle = INK; g.beginPath(); g.arc(0, 0, R * .04, 0, TAU); g.fill(); g.restore();
}
export const sign = (a, b, o = {}) => sheet(o.w || 1024, o.h || 256, (g, w, h) => { g.fillStyle = o.bg || GREEN; g.fillRect(0, 0, w, h); g.strokeStyle = o.fg || '#dcc48f'; border(g, 12, 12, w - 24, h - 24, 1.4); const fg = o.fg || '#ead9ad'; let s = o.s || 92; g.font = `${s}px ${F.fell}`; while (g.measureText(a).width > w - 120) { s -= 3; g.font = `${s}px ${F.fell}`; } txt(g, a, w / 2, b ? h * .42 : h * .53, `${s}px ${F.fell}`, fg, 'center', 2); if (b) txt(g, b, w / 2, h * .75, `600 ${o.s2 || 34}px ${F.mono}`, fg, 'center', 3); });

export const paperBits = {
  noticeboard: () => sheet(1536, 1024, (g, w, h) => { g.fillStyle = '#5d4a39'; g.fillRect(0, 0, w, h); g.globalAlpha = .4; hatchIn(g, 7, .8, 1.4, w / 2, h / 2, 1000); hatchIn(g, 9, -.8, 1.1, w / 2, h / 2, 1000); g.globalAlpha = 1; txt(g, 'PUBLIC NOTICES', w / 2, 62, `64px ${F.fell}`, '#ead9ad', 'center', 6);
    const N = [[60, 120, 400, 380, -.02, 'OFFICE HOURS', 'The Bureau is open at all hours that have been approved.'], [520, 110, 470, 300, .015, 'REMINDER', 'Visitors may not queue on behalf of an earlier self.'], [1050, 130, 420, 420, -.01, 'LOST PROPERTY', 'One (1) afternoon. One umbrella, black. One sense of direction.'], [80, 540, 420, 420, .02, 'NOTICE 12-B', 'Regret is to be declared on arrival and collected on departure.'], [560, 450, 420, 520, -.015, 'VACANCY', 'Clerk, Room 4. Applicants should be prepared not to find it.'], [1040, 600, 430, 350, .02, 'STAFF', 'The annual photograph will be taken in 1871.']];
    for (const [x, y, W, H, r, t, b] of N) { g.save(); g.translate(x + W / 2, y + H / 2); g.rotate(r); g.fillStyle = '#1d1512aa'; g.fillRect(-W / 2 + 8, -H / 2 + 10, W, H); g.fillStyle = PAPER; g.fillRect(-W / 2, -H / 2, W, H); g.strokeStyle = INK; border(g, -W / 2 + 12, -H / 2 + 12, W - 24, H - 24, .9); txt(g, t, 0, -H / 2 + 64, `700 46px ${F.corm}`); L(g, -W * .3, -H / 2 + 94, W * .3, -H / 2 + 94, 2); g.font = `500 35px ${F.corm}`; g.textAlign = 'center'; g.textBaseline = 'middle'; wrap(g, b, 0, -H / 2 + 134, W - 76, 40); g.fillStyle = RED; g.beginPath(); g.arc(0, -H / 2 + 16, 10, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke(); g.restore(); } }),
  directory: () => sheet(768, 1152, (g, w, h) => { g.fillStyle = GREEN; g.fillRect(0, 0, w, h); g.strokeStyle = '#dcc48f'; border(g, 18, 18, w - 36, h - 36, 1.6); seal(g, w / 2, 170, 112, '#ead9ad', GREEN); txt(g, 'DIRECTORY', w / 2, 328, `68px ${F.fell}`, '#ead9ad', 'center', 6);
    [['0', 'Canteen & Lost Property'], ['1', 'Reception & Registration'], ['2', 'Temporal Affairs'], ['3', 'Emotional Affairs'], ['3½', 'Alternate Outcomes'], ['4', 'Prior Arrivals'], ['—', 'Restricted Records'], ['5', 'Office of the Administrator']].forEach(([a, b], i) => { const y = 408 + i * 86; L(g, 70, y + 41, w - 70, y + 41, 1.2); txt(g, a, 78, y, `600 42px ${F.mono}`, i === 5 ? '#8fa396' : '#ead9ad', 'left'); txt(g, b, 190, y, `700 47px ${F.corm}`, i === 5 ? '#8fa396' : '#ead9ad', 'left'); }); }),
  chart: () => sheet(1536, 1024, (g, w, h) => { border(g, 20, 20, w - 40, h - 40, 1.6); txt(g, 'A TABLE OF OUTCOMES, TAKEN & UNTAKEN', w / 2, 82, `46px ${F.fell}`, INK, 'center', 3); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; const br = (x, y, a, l, d) => { if (d > 8) return; const x1 = x + cos(a) * l, y1 = y + sin(a) * l; g.lineWidth = max(1, 9 - d * 1.15); g.setLineDash(d > 3 && R() > .55 ? [6, 6] : []); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a - .2) * l * .6, y + sin(a - .2) * l * .6, x1, y1); g.stroke(); g.setLineDash([]); if (d > 1) { arc(g, x1, y1, max(2, 9 - d), 0, TAU, 1.5); if (d === 5 && R() > .4) txt(g, String(floor(R() * 9000 + 1000)), x1 + 20, y1 - 10, `17px ${F.mono}`); } br(x1, y1, a - .16 - R() * .32, l * (.76 + R() * .12), d + 1); br(x1, y1, a + .16 + R() * .32, l * (.76 + R() * .12), d + 1); }; br(w / 2, h - 110, -PI / 2, 168, 0); g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h - 110, 46, 24, 0, 0, TAU); g.stroke(); txt(g, 'You are here, as you always were.', w / 2 + 270, h - 96, `40px ${F.hand}`, RED); }, PAPER),
  calendar: (d = '32') => sheet(512, 640, (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); border(g, 14, 14, w - 28, h - 28); g.fillStyle = RED; g.fillRect(30, 30, w - 60, 110); txt(g, 'OCTOBER', w / 2, 88, `66px ${F.fell}`, PAPER, 'center', 4); txt(g, d, w / 2, 350, `700 300px ${F.corm}`); txt(g, 'by special arrangement', w / 2, 560, `44px ${F.hand}`); }),
  portrait: () => { // the founder as he really looks, except that his face would not hold still for the plate
    const W = 640, H = 800, cy = H * .44, cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }; let im = null;
    const draw = g => {
      g.fillStyle = '#4a3a2e'; g.fillRect(0, 0, W, H); g.strokeStyle = BRASS; border(g, 14, 14, W - 28, H - 28, 2);
      const [a, x] = cv(); x.fillStyle = '#cbbb98'; x.fillRect(0, 0, W, H); x.strokeStyle = INK; hatchIn(x, 7, .7, 1.8, W / 2, cy, 340);
      if (im) { x.imageSmoothingQuality = 'high'; const z = im.width / 2560; x.drawImage(im, 92 * z, 36 * z, 160 * z, 214 * z, 320 - 82 * 2.65, 96, 160 * 2.65, 214 * 2.65);
        const [b, y] = cv(); for (let k = 0; k < 26; k++) { y.globalAlpha = 1 / (k + 1); const u = k / 25 * 2 - 1; for (let q = 0; q < H; q += 4) y.drawImage(a, 0, q, W, 4, u * 24 + sin(q * .04) * 26 + sin(q * .17) * 6, q + u * 9, W, 4); } /* dragged sideways, in waves */
        y.globalAlpha = 1; y.globalCompositeOperation = 'destination-in'; const m = y.createRadialGradient(0, 0, 88, 0, 0, 124); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); y.translate(330, 384); y.scale(1.02, .86); y.fillStyle = m; y.fillRect(-W, -H, W * 2, H * 2); x.drawImage(b, 0, 0); }
      x.globalAlpha = .2; x.fillStyle = '#6a4d30'; x.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.ellipse(W / 2, cy, 210, 270, 0, 0, TAU); g.clip(); g.drawImage(a, 0, 0); g.restore(); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(W / 2, cy, 210, 270, 0, 0, TAU); g.stroke();
      g.fillStyle = BRASS; g.fillRect(140, 672, 360, 74); txt(g, 'A. VELL · FOUNDER', 320, 711, `700 34px ${F.corm}`); }, t = sheet(W, H, draw);
    const p = new Image(); p.onload = () => { im = p; t.redraw(draw); }; p.src = sheetURL('quist'); return t; },
  clocks: o => sheet(512, 512, (g) => clockFace(g, 256, 256, 252, o)),
  sealTex: (ink, bg) => sheet(1024, 1024, g => seal(g, 512, 512, 510, ink, bg)),
};
