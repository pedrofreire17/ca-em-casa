// Guarda a app no telemóvel para abrir sem rede.
const CACHE = 'ca-em-casa-v15';
const FICHEIROS = ['./', './index.html', './styles.css', './js/dishes.js', './js/receitas.js', './js/casas.js', './js/store.js', './js/plano.js', './js/legumes.js', './js/sync.js', './js/avisos.js', './js/ui-base.js', './js/navegacao.js', './js/planear-passos.js', './js/planear-compras.js', './js/hoje-refeicoes.js', './js/voz.js', './js/trocas-eventos.js', './js/novidades.js', './js/pratos.js', './js/copia-casas.js', './js/familia-mais.js', './js/arranque.js', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './manifest.webmanifest', './js/registo.js', './fonts/inter-400.woff2', './fonts/inter-600.woff2', './fonts/inter-700.woff2', './fonts/inter-800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AVISOS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // Rede primeiro (para ver sempre a versão nova); sem rede, ou rede muito lenta (4 s), usa a cópia guardada.
  const daCache = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const daRede = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; });
  const lenta = new Promise(res => setTimeout(res, 4000)).then(daCache);
  e.respondWith(Promise.race([daRede.catch(daCache), lenta.then(r => r || daRede)]).then(r => r || daRede).catch(daCache));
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
