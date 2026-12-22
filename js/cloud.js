// The same three services others.js expects from claude.ai (room, db, user), spoken to the Bureau's own server at /live.
const KEY = 'bureau-key'; let link = null;
const key = () => { let k = null; try { k = localStorage.getItem(KEY); } catch { } if (!k) { k = crypto.randomUUID(); try { localStorage.setItem(KEY, k); } catch { } } return k; };
function connect() {
  return new Promise(res => {
    const mine = {}, P = new Map(), onP = [], onN = []; let ws, id = null, who = null, notes = [], tries = 0, due = 0, settled = 0, pinned = null;
    const list = () => [{ peer: id || 'me', sameTab: true, isMe: true, kind: 'viewer', presence: mine }, ...[...P].map(([peer, presence]) => ({ peer, sameTab: false, isMe: false, kind: 'viewer', presence }))];
    const tell = () => { if (!due) due = setTimeout(() => { due = 0; const peers = list(); onP.forEach(f => f({ peers })); }, 16); }, post = () => { const docs = notes.map(({ id, ...d }) => ({ id, exists: true, data: () => d })); onN.forEach(f => f({ docs })); }, send = m => { if (ws?.readyState === 1 && id) { ws.send(JSON.stringify(m)); return true; } };
    const room = { peers: list, onPeers: f => { onP.push(f); tell(); return () => { }; }, presence: async p => { Object.assign(mine, p); send({ t: 'p', p }); } };
    const db = { collection: () => ({ onSnapshot: f => { onN.push(f); post(); return () => { }; } }), doc: () => ({ set: d => new Promise((ok, no) => { if (!send({ t: 'pin', a: d.a, b: d.b, q: d.q })) return no({ code: 'unavailable' }); const t = setTimeout(() => { pinned = null; no({ code: 'unavailable' }); }, 6000); pinned = () => { clearTimeout(t); pinned = null; ok(); }; }) }) };
    const open = () => {
      ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/live`); ws.onopen = () => ws.send(JSON.stringify({ t: 'hi', k: key() }));
      ws.onmessage = e => { if (e.data === 'pong') return; const m = JSON.parse(e.data); if (m.t === 'hi') { id = m.id; who = m.who; tries = 0; P.clear(); for (const [k, p] of m.peers) P.set(k, p); notes = m.notes; if (Object.keys(mine).length) send({ t: 'p', p: mine }); if (!settled) { settled = 1; res({ room, db, user: { id: async () => who } }); } tell(); post(); } else if (m.t === 'p') { P.set(m.id, { ...P.get(m.id), ...m.p }); tell(); } else if (m.t === 'x') { P.delete(m.id); tell(); } else if (m.t === 'n') { notes = m.notes; post(); if (pinned && notes.some(n => n.id === who)) pinned(); } };
      ws.onclose = () => { id = null; P.clear(); tell(); if (!settled && ++tries >= 3) { settled = 1; return res(null); } setTimeout(open, Math.min(30e3, 1000 * 2 ** Math.min(5, tries++)) * (.7 + Math.random() * .6)); };
    };
    open(); setInterval(() => ws?.readyState === 1 && ws.send('ping'), 25e3);
  });
}
export const use = n => location.protocol.startsWith('http') ? (link ||= connect()).then(c => c?.[n] ?? null) : Promise.resolve(null);
