// /live on the website: hands a visitor's connection to the live room
const HOMES = ['kharjun.com', 'www.kharjun.com']; // other addresses that show the same game
export function onRequest({ request, env }) {
  if (request.headers.get('Upgrade') !== 'websocket') return new Response('The Bureau receives visitors by WebSocket.', { status: 426 });
  let from = ''; try { from = new URL(request.headers.get('Origin')).host; } catch { }
  if (from !== new URL(request.url).host && !HOMES.includes(from)) return new Response('Not from here.', { status: 403 });
  return env.BUREAU.get(env.BUREAU.idFromName('main')).fetch(request);
}
