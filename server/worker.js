// One Durable Object is the whole building. It relays where people stand, and keeps one pinned note per person.
// Nothing a visitor sends is passed on as sent: every field is rebuilt from small numbers and fixed lists.
import { DurableObject } from 'cloudflare:workers';
const ROOMS = ['street', 'reception', 'temporal', 'emotional', 'alternate', 'records', 'room4', 'canteen'];
const FULL = 100, PER_IP = 12, NOTES = 300, STALE = 150e3; // people at once, tabs per address, notes kept, ms of silence
const int = (n, L) => Number.isInteger(n) && n >= 0 && n < L, num = q => typeof q === 'string' && /^\d{4}$/.test(q) ? q : '', pos = n => Number.isFinite(n) && Math.abs(n) < 100;
const CHECK = { on: v => v === 0 || v === 1, r: v => v === null || ROOMS.includes(v), x: pos, z: pos, d: v => ['f', 's', 'b'].includes(v), f: v => v === 0 || v === 1, s: v => v === 0 || v === 1, q: v => v === '' || num(v) !== '', l: v => Array.isArray(v) && v.length >= 10 && v.length <= 16 && v.every(n => int(n, 20)), w: v => Array.isArray(v) && v.length === 3 && int(v[0], 8) && int(v[1], 1e6 + 2) && typeof v[2] === 'string' && /^[a-z0-9]{0,16}$/.test(v[2]) };
const clean = p => { const o = {}; if (p && typeof p === 'object') for (const k in CHECK) if (k in p && CHECK[k](p[k])) o[k] = p[k]; return o; };
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');

export class Bureau extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map(); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, a INTEGER, b INTEGER, q TEXT, t INTEGER)');
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // answered without waking the room
  }
  async fetch(request) {
    const all = this.ctx.getWebSockets(), ip = request.headers.get('CF-Connecting-IP') || ''; if (all.length >= FULL || all.filter(w => w.deserializeAttachment()?.ip === ip).length >= PER_IP) return new Response('The building is full.', { status: 503 });
    const [client, ws] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id: crypto.randomUUID().replaceAll('-', '').slice(0, 12), ip, at: Date.now(), p: {} });
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + 60e3); return new Response(null, { status: 101, webSocket: client });
  }
  notes() { return this.sql.exec('SELECT id, a, b, q, t FROM notes ORDER BY t DESC LIMIT ?', NOTES).toArray(); }
  tell(m, but) { const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) if (w !== but) try { w.send(s); } catch { } }
  allow(id) { const now = Date.now(), r = this.rate.get(id) || { n: 40, t: now }; r.n = Math.min(40, r.n + (now - r.t) / 1000 * 15); r.t = now; r.n--; this.rate.set(id, r); return r.n > 0 ? 1 : r.n > -200 ? 0 : -1; }
  async webSocketMessage(ws, raw) {
    const me = ws.deserializeAttachment(), ok = this.allow(me.id); if (ok < 0) return ws.close(1008, 'too much'); if (!ok || typeof raw !== 'string' || raw.length > 1000) return;
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hi') { // the browser's private key never leaves this object; others only ever see its hash
      if (me.who || typeof m.k !== 'string' || !/^[a-f0-9-]{36}$/.test(m.k)) return; const who = await hex(m.k); ws.serializeAttachment({ ...ws.deserializeAttachment(), who });
      const peers = this.ctx.getWebSockets().filter(w => w !== ws).map(w => w.deserializeAttachment()).filter(a => a?.p.on).map(a => [a.id, a.p]); return ws.send(JSON.stringify({ t: 'hi', id: me.id, who, peers, notes: this.notes() }));
    }
    if (!me.who) return;
    if (m.t === 'p') { const p = clean(m.p); if (!Object.keys(p).length) return; const now = ws.deserializeAttachment(); ws.serializeAttachment({ ...now, p: { ...now.p, ...p } }); this.tell({ t: 'p', id: me.id, p }, ws); }
    else if (m.t === 'pin' && int(m.a, 8) && int(m.b, 6)) { this.sql.exec('INSERT INTO notes VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET a = ?2, b = ?3, q = ?4, t = ?5', me.who, m.a, m.b, num(m.q), Date.now()); this.sql.exec('DELETE FROM notes WHERE id NOT IN (SELECT id FROM notes ORDER BY t DESC LIMIT ?)', NOTES); this.tell({ t: 'n', notes: this.notes() }); }
  }
  gone(ws) { const a = ws.deserializeAttachment(); if (!a) return; this.rate.delete(a.id); this.tell({ t: 'x', id: a.id }, ws); }
  webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch { } }
  webSocketError(ws) { this.gone(ws); }
  async alarm() { // people whose phone lost its signal never say goodbye
    let n = 0; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(), seen = Math.max(a?.at || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)); if (Date.now() - seen > STALE) { this.gone(w); try { w.close(1001, 'gone quiet'); } catch { } } else n++; } if (n) await this.ctx.storage.setAlarm(Date.now() + 60e3);
  }
}
export default { fetch: () => new Response('Staff only.', { status: 404 }) };
