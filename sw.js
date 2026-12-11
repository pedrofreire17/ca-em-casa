// Guarda a app no telemóvel para abrir sem rede.
const CACHE = 'ca-em-casa-v8';
const FICHEIROS = ['./', './index.html', './styles.css', './js/dishes.js', './js/store.js', './js/plano.js', './js/sync.js', './js/avisos.js', './js/app.js', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AVISOS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Rede primeiro (para ver sempre a versão nova), cache quando não há rede.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});

// Avisos: a app guarda a lista (avisos.json); aqui mostram-se os que já chegaram à hora, uma vez cada.
const AVISOS = 'ca-em-casa-avisos';
async function mostrarAvisos() {
  const c = await caches.open(AVISOS);
  const lista = await (await c.match('./avisos.json'))?.json().catch(() => []) || [];
  const vistos = new Set(await (await c.match('./avisos-vistos.json'))?.json().catch(() => []) || []);
  const agora = Date.now();
  for (const a of lista) {
    if (vistos.has(a.id) || a.quando > agora || a.quando < agora - 6 * 36e5) continue;
    await self.registration.showNotification(a.titulo, { body: a.texto, icon: 'icon-192.png', badge: 'icon-192.png', tag: a.id });
    vistos.add(a.id);
  }
  await c.put('./avisos-vistos.json', new Response(JSON.stringify([...vistos].slice(-300))));
}
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'ver-avisos') e.waitUntil(mostrarAvisos()); });
self.addEventListener('periodicsync', e => { if (e.tag === 'avisos') e.waitUntil(mostrarAvisos()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
