// LOST PROPERTY. Ten things left about the building, the shelf they go back to, visitors' stamps, and a cat on the form.
import * as THREE from '../vendor/three.module.min.js';
import { spriteMat } from './engrave.js';
import { thing, thingURL } from './pen/things.js';
import { Sound } from './audio.js';
// where: said on the shelf while a thing is still missing. at: x, height above the floor, z. slot order is the order here
export const LOST = {
  compass: { t: 'A sense of direction', room: 'street', where: 'outside, in the rain', at: [3.5, 0, 2.7], s: .62, tag: 'Points firmly at whoever is holding it. Handed in by a gentleman who had gone the other way.' },
  sock: { t: 'The other sock', room: 'reception', where: 'in Reception, down the left side', at: [-9.6, 0, 7.4], s: .6, tag: 'Not one of a pair. The other one. Everybody has already lost it at least once.' },
  gloves: { t: 'A pair of gloves, holding hands', room: 'reception', where: 'on a bench in Reception', at: [-5.35, .5, 7], s: .56, tag: 'Two different gloves. They were found like this. We have not liked to ask.' },
  shell: { t: 'Half an echo', room: 'reception', where: 'up the stairs in Reception', at: [3.4, 0, -18.7], s: .62, tag: 'Hold it to your ear and you can hear somebody about to answer.' },
  tuesdays: { t: 'A jar of Tuesdays', room: 'temporal', where: 'in Temporal Affairs', at: [5.6, 0, 2.7], s: .7, tag: 'Seven, all unopened. Best before Wednesday.' },
  laugh: { t: 'The last laugh', room: 'emotional', where: 'in Emotional Affairs', at: [-4.7, 0, 2.6], s: .7, tag: 'Corked. It is still going, if you put your ear to the glass. Several people claim it is theirs.' },
  coin: { t: 'A coin that landed on its edge', room: 'alternate', where: 'up the lift, in Alternate Outcomes', at: [6.4, 0, 2.9], s: .62, tag: 'Tossed in 1902 to settle a matter. The matter is still open. Please do not breathe on it.' },
  word: { t: 'The word on the tip of your tongue', room: 'records', where: 'in Restricted Records', at: [-1.1, 0, -5.4], s: .56, tag: 'Sealed. You know what it is. It begins with a… no. It has gone again.' },
  spoon: { t: 'A teaspoon, warm', room: 'canteen', where: 'in the canteen itself', at: [3.35, .86, 1.75], s: .5, tag: 'Has been warm since it was put down. Whoever put it down only popped out for a minute.' },
  cup: { t: 'A cup of tea from another afternoon', room: 'afternoon', where: 'in an afternoon that is not today', at: [1.3, 1.14, -3.05], s: .5, tag: 'You brought it back with you. It is exactly as hot as it was then.' },
};
export const ALL = Object.keys(LOST), count = s => ALL.filter(k => s.lost[k]).length;
const cut = (id, x, y, z, s) => { const t = new THREE.CanvasTexture(thing(id)); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(s, s); g.translate(0, s * .43, 0); const m = new THREE.Mesh(g, spriteMat(t)); m.position.set(x, y, z); m.userData.noShade = true; return m; };
// lay out whatever is still missing in this room; in the canteen, also stand the found things on the shelf
export function lay(S, G) {
  for (const k of ALL) { const o = LOST[k]; if (o.room !== S.id || G.s.lost[k]) continue; const [x, h, z] = o.at, y = S.floor(x, z) + h, m = cut(k, x, y, z, o.s); S.scene.add(m);
    S.items.push({ x, y: y + o.s + .12, z, r: 1.45, lost: k, when: () => !G.s.lost[k], label: 'Pick up ' + o.t[0].toLowerCase() + o.t.slice(1), act: async g => { m.visible = false; await g.found(k); } }); }
  if (S.slots) ALL.forEach((k, i) => { if (G.s.lost[k]) S.scene.add(cut(k, ...S.slots[i], .52)); });
}
export const shelf = s => `<div class="shelf">${ALL.map(k => s.lost[k] ? `<button data-l="${k}"><img src="${thingURL(k)}" alt=""><b>${LOST[k].t}</b></button>` : `<div><img class="no" src="${thingURL(k)}" alt=""><i>Last seen ${LOST[k].where}</i></div>`).join('')}</div>`;
export const tag = (k, n) => `<h2 style="text-align:center">${LOST[k].t}</h2><img class="find" src="${thingURL(k)}" alt=""><p style="text-align:center">${LOST[k].tag}</p>${n ? `<p class="foot" style="text-align:center">Lost property, ${n} of ${ALL.length}. It will be on the shelf in the canteen.</p>` : ''}`;

// ---- stamps: every queue number has its own mark, so nothing needs to be sent but the number
const MARKS = ['cup', 'moon', 'key', 'compass', 'shell', 'sock', 'tuesdays', 'spoon'], INKS = [[141, 51, 56], [47, 90, 72], [43, 47, 87], [107, 70, 40]], made = new Map();
export function stampURL(q) {
  if (made.has(q)) return made.get(q); const c = document.createElement('canvas'); c.width = c.height = 168; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(thing(MARKS[q % 8]), 36, 24, 96, 96); g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.arc(84, 84, 78, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(84, 84, 71, 0, 7); g.stroke(); g.fillStyle = '#000'; g.font = '600 24px "IBM Plex Mono"'; g.textAlign = 'center'; g.fillText(q, 84, 142);
  const d = g.getImageData(0, 0, 168, 168), p = d.data, k = INKS[(q >> 3) % 4]; for (let i = 0; i < p.length; i += 4) { const l = (p[i] * .35 + p[i + 1] * .5 + p[i + 2] * .15) / 255; p[i + 3] = Math.min(255, p[i + 3] * Math.max(0, 1.02 - l) * 1.25); p[i] = k[0]; p[i + 1] = k[1]; p[i + 2] = k[2]; } g.putImageData(d, 0, 0); const u = c.toDataURL(); made.set(q, u); return u;
}
// ---- the cat, sitting on what you are trying to read
const POSE = { idle: [0, 6, 330], pet: [26, 4, 250], sleep: [18, 4, 620], walk: [7, 8, 90] };
export function sitOn(n) { // n: the form. Returns a function saying whether it is still there
  const K = 1.45, e = document.createElement('button'); e.type = 'button'; e.className = 'oncat'; e.setAttribute('aria-label', 'Blotter, the office cat, is sitting on your form. Move the cat.'); n.append(e); let a = 'idle', f = 0, x = 0, moved = 0, there = true;
  const draw = () => { if (!e.isConnected) return; const [s, c, ms] = POSE[a], i = s + f++ % c; e.style.backgroundPosition = `${-(i % 8 * 320 + 82) * K}px ${-((i / 8 | 0) * 480 + 352) * K}px`; if (a === 'walk') { x += 13; e.style.transform = `translateX(${x}px)`; if (x > 760) return e.remove(); } setTimeout(draw, ms); }; e.style.backgroundSize = `${2560 * K}px ${1920 * K}px`; draw();
  e.onclick = () => { if (a === 'walk') return; if (!moved++) { a = 'pet'; f = 0; Sound.purr(); e.title = 'Blotter moves one inch.'; x = 34; e.style.transform = `translateX(${x}px)`; setTimeout(() => { if (a === 'pet') a = 'idle'; }, 2200); } else { a = 'walk'; f = 0; there = false; Sound.prrp(); } };
  return () => there;
}
const P = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cy="9" rx="10" ry="8"/><ellipse cx="-12" cy="-3" rx="4" ry="5.4"/><ellipse cx="-4.4" cy="-8.4" rx="4" ry="5.6"/><ellipse cx="4.4" cy="-8.4" rx="4" ry="5.6"/><ellipse cx="12" cy="-3" rx="4" ry="5.4"/></g>`;
export const paws = `<svg class="paws" viewBox="0 0 250 130" aria-label="Paw prints">${P(24, 104, 62)}${P(72, 66, 74)}${P(128, 78, 70)}${P(178, 36, 66)}${P(228, 46, 74)}</svg>`;
