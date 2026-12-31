// Handwriting is written: the ink follows the pen, and the pen is heard. A page writes itself once, the first time it is seen.
import { Sound } from './audio.js';
import { calm } from './settings.js';
const seen = new Set();
// reveal the words inside these nodes, one after another, without moving a line. Returns finish(), which completes the page at once
export function ink(nodes, { cps = 46, max = 3, then } = {}) {
  const T = []; let n = 0; for (const e of nodes) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (t.data.trim()) { T.push({ t, s: t.data, a: n }); n += t.data.length; } }
  const total = Math.min(max, n / cps), rate = n / total; if (!n || calm()) { then?.(); return () => { }; }
  for (const o of T) { o.b = document.createElement('span'); o.on = document.createTextNode(''); o.off = document.createElement('span'); o.off.style.opacity = 0; o.off.textContent = o.s; o.b.append(o.on, o.off); o.t.replaceWith(o.b); }
  const pen = Sound.pen(total), t0 = performance.now(); let live = true;
  const finish = () => { if (!live) return; live = false; pen?.(); for (const o of T) { o.on.data = o.s; o.off.textContent = ''; } /* the nodes stay, so that a tap in progress still lands */ then?.(); };
  const step = () => { if (!live) return; if (!T[0].b.isConnected) return finish(); const k = (performance.now() - t0) / 1000 * rate; for (const o of T) { const i = Math.max(0, Math.min(o.s.length, k - o.a | 0)); if (i !== o.i) { o.i = i; o.on.data = o.s.slice(0, i); o.off.textContent = o.s.slice(i); } } if (k >= n) finish(); else requestAnimationFrame(step); };
  step(); return finish;
}
// everything in a hand on the page that is showing
export function page(doc) {
  const L = [...doc.querySelectorAll('.hand:not(.reply)')].filter(e => e.offsetParent && e.textContent.trim() && !e.querySelector('input,button') && !e.parentElement.closest('.hand')), key = L.map(e => e.textContent).join('|'); if (!L.length || seen.has(key)) return null; seen.add(key); return ink(L);
}
// a slip of paper, folded once: it is put down, it opens, and then it is written on
export function slip(text, red) {
  const d = document.createElement('div'), q = document.createElement('span'); d.className = 'slip' + (red ? ' red' : ''); d.innerHTML = '<i class="paper"></i><i class="paper"></i>'; q.textContent = text; q.style.visibility = 'hidden'; d.append(q); document.querySelector('#notes').append(d);
  const wait = calm() ? 0 : 620; Sound.paper(.5); if (wait) setTimeout(() => Sound.paper(.8), 230); setTimeout(() => { q.style.visibility = ''; ink([q], { cps: 34, max: 2.4, then: () => setTimeout(() => { d.classList.add('shut'); setTimeout(() => d.remove(), wait ? 420 : 0); }, 4200) }); }, wait); return d;
}
