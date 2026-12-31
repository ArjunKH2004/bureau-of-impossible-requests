// Mr Quist, from the nose to the collar, drawn large. u: 0 = as he has always been, 1 = smiling.
import { Illustrator, INK, lerp } from './rig.js';
export const SW = 800, SH = 450; let I = null;
const SKIN = '#dcc9ab', HAIR = '#cfc8b8';
export function smile(u, seed = 1, scale = 2) { // -> a canvas, SW x SH at the given scale
  I ||= new Illustrator(); I.cv.width = SW * scale; I.cv.height = SH * scale; I.begin(0, 0, seed); const g = I.g, C = p => I.curve(p), m = (a, b) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; g.setTransform(scale, 0, 0, scale, 0, 0);
  I.poly([[-9, -9], [809, -9], [809, 459], [-9, 459]], '#f0d596', 0, { hatch: { ang: .05, gap: 9, w: 1.7, col: '#b98f4a', shade: x => .3 + .4 * x } }); // he is looking into the light
  // coat, collar and tie
  I.poly(C([[-20, 470], [30, 405], [150, 372], [330, 400], [520, 398], [700, 420], [830, 470]]), '#5e5860', 5, { hatch: { ang: .9, gap: 8, w: 2.4, shade: x => .35 + x * .6 } });
  I.poly([[270, 380], [560, 380], [610, 470], [230, 470]], '#ece2cb', 4, { hatch: { ang: 1.4, gap: 9, w: 1.8, shade: x => x * .7 } }); I.poly(C([[400, 432], [330, 416], [318, 470], [500, 470], [498, 414], [430, 432], [400, 432]]), '#3a3438', 4);
  // hair behind the ear, then the face. The cheek lifts as he smiles
  I.poly(C([[-30, -20], [-26, 120], [40, 268], [150, 398], [200, 380], [120, 100], [110, -20]]), HAIR, 4.5, { hatch: { ang: 1.35, gap: 8, w: 2, shade: x => .75 - x * .3 } });
  const jaw = C([[100, -30], [104, 120], [150, 268], [214, 372], [292, 425], [400, 436], [505, 428], [562, 386], [614, 280 + 8 * u], [646 + 9 * u, 168 - 10 * u], [676, 60], [690, -30]]);
  I.poly([...jaw, [690, -40], [100, -40]], SKIN, 5.5, { hatch: { ang: 0, gap: 8, w: 2.3, shade: (x, y) => Math.max(0, x - .6 - .05 * Math.sin(y * 31)) * 1.9 + Math.max(0, y - .87) * 2.4 } });
  I.poly(C([[128, -30], [214, -30], [252, 90], [286, 250], [276, 356], [236, 366], [178, 292], [132, 150], [128, -30]]), HAIR, 5, { hatch: { ang: 1.3, gap: 7.5, w: 2.1, shade: () => .62 } }); // the whiskers
  // the folds from the nose stay short and light: long ones make a grin of it
  I.pen(C([[408, 112], m([390, 150], [382, 146]), m([382, 188], [368, 184])]), lerp(2.6, 3.4, u)); I.pen(C([[588, 108], m([598, 140], [604, 136]), m([600, 168], [612, 164])]), lerp(2.4, 3.2, u));
  // the mouth: one line, closed, and a short one under the lip
  const L = m([412, 262], [394, 247]), R = m([560, 257], [577, 241]), T = C([L, m([448, 261], [432, 265]), m([488, 262], [486, 273]), m([526, 259], [540, 262]), R]);
  I.pen(T, lerp(5.4, 6.4, u)); if (u > .3) for (const [q, d, w] of [[L, -1, 3.4], [R, 1, 3]]) I.pen(C([[q[0] + d * 5, q[1] - 9], [q[0] + d * 9, q[1] - 1], [q[0] + d * 7, q[1] + 8]]), w * (u - .3) / .7); // a dimple
  I.pen(C([m([452, 292], [450, 299]), m([486, 297], [486, 306]), m([518, 291], [521, 297])]), 3.2); I.pen(C([[458, 352], [486, 345], [516, 350]]), 2.2); // lip, chin
  // the nose, over everything
  const n = C([[478, -30], [522, 24], [558, 74], [562, 118], [530, 146], [492, 150], [450, 146], [428, 124], [434, 92], [452, 76]]); g.fillStyle = SKIN; g.beginPath(); n.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
  I.hatch(n, { ang: .5, gap: 7, w: 2.1, shade: (x, y) => y < .5 ? Math.max(0, x - .7) : Math.max(0, x * .6 + y - 1.02) * 1.6 }); I.pen(n, 5.5, 1); I.pen(C([[462, 140], [474, 128], [494, 132], [500, 144]]), 5);
  const o = document.createElement('canvas'); o.width = I.cv.width; o.height = I.cv.height; o.getContext('2d').drawImage(I.cv, 0, 0); return o;
}
