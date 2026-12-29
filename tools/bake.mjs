// Illustrates every frame and writes the sprite sheets: node tools/bake.mjs [id...]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/usr/local/lib/node_modules/playwright'); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), args = process.argv.slice(2), want = args.filter(a => !a.startsWith('-'));
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(fs.readFileSync(f)); }).listen(0);
const b = await pw.chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() == 'error' && console.log(m.text()));
await p.goto(`http://localhost:${srv.address().port}/tools/bake.html`); await p.waitForFunction('window.ready');
const out = path.join(root, 'assets/sprites'), mf = path.join(out, 'sheets.json'); const all = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {};
const queue = want.length ? [...want] : await p.evaluate('ids');
const worker = async pg => { for (let id; (id = queue.shift());) { const r = await pg.evaluate(i => window.bake(i), id); fs.writeFileSync(path.join(out, id + '.webp'), Buffer.from(r.url.split(',')[1], 'base64')); fs.writeFileSync(path.join(out, 'half', id + '.webp'), Buffer.from(r.half.split(',')[1], 'base64')); /* phones load the half-size one */ all[id] = r.meta; console.log(id, Object.values(r.meta.anims).reduce((a, x) => a + x.count, 0), 'frames'); } };
const n = Math.min(4, queue.length, Math.max(1, os.cpus().length - 1)); const url = p.url();
await Promise.all(Array.from({ length: n }, async (_, i) => { let pg = p; if (i) { pg = await (await b.newContext()).newPage(); await pg.goto(url); await pg.waitForFunction('window.ready'); } await worker(pg); }));
fs.writeFileSync(mf, JSON.stringify(all)); await b.close(); srv.close();
