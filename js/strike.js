// One blow of a hand stamp. It drops from this side of the desk, the paper jumps, and it is gone: a third of a second in all.
import { Sound } from './audio.js';
import { calm } from './settings.js';
const DROP = 120, HOLD = 50, OFF = 140;
new Image().src = 'assets/handstamp.svg';
// page: the paper. print: what is to be left on it, already in place and unseen (.wait). False if the paper was put away, or turned over, before the blow fell
export async function strike(page, print) {
  await print.querySelector('img').decode().catch(() => { }); if (!page.isConnected || !print.offsetWidth) return false;
  const hit = () => { print.classList.remove('wait'); Sound.stamp(); }; if (calm()) { hit(); return true; }
  const w = print.offsetWidth, h = print.offsetHeight, x = print.offsetLeft, y = print.offsetTop, W = w * 1.09, a = parseFloat(getComputedStyle(print).getPropertyValue('--a')) || -7, at = (dy, r, s) => `translateY(${dy}px) rotate(${r}deg) scale(${s})`;
  const make = (c, l, t, w, h) => { const e = document.createElement('div'); e.className = c; Object.assign(e.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' }); page.append(e); return e; }, go = (e, k, duration, easing) => e.animate(k, { duration, easing, fill: 'forwards' }).finished.catch(() => { });
  const shade = make('shade', x, y, w, h), tool = make('tool', x - W * .045, y + h / 2 - W * 342 / 620, W, W * 500 / 620), up = -w * .55;
  go(shade, [{ transform: at(w * .3, a, 1.5), opacity: 0 }, { transform: at(5, a, 1.04), opacity: .6 }], DROP, 'ease-in');
  await go(tool, [{ transform: at(up, a + 7, 2.3), opacity: 0 }, { opacity: 1, offset: .25 }, { transform: at(0, a, 1), opacity: 1 }], DROP, 'cubic-bezier(.55,0,1,.6)');
  if (!page.isConnected) return false; hit();
  page.animate([[0, 0, 0], [3, 9, .35], [-4, -6, -.25], [2, 4, .12], [-1, -2, 0], [0, 0, 0]].map(([x, y, r]) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg)` })), { duration: 210, easing: 'linear' });
  await new Promise(r => setTimeout(r, HOLD));
  print.animate([{ filter: 'brightness(.6) saturate(1.3)', opacity: 1 }, { filter: 'none' }], { duration: 900, easing: 'ease-out' }); // wet, then dry
  go(shade, [{ transform: at(5, a, 1.04), opacity: .6 }, { transform: at(w * .3, a, 1.4), opacity: 0 }], OFF, 'ease-out');
  await go(tool, [{ transform: at(0, a, 1), opacity: 1 }, { opacity: 1, offset: .5 }, { transform: at(up * 1.3, a + 4, 2.1), opacity: 0 }], OFF, 'cubic-bezier(.4,0,.8,.6)');
  tool.remove(); shade.remove(); return page.isConnected;
}
