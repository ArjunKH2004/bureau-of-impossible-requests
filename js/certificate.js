// A picture to keep: the visitor, what they asked for, and what the Bureau said.
import * as Look from './look.js';
import { seal, border, stampCanvas, F, INK } from './art.js';
const W = 1080, H = 1350;
const fit = (g, s, max, size, font) => { do g.font = font(size); while (g.measureText(s).width > max && (size -= 2) > 18); };
const lines = (g, s, w) => { const L = ['']; for (const x of s.split(' ')) { const t = L.at(-1) ? L.at(-1) + ' ' + x : x; if (g.measureText(t).width > w && L.at(-1)) L.push(x); else L[L.length - 1] = t; } return L; };
export function certificate({ name, look, title, decision, office, hand, reference, date, site }) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#e9e0cc'; g.fillRect(0, 0, W, H); g.globalAlpha = .05; g.fillStyle = '#5a4028'; for (let y = 0; y < H; y += 5) g.fillRect(0, y, W, 1.4); g.globalAlpha = 1; g.strokeStyle = INK; border(g, 34, 34, W - 68, H - 68, 2);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; seal(g, W / 2, 158, 82, INK); g.fillStyle = INK; g.font = `62px ${F.fell}`; g.fillText('Bureau of Impossible Requests', W / 2, 310); g.font = `600 21px ${F.mono}`; g.fillText('THIS CERTIFIES THAT AN APPLICATION WAS TRULY MADE', W / 2, 352); g.fillRect(110, 378, W - 220, 4); g.fillRect(110, 386, W - 220, 1.5);
  // the visitor, in a frame of their own
  const x0 = 112, y0 = 424, w = 356, h = 566; g.fillStyle = '#d3c49f'; g.fillRect(x0, y0, w, h); g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.globalAlpha = .22; g.strokeStyle = '#5a4028'; g.lineWidth = 1.2; for (let y = y0; y < y0 + h; y += 7) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#a99a78'; g.fillRect(x0, y0 + h - 66, w, 66); const f = document.createElement('canvas'); f.width = 320; f.height = 480; const A = Look.frames(look); Look.draw(A, 1, f.getContext('2d')); g.imageSmoothingQuality = 'high'; g.drawImage(f, x0 + w / 2 - 192, y0 - 28, 384, 576); g.restore(); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x0, y0, w, h); g.lineWidth = 1; g.strokeRect(x0 - 8, y0 - 8, w + 16, h + 16);
  // what was asked
  const x = 512, m = W - 112 - x; let y = 462; g.textAlign = 'left'; g.fillStyle = INK; if (name) { g.font = `italic 500 32px ${F.corm}`; g.fillText('The applicant,', x, y); y += 62; g.fillStyle = '#2b2f57'; fit(g, name, m, 60, s => `${s}px ${F.hand}`); g.fillText(name, x, y); y += 58; g.fillStyle = INK; } else { g.font = `italic 500 32px ${F.corm}`; g.fillText('A visitor', x, y); y += 52; }
  g.font = `italic 500 32px ${F.corm}`; g.fillText('asked this office for:', x, y); y += 58; g.font = `700 45px ${F.corm}`; for (const l of lines(g, title, m)) { g.fillText(l, x, y); y += 49; } y += 28; g.fillStyle = '#46302a'; g.font = `38px ${F.hand}`; for (const l of lines(g, hand, m)) { g.fillText(l, x, y); y += 42; }
  // the decision, stamped across the foot of the page
  g.save(); g.translate(W / 2, 1102); g.rotate(-.045); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9; g.drawImage(stampCanvas(decision, office), -278, -100, 556, 200); g.restore();
  g.textAlign = 'center'; g.fillStyle = '#4a3a30'; g.font = `600 20px ${F.mono}`; g.fillText(`${reference}   ·   ${date}`, W / 2, 1232); g.font = `italic 500 29px ${F.corm}`; g.fillText('Ask for something impossible at ' + site, W / 2, 1274); return c;
}
