// Guarda una copia de la web para abrirla sin cobertura. Con internet manda siempre la versión publicada.
const C = 'c49-v1', RAIZ = new URL('./', self.location).href;
async function guarda(res) {
  const html = await res.clone().text(), c = await caches.open(C), antes = await c.match(RAIZ);
  if (antes && await antes.text() === html) return;
  const F = [...new Set([...html.matchAll(/(?:src|href)="((?:[\w-]+\/)*[\w.-]+\.(?:js|css|png|webp|jpg|webmanifest)(?:\?v=\d+)?)"/g)].map(m => new URL(m[1], RAIZ).href))]
    .filter(u => /\.(js|css|webmanifest)(\?|$)/.test(u) || /\/(logo[\w-]*|icono-\d+)\.png$/.test(u));
  for (const u of F) { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) return; await c.put(u, r); }
  await c.put(RAIZ, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  for (const k of await c.keys()) if (k.url !== RAIZ && !F.includes(k.url)) await c.delete(k);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(RAIZ, { cache: 'no-cache' }).then(r => r.ok && guarda(r)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !q.url.startsWith(RAIZ) || u.pathname.includes('/taller/')) return; // el Taller 3D va aparte
  if (q.mode === 'navigate') {
    if (u.origin + u.pathname !== RAIZ && !u.pathname.endsWith('/index.html')) return;
    e.respondWith(fetch(q).then(r => { if (r.ok) e.waitUntil(guarda(r.clone()).catch(() => {})); return r; }).catch(async () => (await (await caches.open(C)).match(RAIZ)) || Response.error()));
    return;
  }
  e.respondWith(fetch(q).catch(async () => (await (await caches.open(C)).match(q)) || Response.error()));
});
