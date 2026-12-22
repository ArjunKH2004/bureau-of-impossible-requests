// /live on the website: hands a visitor's connection to the live room
export function onRequest({ request, env }) {
  if (request.headers.get('Upgrade') !== 'websocket') return new Response('The Bureau receives visitors by WebSocket.', { status: 426 });
  if (new URL(request.headers.get('Origin') || 'http://none').host !== new URL(request.url).host) return new Response('Not from here.', { status: 403 });
  return env.BUREAU.get(env.BUREAU.idFromName('main')).fetch(request);
}
