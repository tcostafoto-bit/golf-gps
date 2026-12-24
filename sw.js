const V = 'golfgps-10';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if(e.request.method !== 'GET') return;
  if(u.hostname === 'server.arcgisonline.com'){ // fotos: primeiro as já guardadas
    e.respondWith(caches.open(V).then(async c => { const k = await c.match(e.request); if(k) return k; const r = await fetch(e.request); if(r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }));
  } else if(u.origin === location.origin){ // página: rede primeiro, cópia guardada se não houver rede
    e.respondWith(fetch(e.request.url, { cache: 'no-store' }).then(r => { if(r.ok){ const k = r.clone(); caches.open(V).then(c => c.put(u.pathname, k)); } return r; }).catch(() => caches.open(V).then(c => c.match(u.pathname))));
  }
});
