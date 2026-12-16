/* Service worker del sitio de presentaciones de 3° A.
   Nació con el deck del lunes 14 (S1-Lunes_WEB v4.1) y desde Indice_WEB_v1.1
   también guarda el índice (hub) para que abra sin señal tras la primera
   visita, y desde S2-Martes_WEB_v1.0 (Indice_WEB_v1.4) también el deck del
   martes 15, y desde S2-Miercoles_WEB_v1.1 también el deck del miércoles 16 (su caché sube a miercoles16-v3 con S2-Miercoles_WEB_v1.2).
   Es UN solo service worker para todo el sitio: el ámbito (la raíz)
   sólo admite un registro, así que el índice y el deck del lunes registran
   este mismo archivo.
   Estrategia en ambas páginas: red primero (siempre la versión más nueva con
   internet) y la copia guardada como respaldo cuando no hay señal. */
const CACHE_LUNES = 'lunes14-v41';
const CACHE_HUB = 'hub-v1';
const CACHE_MARTES = 'martes15-v11';
const CACHE_MIERCOLES = 'miercoles16-v3';
const PAGE_LUNES = '/lunes-14.html';
const PAGE_MARTES = '/martes-15.html';
const PAGE_MIERCOLES = '/miercoles-16.html';
const ASSETS_MIERCOLES = [PAGE_MIERCOLES]; // las láminas para colorear van incrustadas en el propio archivo del deck
const PAGES_HUB = ['/', '/index.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    Promise.all([
      caches.open(CACHE_LUNES).then((c) => c.add(PAGE_LUNES)).catch(() => {}),
      caches.open(CACHE_HUB).then((c) => c.addAll(PAGES_HUB)).catch(() => {}),
      caches.open(CACHE_MARTES).then((c) => c.add(PAGE_MARTES)).catch(() => {}),
      caches.open(CACHE_MIERCOLES).then((c) => Promise.all(ASSETS_MIERCOLES.map((a) => c.add(a).catch(() => {})))).catch(() => {})
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_LUNES && k !== CACHE_HUB && k !== CACHE_MARTES && k !== CACHE_MIERCOLES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  let cacheName = null;
  let key = null;
  if (url.pathname === PAGE_LUNES) { cacheName = CACHE_LUNES; key = PAGE_LUNES; }
  else if (url.pathname === PAGE_MARTES) { cacheName = CACHE_MARTES; key = PAGE_MARTES; }
  else if (ASSETS_MIERCOLES.includes(url.pathname)) { cacheName = CACHE_MIERCOLES; key = url.pathname; }
  else if (url.pathname === '/' || url.pathname === '/index.html') { cacheName = CACHE_HUB; key = url.pathname; }
  if (!cacheName) return; // cualquier otra ruta: red normal, sin intervenir
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copy = r.clone();
        caches.open(cacheName).then((c) => c.put(key, copy));
        return r;
      })
      .catch(() => caches.match(key))
  );
});
