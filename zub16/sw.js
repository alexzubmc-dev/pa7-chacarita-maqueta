// Primero la red (para recibir mejoras), y si no hay internet, la copia guardada.
const C = 'zub16-2', SND = 'zub16-son-1'; // los sonidos van aparte: pesan 2 MB y no cambian
const F = ['./', 'index.html', 'estilo.css', 'proyecto.js', 'motor.js', 'dibujos.js', 'daw.js', 'niveles.js', 'exporta.js', 'puente.js', 'practica.js', 'misiones.js', 'flota.js', 'juego.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'puente/device_Zub16.py', 'fuentes/doto-900.woff2', 'fuentes/geist-400_700.woff2', 'fuentes/spacemono-400.woff2', 'fuentes/spacemono-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^zub16-/.test(x) && x !== C && x !== SND).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (/\/snd\/[a-z]+\.mp3$/.test(e.request.url)) return e.respondWith(caches.open(SND).then(c => c.match(e.request.url).then(g => g || fetch(e.request.url).then(r => { if (r.status === 200) c.put(e.request.url, r.clone()); return r; }))));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error())));
});
