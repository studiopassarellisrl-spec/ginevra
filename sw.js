/* GINEVRA sul telefono: la pagina si prende sempre da internet (così è sempre l'ultima versione);
   la copia salvata serve solo ad aprirla quando manca la rete. I dati non passano mai da qui. */
const CACHE = 'ginevra-pagina';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const url = new URL(r.url);
  if (url.search) return;   // il ritorno da Microsoft (?code=…) non si salva mai
  e.respondWith((async () => {
    try {
      const risposta = await fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' });
      if (risposta.ok) { const c = await caches.open(CACHE); await c.put(url.href, risposta.clone()); }
      return risposta;
    } catch (err) {
      const c = await caches.open(CACHE);
      const salvata = await c.match(url.href) || (r.mode === 'navigate' ? (await c.match(new URL('./', location.href).href) || await c.match(new URL('./index.html', location.href).href)) : null);
      if (salvata) return salvata;
      throw err;
    }
  })());
});
