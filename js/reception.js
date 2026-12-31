// THE RECEPTION HALL, and the street outside it.
import * as THREE from '../vendor/three.module.min.js';
import { Mason, C } from './build.js';
import { plateMat } from './engrave.js';
import * as A from './art.js';
const { PI, sin, cos } = Math;
export const plate = (tex, x, y, z, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), plateMat(tex, o)); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; m.userData.noShade = !o.shade; return m; };
export const hands = (x, y, z, R) => { const g = new THREE.Group(); g.position.set(x, y, z); const mk = (l, w, dz) => { const p = new THREE.Group(), m = new Mason(); m.slab([[-w * .5, -l * .16], [w * .5, -l * .16], [w, l * .55], [0, l], [-w, l * .55]], .02, { c: C.black, p: 5, ink: 0 }); const q = m.build(); q.position.z = dz; p.add(q); g.add(p); return p; }; g.h = mk(R * .52, R * .045, .03); g.m = mk(R * .8, R * .03, .06); g.userData.noShade = true; g.set = min => { g.h.rotation.z = -min / 720 * PI * 2; g.m.rotation.z = -min / 60 * PI * 2; }; return g; };
export const part = (fn, x = 0, y = 0, z = 0) => { const m = new Mason(); fn(m); const q = m.build(); q.position.set(x, y, z); return q; };

export function reception(S) { // S: {scene, solids, items, ...} - filled in by rooms.js
  const m = new Mason(), H = 11.2, Z0 = 19, ZN = -20.4;
  // floor: inlaid nave, darker aisles, crimson runner to the desk
  m.pane(0, 0, 2, 16.4, 38, 'y+', { c: C.pale, p: 4 }); for (const s of [-1, 1]) { m.pane(s * 10.8, 0, 2, 5.2, 38, 'y+', { c: C.stone, p: 1 }); m.box(s * 8.1, 0, 2, .22, .012, 38, { c: C.deep }); }
  m.pane(0, .012, 7.6, 3, 19.5, 'y+', { c: C.red, p: 12, mid: 1 }); for (const s of [-1, 1]) m.box(s * 1.54, 0, 7.6, .07, .02, 19.5, { c: C.brass, p: 8 });
  // nave arcade: columns, arches, iron gallery, upper arcade, windows
  const cz = [14.5, 9.5, 4.5, -.5, -5.5, -10.5];
  for (const s of [-1, 1]) {
    for (const z of cz) m.column(s * 7.6, z, 5.4, .5);
    m.push(s * 7.6, 0, 2, s > 0 ? -PI / 2 : PI / 2); // facing the nave; local x along z
    const loc = z => (s > 0 ? 1 : -1) * (z - 2);
    const bays = []; for (let i = 0; i < 5; i++) bays.push((cz[i] + cz[i + 1]) / 2);
    m.arcade(-17, 17, 5.0, 7.6, .35, .7, bays.map(z => [loc(z), 3.7, 5.35]), { c: C.stone, p: 1 });
    m.cornice(-17, 17, 7.55, .38, {}); 
    m.arcade(-17, 17, 8.4, H + .2, .3, .6, bays.flatMap(z => [[loc(z) - 1.1, 1.5, 10], [loc(z) + 1.1, 1.5, 10]]), { c: C.pale, p: 5 });
    m.box(0, 8.28, .5, 34, .14, 1.0, { c: C.pale }); m.ironrail(-17, 17, 8.42, .9);
    for (const z of cz) { m.box(loc(z), 7.6, .55, .7, 3.7, .5, { c: C.green, p: 2 }); m.box(loc(z), 11.2, .6, .95, .3, .7, { c: C.pale }); }
    m.cornice(-17, 17, H, .38, { p: 15 });
    m.pop();
    // gallery back wall with office doors and lit windows, seen through the arches
    m.pane(s * 10.4, 8.3, 2, 34, 3.2, s > 0 ? 'x-' : 'x+', { c: C.sage, p: 16 }); for (const z of bays) { m.push(s * 10.35, 8.3, z, s > 0 ? -PI / 2 : PI / 2); m.leaf(-1.1, 0, 0, .9, 1.9, { c: C.brown }); m.pane(1.1, 1.05, .02, .9, 1.2, 'z+', { c: C.paper, p: 10 }); m.box(1.1, .36, .02, 1.1, .1, .12, { c: C.pale }); m.pop(); }
    // aisle: tiled dado, plaster, filing walls and tall leaded windows
    m.pane(s * 13.4, 1.4, 2, 38, 2.8, s > 0 ? 'x-' : 'x+', { c: C.green, p: 16 }); m.pane(s * 13.4, 5.2, 2, 38, 4.8, s > 0 ? 'x-' : 'x+', { c: C.plaster, p: 5 }); m.box(s * 13.34, 2.8, 2, .14, .16, 38, { c: C.pale, p: 0 });
    m.push(s * 13.35, 0, 0, s > 0 ? -PI / 2 : PI / 2); for (const z of [12, 7, 2, -3, -8]) { const lx = s > 0 ? z : -z; m.pane(lx, 5.1, .02, 1.5, 3.2, 'z+', { c: C.paper, p: 10 }); m.box(lx, 3.4, .06, 1.9, .16, .3, { c: C.pale }); for (const q of [-1, 1]) m.box(lx + q * .85, 3.5, .06, .2, 3.3, .2, { c: C.pale }); m.box(lx, 6.75, .06, 2.1, .3, .3, { c: C.pale, p: 9 }); } m.pop();
    m.pane(s * 10.8, 7.6, 2, 5.4, 38, 'y-', { c: C.pale, p: 14 });
    // aisle end wall beneath the landing: the two public departments
    m.push(s * 10.6, 0, -13.2); m.pane(0, 3.8, 0, 6, 7.6, 'z+', { c: C.stone, p: 1, mid: 1 }); m.doorcase(0, 0, .02, 1.7, 2.9); m.box(0, 0, .5, 2.6, .1, 1.1, { c: C.pale }); m.pop(); m.block(s * 10.6, -13.6, 6, 1);
    for (const z of [-11, -6]) m.drawers(s * 13.05, 0, z, .7, 2.1, 2.2, { ghost: 1 });
    m.block(s * 13.2, 2, .9, 38); m.block(s * 13, -8.5, 1, 8);
  }
  for (const s of [-1, 1]) for (const z of [-11, -6]) { m.push(s * 13, 0, z, -s * PI / 2); m.drawers(0, 0, 0, 2.6, 2.1, .7, { ghost: 1, s: z + s }); m.stack(-.6, 2.4, 0, 6); m.stack(.5, 2.4, .05, 9); m.pop(); }
  // barrel vault
  { const R = 7.62, n = 26, len = 38; for (let i = 0; i < n; i++) { const a0 = i / n * PI, a1 = (i + 1) / n * PI, mid = (a0 + a1) / 2, w = 2 * R * sin(PI / n / 2) + .01; m.push(cos(mid) * R, H + .9 + sin(mid) * R * .82, 2, 0, 1, 0, mid + PI / 2 * 1); const g = new THREE.PlaneGeometry(w, len), U = g.attributes.uv; for (let k = 0; k < 4; k++) U.setXY(k, (i + U.getX(k)) * w, U.getY(k) * len); g.rotateX(-PI / 2); m.add(g, { c: C.stone, p: 14, id: .2 }); m.pop(); }
    for (const z of cz) for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * PI; m.push(cos(a) * (R - .16), H + .9 + sin(a) * (R * .82 - .16), z, 0, 1, 0, a + PI / 2); m.box(0, 0, 0, 1.02, .4, .75, { c: C.pale, id: .28, p: 0 }); m.pop(); } }
  // ---- the north end: stair, landing, lunette
  const LY = 3, SW = 4.6; for (let i = 0; i < 18; i++) { const z = -8.4 - i * .28; m.box(0, i * LY / 18, z - .14 - (17 - i) * .0, SW * 2, LY / 18, .3, { c: C.pale, p: 0 }); m.box(0, i * LY / 18, z - .7, SW * 2, LY / 18 - .01, 1.0, { c: C.stone }); m.box(0, (i + 1) * LY / 18, z - .14, 2.6, .012, .29, { c: C.red, p: 0 }); }
  for (const s of [-1, 1]) { // raking stone balustrade
    for (let i = 0; i < 16; i++) { const q = i / 15, z = -8.5 - q * 4.7, y = q * 2.75 + .1; m.baluster(s * (SW + .22), y + .02, z, .74, { id: .37 }); }
    m.push(s * (SW + .22), 1.62 + .74, -10.9, 0, 1, Math.atan2(LY, 5.04)); m.box(0, -.1, 0, .34, .14, 5.7, { c: C.pale }); m.pop(); m.push(s * (SW + .22), 1.45, -10.9, 0, 1, Math.atan2(LY, 5.04)); m.box(0, -.25, 0, .3, .28, 5.6, { c: C.pale }); m.pop();
    for (let i = 0; i < 9; i++) { const q = (i + .5) / 9; m.box(s * (SW + .22), 0, -8.5 - q * 4.8, .3, q * 2.85, .56, { c: C.stone, p: 1 }); }
    m.box(s * (SW + .22), 0, -8.2, .62, 1.25, .62, { c: C.pale }); m.box(s * (SW + .22), 1.25, -8.2, .74, .12, .74, { c: C.pale }); // newel lamps
    m.cyl(s * (SW + .22), 1.37, -8.2, .05, 1.1, { c: C.brass, p: 8 }); m.lathe(s * (SW + .22), 1.4, -8.2, [[.18, 0], [.2, .06], [.06, .14], [.05, .3]], { c: C.brass, p: 8 }); m.ball(s * (SW + .22), 2.68, -8.2, .25, { c: 0xfff0c8, p: 10 }); m.ring(s * (SW + .22), 2.45, -8.2, .15, .03, { c: C.brass, p: 8, rx: PI / 2 });
    m.block(s * (SW + .22), -10.9, .5, 6); m.balustrade(s > 0 ? SW + .4 : -13.4, s > 0 ? 13.4 : -SW - .4, LY, -13.35); m.box(s * 9.1, LY - .2, -13.4, 8.6, .2, .5, { c: C.pale, p: 9 });
  }
  for (const s of [-1, 1]) m.pane(s * 6.4, 1.5, -13.3, 3.2, 3, 'z+', { c: C.stone, p: 1 });
  m.pane(0, LY, -16.9, 27, 7.2, 'y+', { c: C.pale, p: 4 });
  // the two ends of the landing: a wall each, with a dado, a cornice and a tall window
  for (const s of [-1, 1]) { m.push(s * 13.34, 0, -16.8, s > 0 ? -PI / 2 : PI / 2); m.pane(0, 9.5, 0, 7.4, 13, 'z+', { c: C.stone, p: 1, mid: 1 }); m.box(0, LY, .06, 7.4, 1.3, .1, { c: C.green, p: 16 }); m.box(0, LY + 1.3, .09, 7.4, .12, .18, { c: C.pale }); m.box(0, LY, .1, 7.4, .2, .16, { c: C.pale }); m.cornice(-3.6, 3.6, LY + 3.95, .1, { p: 15 }); m.cornice(-3.6, 3.6, H, .1, {}); m.pane(0, LY + 2.75, .03, 1.5, 2, 'z+', { c: C.paper, p: 10 }); for (const q of [-1, 1]) m.box(q * .84, LY + 1.72, .06, .18, 2.05, .2, { c: C.pale }); m.box(0, LY + 1.6, .1, 2.1, .14, .32, { c: C.pale }); m.box(0, LY + 3.72, .08, 2.1, .2, .26, { c: C.pale, p: 9 }); for (const q of [-.25, .25]) m.box(q, LY + 1.75, .06, .04, 2, .05, { c: C.black, ink: 0 }); m.box(0, LY + 2.9, .06, 1.5, .04, .05, { c: C.black, ink: 0 }); m.pop(); }
  // north wall and the great clock
  m.pane(0, 11, ZN, 27, 16, 'z+', { c: C.stone, p: 1, mid: 1 }); for (const s of [-1, 1]) { m.push(0, LY, 0); m.column(s * 5.2, ZN + .7, 8.2, .52, { solid: 0, drum: 2.6 }); m.column(s * 12, ZN + .7, 8.2, .52, { solid: 0, drum: 2.6 }); m.pop(); }
  m.cornice(-13.4, 13.4, H, ZN + .5, { p: 9 }); m.cornice(-13.4, 13.4, LY + 3.95, ZN + .1, { p: 15 });
  m.push(0, 0, ZN + .02); for (let i = 0; i < 32; i++) { const a = (i + .5) / 32 * PI * 2; m.push(cos(a) * 2.8, H + 3.4 + sin(a) * 2.8, .1, 0, 1, 0, a - PI / 2); m.box(0, -.3, 0, .53, .58, .5, { c: i % 2 ? C.pale : C.stone }); m.pop(); } m.pop();
  for (const s of [-1, 1]) for (const [x, w] of [[8.6, 2.2]]) { m.push(s * x, 8.55, ZN + .05); m.pane(0, 1.1, .02, w, 2.4, 'z+', { c: C.paper, p: 10 }); for (const q of [-1, 1]) m.box(q * (w / 2 + .1), -.1, 0, .24, 2.5, .24, { c: C.pale }); m.box(0, -.25, .06, w + .7, .18, .4, { c: C.pale }); m.pop(); }
  // landing doors: Records (left) and the lift (right); between them, a doorcase with nothing in it
  m.push(-8.6, LY, ZN + .04); m.doorcase(0, 0, 0, 1.7, 2.8, { c: C.stone }); m.pane(0, 1.4, .04, 1.7, 2.8, 'z+', { c: C.black, ink: 1 }); m.pop();
  m.push(8.6, LY, ZN + .04); m.box(0, 0, 0, 2.9, 3.4, .3, { c: C.green, p: 2 }); m.box(0, 0, .12, 2.1, 2.75, .14, { c: C.black, p: 5 }); m.box(0, 3.4, .05, 3.2, .16, .5, { c: C.brass, p: 8 }); m.slab([[-1.5, 3.56], [1.5, 3.56], [1.2, 4.1], [.5, 4.45], [-.5, 4.45], [-1.2, 4.1]], .16, { c: C.green, p: 0 }); m.ring(0, 3.6, .22, .62, .04, { c: C.brass, p: 8, arc: PI }); for (let i = 0; i < 8; i++) { const a = i / 7 * PI; m.box(cos(a) * .5, 3.58 + sin(a) * .5, .2, .05, .05, .03, { c: C.brass, p: 8 }); } m.pop();
  // the desk
  m.desk(0, -3.4, 5, 1.15, 1.12); for (const s of [-1, 1]) { m.push(s * 2.85, 0, -4.3, -s * PI / 2.0); m.desk(0, 0, 2, .9, 1.12); m.pop(); m.lamp(s * 2.05, 1.12, -3.5); m.box(s * 2.85, 1.12, -5.0, .7, .5, .5, { c: C.brown, p: 3 }); }
  m.block(0, -4.4, 5.4, 2.2);
  m.stack(1.35, 1.12, -3.55, 7); m.stack(-1.3, 1.12, -3.65, 4); m.lathe(-.95, 1.12, -3.2, [[.06, 0], [.07, .06], [.03, .1]], { c: C.black, seg: 10 });
  // the canteen door, in the east aisle between the windows, with a sign hung out where it can be seen from the hall
  m.push(13.3, 0, 4.5, -PI / 2); m.doorcase(0, 0, 0, 1.5, 2.5, { ped: 0 }); m.leaf(0, 0, .02, 1.5, 2.5, { c: C.red }); m.pane(0, 1.86, .12, .74, .6, 'z+', { c: C.paper, p: 10 }); m.pop(); m.pane(11.9, .013, 4.5, 2.2, 1.5, 'y+', { c: C.red, p: 12, mid: 1 });
  m.box(12.2, 3.72, 4.5, 2.3, .07, .07, { c: C.black, p: 5 }); m.box(12.95, 3.2, 4.5, .05, .55, .05, { c: C.black, p: 5 }); for (const x of [11.3, 12.7]) m.box(x, 3.55, 4.5, .03, .2, .03, { c: C.black, p: 5 });
  // hanging queue board
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) m.ring(s * 1.3, 5.35 + i * .24, -4.6, .06, .018, { c: C.black, p: 5, seg: 8, ts: 4, ry: i % 2 ? PI / 2 : 0, id: .5 }); m.box(0, 4.1, -4.6, 3.3, 1.2, .28, { c: C.deep, p: 0 }); m.box(0, 5.3, -4.6, 3.5, .1, .4, { c: C.brass, p: 8 }); m.box(0, 4.02, -4.6, 3.5, .1, .4, { c: C.brass, p: 8 });
  // token machine
  m.push(-4.3, 0, -1.6); m.box(0, 0, 0, .8, .16, .7, { c: C.black }); m.box(0, .16, 0, .62, .5, .52, { c: C.green, p: 2 }); m.box(0, .66, 0, .74, .08, .64, { c: C.brass, p: 8 }); m.box(0, .74, 0, .66, .85, .5, { c: C.green, p: 0 }); m.slab([[-.33, 1.59], [.33, 1.59], [.2, 1.85], [-.2, 1.85]], .3, { c: C.brass, p: 8 }); m.ball(0, 1.95, -.15, .12, { c: C.brass, p: 8 }); m.box(0, .95, .26, .34, .1, .04, { c: C.black }); m.ring(0, 1.28, .26, .17, .03, { c: C.brass, p: 8 }); m.pop(); m.block(-4.3, -1.6, .8, .7);
  // furniture of waiting
  m.bench(-5.6, 7, 2.6, PI / 2); m.bench(5.6, 9, 2.6, -PI / 2); m.bench(-5.6, 11.2, 2.6, PI / 2);
  // directory stand, noticeboard
  m.push(-3.9, 0, 4.6, .32); m.box(0, 0, 0, 1.1, .12, .6, { c: C.black }); m.box(0, .12, -.05, .16, .8, .16, { c: C.brass, p: 8 }); m.box(0, .75, 0, 1.5, 2.2, .12, { c: C.brown, p: 3 }); m.box(0, 2.95, 0, 1.7, .12, .24, { c: C.brass, p: 8 }); m.block(0, 0, 1.4, .5); m.pop();
  m.push(4.3, 0, 4.2, -.3); for (const s of [-1, 1]) { m.box(s * 1.35, 0, 0, .14, 2.65, .14, { c: C.brown, p: 3 }); m.ball(s * 1.35, 2.74, 0, .11, { c: C.brass, p: 8 }); m.box(s * 1.35, 0, 0, .16, .1, .7, { c: C.brown, p: 3 }); } m.box(0, .75, 0, 2.7, 1.85, .1, { c: C.brown, p: 13 }); m.slab([[-1.5, 2.6], [1.5, 2.6], [1.1, 2.8], [0, 2.95], [-1.1, 2.8]], .14, { c: C.brown, p: 13 }); m.block(0, 0, 2.8, .4); m.pop();
  // telephone table
  m.push(6.2, 0, .1); m.lathe(0, 0, 0, [[.3, 0], [.3, .05], [.08, .12], [.06, .75], [.34, .8], [.36, .86], [0, .86]], { c: C.brown, p: 0 }); m.box(0, .86, 0, .3, .1, .26, { c: C.black, p: 5 }); m.pop(); m.block(6.2, .1, .6, .6);
  // longcase clock
  m.push(4.6, 0, -6.2); m.box(0, 0, 0, 1, .7, .62, { c: C.brown, p: 3 }); m.box(0, .7, 0, .72, 1.5, .5, { c: C.brown, p: 3 }); m.box(0, .85, .24, .46, 1.2, .04, { c: C.black }); m.box(0, 2.2, 0, 1, .1, .66, { c: C.walnut, p: 13 }); m.box(0, 2.3, 0, .94, .98, .58, { c: C.brown, p: 3 }); m.slab([[-.56, 3.28], [.56, 3.28], [.3, 3.55], [0, 3.72], [-.3, 3.55]], .3, { c: C.walnut, p: 13 }); m.pop(); m.block(4.6, -6.2, 1, .7);
  // the printing engine Mr Hob is not on terms with
  m.push(-10.9, 0, 1.2); m.box(0, 0, 0, 1.8, .14, 1.1, { c: C.black }); for (const s of [-1, 1]) { m.slab([[s * .8 - .07, .14], [s * .8 + .07, .14], [s * .8 + .07, 1.7], [s * .8 - .07, 1.7]], .9, { c: C.iron, p: 5 }); m.ring(s * .95, 1, 0, .42, .045, { c: C.brass, p: 8, ry: PI / 2 }); for (let i = 0; i < 3; i++) m.box(s * .95, .62, 0, .03, .76, .03, { c: C.brass, p: 8 }); } for (const [y, r, c] of [[.6, .24, C.black], [1.05, .19, C.brass], [1.45, .24, C.iron]]) m.cyl(0, y, 0, r, 1.55, { rz: PI / 2, c, p: 8 }); m.box(0, 1.7, 0, 1.8, .1, 1, { c: C.brown, p: 13 }); m.box(0, .45, .62, 1.2, .05, .5, { c: C.brass, p: 8 }); m.pane(0, .56, .62, 1, .44, 'y+', { c: C.paper }); m.stack(-.5, 1.8, 0, 8); m.pop(); m.block(-10.9, 1.2, 2, 1.2);
  // chandeliers
  for (const z of [6.5, -5]) { m.push(0, 2.1, 0); m.cyl(0, 9.6, z, .025, 9, { c: C.black, p: 5 }); m.ring(0, 8.7, z, 1.5, .06, { c: C.brass, p: 8, rx: PI / 2 }); m.ring(0, 9.4, z, .75, .045, { c: C.brass, p: 8, rx: PI / 2 }); m.lathe(0, 8.2, z, [[.02, 0], [.2, .2], [.09, .45], [.24, .75], [.05, 1.4]], { c: C.brass, p: 8 }); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; m.cyl(cos(a) * 1.5, 8.74, z + sin(a) * 1.5, .05, .1, { c: C.brass, p: 8, seg: 8 }); m.ball(cos(a) * 1.5, 8.98, z + sin(a) * 1.5, .14, { c: 0xfff0c8, p: 10, seg: 8 }); if (i % 2) { m.push(cos(a) * .85, 9.0, z + sin(a) * .85, -a, 1, 0, .5); m.box(0, 0, 0, 1.4, .03, .03, { c: C.brass, p: 8 }); m.pop(); } } m.pop(); }
  // south wall (only seen when leaving)
  m.pane(0, 6, Z0, 27, 12, 'z-', { c: C.stone, p: 1 });
  S.scene.add(m.build()); S.solids.push(...m.solid);
  const add = o => (S.scene.add(o), o);
  // ---- printed matter
  add(plate(A.paperBits.sealTex('#2a1f1b', '#cdb277'), 0, LY + 6.46, ZN + .16, 2.62, 2.62, { ink: .6 })); add(part(k => { k.ring(0, 0, 0, 1.36, .11, { c: C.brass, p: 8, seg: 48 }); k.ring(0, 0, 0, 1.56, .045, { c: C.brass, p: 8, seg: 48 }); }, 0, LY + 6.46, ZN + .16));
  const big = add(plate(A.paperBits.clocks({}), 0, H + 3.4, ZN + .3, 4.75, 4.75, { ink: .3, glow: .35 })); add(part(k => k.ring(0, 0, 0, 2.42, .15, { c: C.brass, p: 8, seg: 56 }), 0, H + 3.4, ZN + .3));
  S.bigClock = add(hands(0, H + 3.4, ZN + .36, 2.38)); S.caseClock = add(hands(4.6, 2.79, -5.86, .4));
  S.caseFace = add(plate(A.paperBits.clocks({ window: '22 DEC 26' }), 4.6, 2.79, -5.9, .84, .84, { ink: .3, glow: .2 }));
  S.pendulum = add(part(k => { k.box(0, -.95, 0, .025, .9, .015, { c: C.brass, p: 8 }); k.cyl(0, -.98, 0, .12, .03, { rx: PI / 2, c: C.brass, p: 8 }); }, 4.6, 2.05, -5.9)); 
  S.below = [add(plate(A.sign('Temporal Affairs', 'DEPT. 2 — PAST, PRESENT & OTHER'), -10.6, 4.55, -12.9, 3.2, .8)), add(plate(A.sign('Emotional Affairs', 'DEPT. 3 — BY APPOINTMENT OR OTHERWISE'), 10.6, 4.55, -12.9, 3.2, .8))]; // they stand up past the landing, in front of anybody at its ends
  add(plate(A.sign('Canteen', '& LOST PROPERTY', { bg: A.RED, fg: '#ecdcb6', h: 300, s: 130, s2: 52 }), 12, 3.3, 4.5, 1.8, .53)).material.side = THREE.DoubleSide;
  add(plate(A.sign('Records', 'RESTRICTED · FORM 9-R', { bg: A.RED, fg: '#ecdcb6', s: 110 }), -8.6, LY + 4.35, ZN + .8, 2.2, .55)); add(plate(A.sign('Lift', 'ALL FLOORS, INCL. 3½', { s: 110 }), 8.6, LY + 5.0, ZN + .3, 1.9, .47));
  add(plate(A.sign('Reception', null, { h: 170, s: 110 }), 0, .56, -2.755, 1.9, .31)); 
  add(plate(A.paperBits.directory(), -3.9 + sin(.32) * .07, 1.85, 4.6 + cos(.32) * .07, 1.32, 1.98, { ry: .32 })); add(plate(A.paperBits.noticeboard(), 4.3 - sin(.3) * .06, 1.68, 4.2 + cos(.3) * .06, 2.52, 1.68, { ry: -.3 }));
  S.queueTex = A.sheet(1024, 340, () => { }); add(plate(S.queueTex, 0, 4.7, -4.45, 3.1, 1.03, { ink: .2, glow: .3 }));
  // doors that open
  const leaf = (x, c) => { const p = new THREE.Group(); p.position.set(x - .85, 0, -13.1); p.add(part(k => k.leaf(.85, 0, 0, 1.7, 2.9, { c }))); return add(p); };
  { const p = S.doorR = add(new THREE.Group()); p.position.set(-8.6 - .85, LY, ZN + .15); p.add(part(k => k.leaf(.85, 0, 0, 1.7, 2.8, { c: 0x4a3f3a }))); } // Records. Four bars are laid across it: js/four.js
  S.doorT = leaf(-10.6, C.green); S.doorE = leaf(10.6, C.green); add(part(k => { for (const s of [-1, 1]) k.pane(s * 10.6, 1.45, -13.18, 1.7, 2.9, 'z+', { c: C.black, ink: 1 }); }));
  S.liftGate = add(part(k => { for (let i = 0; i < 12; i++) { k.push(-.95 + i * .173, 1.35, 0, 0, 1, 0, i % 2 ? .13 : -.13); k.box(0, -1.35, 0, .028, 2.7, .02, { c: C.brass, p: 8 }); k.pop(); } }, 8.6, LY, ZN + .36));
  S.bell = add(part(k => { k.lathe(0, 0, 0, [[.13, 0], [.13, .02], [.11, .03], [.1, .08], [.05, .12], [.015, .13], [.015, .16], [.025, .17], [0, .19]], { c: C.brass, p: 8 }); }, .55, 1.13, -3.15));
  S.book = add(part(k => { k.box(0, 0, 0, .74, .05, .5, { c: C.red }); for (const s of [-1, 1]) { k.push(s * .18, .05, 0, 0, 1, 0, s * -.05); k.box(0, 0, 0, .35, .035, .46, { c: C.paper, p: 0 }); for (let i = 0; i < 9; i++) k.box(0, .036, -.18 + i * .045, .28, .002, .006, { c: C.ink, ink: 0 }); k.pop(); } }, -.35, 1.13, -3.15)); S.book.rotation.y = .12;
  S.phone = add(part(k => { k.lathe(0, 0, 0, [[.05, 0], [.04, .3], [.07, .34]], { c: C.brass, p: 8, seg: 10 }); k.cyl(0, .38, .03, .07, .1, { rx: PI / 2, rt: .035, c: C.black, seg: 12 }); k.cyl(.12, .1, 0, .035, .26, { c: C.black, seg: 10 }); }, 6.2, .96, .1));
  // the niche where Room 4 is said to be
  S.ghost = add(part(k => { k.doorcase(0, 0, 0, 1.8, 2.8, { c: C.pale, ped: 0 }); k.pane(0, 1.4, .06, 1.8, 2.8, 'z+', { c: C.plaster, p: 18 }); k.box(.72, 1.18, .07, .03, .12, .01, { c: C.ink }); }, 0, LY, ZN + .04));
  S.room4 = add(new THREE.Group()); S.room4.position.set(-.9, LY, ZN + .22); S.room4.add(part(k => k.leaf(.9, 0, 0, 1.8, 2.8, { c: C.green }))); S.lit4 = add(plate(A.sheet(180, 280, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#f6dc97'); q.addColorStop(1, '#fff3cf'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a45a'; g.lineWidth = 1.4; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(w * .5 + (i - 12.5) * 3, h * .42); g.lineTo(w * .5 + (i - 12.5) * 26, h); g.stroke(); } }), 0, LY + 1.4, ZN + .14, 1.8, 2.8, { ink: 0, glow: 1 })); S.room4.visible = S.lit4.visible = false; S.sign4 = add(plate(A.sign('Prior Arrivals', 'DEPT. 4'), 0, LY + 3.5, ZN + .36, 2, .5)); S.sign4.visible = false;
  S.paperFly = add(part(k => k.box(0, 0, 0, .3, .004, .22, { c: C.paper }), -10.9, .62, 1.95)); S.paperFly.userData.noShade = true;
  return S;
}

export function street(S) {
  const m = new Mason(); m.pane(0, 0, 8, 60, 30, 'y+', { c: C.stone, p: 17 }); m.box(0, 0, -2.4, 30, .16, 5.4, { c: C.pale, p: 1 });
  for (let i = 0; i < 7; i++) m.box(0, .16 + i * .16, -2.2 - i * .38, 11 - i * .1, .16, 3.4 - i * .1, { c: C.pale, p: 0 });
  const Y = 1.28; m.box(0, 0, -10, 40, Y, 8, { c: C.stone, p: 1 }); 
  // facade
  m.push(0, 0, -7.2); m.arcade(-20, 20, Y, 17, 0, .9, [[0, 3, Y + 3.6]], { c: C.stone, p: 1 }); m.pop();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (2.9 + i * 3.4); if (i < 3 || 1) m.push(0, Y, 0), m.column(x, -6.1, 9.2, .62, { solid: 0, drum: 2.4 }), m.pop(); if (i < 3) { const c = x + s * 1.7; for (const [y, h] of [[Y + 1.6, 3], [Y + 6, 2.2]]) { m.pane(c, y + h / 2, -7.17, 1.4, h, 'z+', { c: C.paper, p: 10 }); m.box(c, y - .2, -7.05, 1.9, .2, .4, { c: C.pale }); m.box(c, y + h, -7.05, 1.9, .3, .4, { c: C.pale, p: 9 }); for (const q of [-1, 1]) m.box(c + q * .8, y, -7.1, .2, h, .24, { c: C.pale }); } } }
  m.box(0, Y + 9.2, -6.4, 40, .95, 1.8, { c: C.pale }); m.cornice(-20, 20, Y + 10.1, -5.6, { p: 9 }); m.push(0, Y + 10.95, -5.3); m.slab([[-7, 0], [7, 0], [0, 2.9]], .8, { c: C.pale, p: 0 }); m.slab([[-7.4, -.02], [7.4, -.02], [0, 3.15], [0, 2.85], [-6.6, .12], [6.6, .12], [0, 2.85], [0, 3.15]].slice(0, 3), .4, { c: C.stone }); m.pop();
  m.box(0, Y + 10.1, -7, 40, 4.1, .8, { c: C.stone, p: 1 }); m.cornice(-20, 20, Y + 14, -6.5, { p: 15 }); m.balustrade(-20, 20, Y + 14.8, -6.5); m.pane(0, 22, -9, 60, 20, 'z+', { c: C.green, p: 2 });
  m.push(0, Y, -7.45); m.box(0, 0, -.1, 3, 3.6, .1, { c: C.brown, p: 3 }); m.pane(0, 4.3, .0, 3.4, 1.7, 'z+', { c: C.paper, p: 10 }); m.box(0, 3.5, .2, 3.06, .2, .34, { c: C.pale, p: 0 }); /* in front of the doors, which open inwards */ m.pop();
  for (const s of [-1, 1]) { m.push(s * 5.4, 0, -.2); m.box(0, 0, 0, 1.2, 1.7, 2.4, { c: C.pale, p: 1 }); m.box(0, 1.7, 0, 1.4, .16, 2.6, { c: C.pale }); m.cyl(0, 1.86, .7, .07, 2.2, { c: C.black, p: 5 }); m.lathe(0, 1.86, .7, [[.24, 0], [.24, .1], [.1, .24], [.08, .6]], { c: C.black, p: 5 }); m.box(0, 4.1, .7, .46, .6, .46, { c: 0xfff0c8, p: 10 }); for (const [y, w] of [[4.04, .6], [4.7, .66]]) m.box(0, y, .7, w, .08, w, { c: C.black, p: 5 }); m.lathe(0, 4.78, .7, [[.36, 0], [.12, .22], [.04, .4]], { c: C.black, p: 5, seg: 4 }); m.block(0, 0, 1.4, 2.6); m.pop(); m.block(s * 13, -1.5, 14, 6); }
  for (const s of [-1, 1]) { m.push(s * 9, 0, 3.6); m.cyl(0, 0, 0, .07, 3.6, { c: C.black, p: 5 }); m.box(0, 3.6, 0, .4, .55, .4, { c: 0xfff0c8, p: 10 }); m.box(0, 4.15, 0, .56, .08, .56, { c: C.black }); m.pop(); }
  S.scene.add(m.build()); S.solids.push(...m.solid);
  S.scene.add(plate(A.paperBits.sealTex('#2a1f1b', '#cdb277'), 0, Y + 11.95, -5.25, 1.9, 1.9, { ink: .5 }));
  S.scene.add(plate(A.sheet(3072, 220, (g, w, h) => { g.fillStyle = '#d8c9a9'; g.fillRect(0, 0, w, h); g.font = `158px ${A.F.fell}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '26px'; g.fillStyle = '#f3ead6'; g.fillText('Bureau of Impossible Requests', w / 2 + 4, h / 2 + 12); g.fillStyle = A.INK; g.fillText('Bureau of Impossible Requests', w / 2, h / 2 + 8); }), 0, Y + 9.66, -5.47, 13.4, .84, { ink: .25 }));
  const D = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.5, Y, -7.3); p.add(part(k => k.leaf(-s * .75, 0, 0, 1.47, 3.56, { c: C.green, hand: -s, p: 0 }))); S.scene.add(p); return p; }); S.frontDoors = D;
  S.within = plate(A.sheet(600, 720, (g, w, h) => { g.fillStyle = '#f3dfae'; g.fillRect(0, 0, w, h); g.strokeStyle = A.INK; g.lineWidth = 5; const cx = w / 2, fy = h * .66; g.fillStyle = '#e2c88f'; g.fillRect(0, fy, w, h - fy); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = cx + s * (285 - i * 58), t = 60 + i * 70, b = h - 40 - i * 58, q = 34 - i * 6; g.fillStyle = '#d9c391'; g.fillRect(x - q / 2, t, q, b - t); g.strokeRect(x - q / 2, t, q, b - t); g.fillStyle = '#2f6b57'; g.fillRect(x - q / 2, b - (b - t) * .36, q, (b - t) * .36); g.strokeRect(x - q / 2, b - (b - t) * .36, q, (b - t) * .36); } g.fillStyle = '#a5262b'; g.beginPath(); g.moveTo(cx - 34, fy); g.lineTo(cx + 34, fy); g.lineTo(cx + 190, h); g.lineTo(cx - 190, h); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a3a2b'; g.fillRect(cx - 82, fy - 40, 164, 44); g.strokeRect(cx - 82, fy - 40, 164, 44); g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(cx, 250, 62, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx, 250); g.lineTo(cx, 206); g.moveTo(cx, 250); g.lineTo(cx + 30, 262); g.stroke(); }), 0, Y + 1.8, -7.47, 3, 3.6, { ink: .3 }); S.within.visible = false; S.scene.add(S.within); return S;
}
