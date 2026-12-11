/* Service worker optionnel de « Ma Cave à Vin » : permet d'ouvrir l'application sans réseau.
   À placer dans le même dossier que index.html (même site HTTPS). */
const CACHE = 'ma-cave-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const u = new URL(req.url);
  const isApp = u.origin === location.origin;
  const isLib = /cdn\.tailwindcss\.com|cdn\.jsdelivr\.net|unpkg\.com/.test(u.host);
  if(!isApp && !isLib) return;              /* Supabase, Groq, bases ouvertes : jamais mis en cache */
  e.respondWith(
    fetch(req).then(res => {
      if(res && (res.ok || res.type === 'opaque')){ const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req).then(m => m || (req.mode === 'navigate' ? caches.match('index.html') || caches.match('./') : undefined)))
  );
});
