// Inglés de Sala – service worker: guarda la app y los audios para usarla sin internet
const CACHE = 'ingles-sala-v5.3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './carta-img.bin'];
const AUDIO = ["audio-carta.bin", "audio-mesa.bin", "audio-num.bin", "audio-u01.bin", "audio-u02.bin", "audio-u03.bin", "audio-u04.bin", "audio-u05.bin", "audio-u06.bin", "audio-u07.bin", "audio-u08.bin", "audio-u09.bin", "audio-u10.bin", "audio-u11.bin", "audio-u12.bin", "audio-u13.bin", "audio-u14.bin", "audio-u15.bin", "audio-u16.bin", "audio-u17.bin", "audio-u18.bin", "audio-u19.bin", "audio-u20.bin", "audio-u21.bin", "audio-u22.bin", "audio-u23.bin", "audio-u24.bin"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(CORE); await Promise.allSettled(AUDIO.map(f => c.add('./' + f))); }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(Promise.race([fetch(req), timeout(3500)]).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
