// Primero la red (para recibir mejoras), y si no hay internet, la copia guardada.
const C = 'zubs-11', SND = 'zubs-son-1'; // los instrumentos van aparte: pesan 4 MB y no cambian
const F = ['./', 'index.html', 'estilo.css', 'pitch.js', 'sonido.js', 'datos.js', 'programas.js', 'rutinas.js', 'anima.js', 'cuerpo.js', 'dibujos.js', 'fuerza.js', 'componer.js', 'curso.js', 'taller.js', 'oido.js', 'escucha.js', 'aire.js', 'bm.js', 'pista.js', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(entona|zubs)-/.test(x) && x !== C && x !== SND).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http') || e.request.url.startsWith('https://lrclib.net/')) return;
  if (/\/snd\/[a-z]+\.mp3$/.test(e.request.url)) return e.respondWith(caches.open(SND).then(c => c.match(e.request.url).then(g => g || fetch(e.request.url).then(r => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
