/* Service worker del deck del lunes 14 (S1-Lunes_WEB v4.1): modo sin señal.
   Sólo atiende las peticiones de lunes-14.html; todo lo demás pasa directo a la red.
   Estrategia: red primero (siempre la versión más nueva con internet) y la
   copia guardada como respaldo cuando no hay señal. */
const CACHE = 'lunes14-v41';
const PAGE = '/lunes-14.html';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.add(PAGE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname !== PAGE) return; // cualquier otra ruta: red normal, sin intervenir
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(PAGE, copy));
        return r;
      })
      .catch(() => caches.match(PAGE))
  );
});
