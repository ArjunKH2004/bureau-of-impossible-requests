// What the visitor has set for themselves. Kept apart from the visit, so that beginning again does not undo it.
const KEY = 'bureau-settings', quiet = matchMedia('(prefers-reduced-motion:reduce)');
export const STANDARD = { sound: true, all: 1, music: .5, ambient: .2, effects: .9, text: '', size: 'plain', motion: '', picture: 'auto', meet: true }; // '' follows the computer's own setting
export const P = { ...STANDARD };
export const calm = () => P.motion ? P.motion === 'less' : quiet.matches, pace = () => P.text || (calm() ? 'once' : 'plain');
export const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
// visits from before there were settings kept the volume with the visit
export function recall(old) { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } o ||= old ? { sound: old.sound !== false, all: old.vol ?? 1, meet: old.folk !== false } : {}; for (const k in STANDARD) if (typeof o[k] === typeof STANDARD[k]) P[k] = typeof o[k] === 'number' ? Math.max(0, Math.min(1, o[k])) : o[k]; }
const bar = (k, t, s) => `<label class="row"><span>${t}<small>${s}</small></span><input type="range" min="0" max="100" step="5" data-v="${k}" value="${Math.round(P[k] * 100)}"><output>${Math.round(P[k] * 100)}</output></label>`;
const pick = (k, t, s, now, L) => `<div class="row" role="radiogroup" aria-label="${t}"><span>${t}<small>${s}</small></span><div class="chs">${L.map(([v, w]) => `<label class="ch"><input type="radio" name="s-${k}" data-k="${k}" value="${v}" ${String(now) === v ? 'checked' : ''}><span>${w}</span></label>`).join('')}</div></div>`;
const YES = (a, b) => [['true', a], ['false', b]];
export const page = started => `<h2 class="stay">Settings</h2><div class="cols"><div><h3>Sound</h3>${pick('sound', 'All sound', '<i class="mouse">or press M</i>', P.sound, YES('On', 'Off'))}${bar('all', 'Overall', 'everything together')}${bar('music', 'Music', 'the theme')}${bar('ambient', 'Ambience', 'rain, rooms, far doors')}${bar('effects', 'Effects', 'steps, bells, stamps')}</div>
<div><h3>Reading</h3>${pick('text', 'Speech', 'how fast it is written', pace(), [['slow', 'Slow'], ['plain', 'Normal'], ['once', 'At once']])}${pick('size', 'Text size', 'speech, notes and papers', P.size, [['plain', 'Normal'], ['large', 'Large']])}<h3>Play</h3>${pick('motion', 'Movement', 'shaking and sliding', calm() ? 'less' : 'full', [['full', 'Full'], ['less', 'Reduced']])}${pick('picture', 'Picture', 'lighter runs faster', P.picture, [['auto', 'Automatic'], ['sharp', 'Sharp'], ['light', 'Light']])}${pick('meet', 'Other visitors', 'they never see your name', P.meet, YES('Shown', 'Hidden'))}${document.fullscreenEnabled ? pick('full', 'Full screen', '', !!document.fullscreenElement, YES('On', 'Off')) : ''}</div></div>
<div class="act"><button class="lnk" id="std">Standard settings</button>${started ? '<button class="lnk" id="wipe">Begin the visit again</button>' : ''}<button class="btn" id="ok">Done</button></div>`;
// change(key) is told of every change, as it happens
export function wire(n, close, change) {
  n.querySelectorAll('[data-v]').forEach(i => { const o = i.nextElementSibling; i.oninput = () => { P[i.dataset.v] = i.value / 100; o.textContent = i.value; if (!P.sound) { P.sound = true; n.querySelector('[data-k=sound][value=true]').checked = true; } keep(); change(i.dataset.v); }; i.onchange = () => change(i.dataset.v, 1); });
  n.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { const k = i.dataset.k, v = i.value; if (k === 'full') { (v === 'true' ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => { n.querySelector('[data-k=full][value=false]').checked = true; }); return; } P[k] = typeof STANDARD[k] === 'boolean' ? v === 'true' : v; keep(); change(k); });
  n.querySelector('#ok').onclick = () => close(); n.querySelector('#std').onclick = () => { Object.assign(P, STANDARD); keep(); change(); close('again'); };
}
