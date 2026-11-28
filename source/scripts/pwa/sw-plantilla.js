// Service worker del Simulador PAES (generado en el build por vite.config.ts; no editar dist/sw.js).
// Guarda la app completa al instalarse para poder abrirla con mala señal o sin conexión.
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'fuentes').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fuentes de Google: se usan las guardadas y se actualizan en segundo plano.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('fuentes').then(async (c) => {
      const guardada = await c.match(req, { ignoreVary: true });
      const red = fetch(req).then((r) => { c.put(req, r.clone()); return r; }).catch(() => guardada);
      return guardada || red;
    }));
    return;
  }
  if (url.origin !== self.location.origin || url.pathname.startsWith('/_vercel')) return;

  // Páginas: primero la red (para tener siempre la versión nueva); sin conexión, la app guardada.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html', { ignoreVary: true })));
    return;
  }

  // Archivos de la app (con hash en el nombre): primero lo guardado.
  e.respondWith(caches.match(req, { ignoreVary: true }).then((r) => r || fetch(req).then((res) => {
    if (res.ok && url.pathname.startsWith('/assets/')) {
      const copia = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copia));
    }
    return res;
  })));
});
