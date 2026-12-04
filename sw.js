/* Cedolino service worker: offline, aggiornamenti, condivisione di file */
const VERSION = 'cedolino-v27';
const CORE = ['./', './index.html', './styles.css', './engine.js', './app.js', './manifest.webmanifest', './temi/labas-temi.css', './temi/labas-temi.js', './temi/labas-icone.js', './icons/icon.svg?v=2', './icons/icon-192.png?v=2', './icons/icon-512.png?v=2', './icons/maskable-512.png?v=2', './icons/apple-touch-180.png?v=2'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'];
const LIBS = 'cedolino-libs-v1', SHARE = 'cedolino-share';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION); await c.addAll(CORE);
    const l = await caches.open(LIBS); await Promise.all(CDN.map((u) => l.match(u).then((hit) => hit || fetch(u, { mode: 'no-cors' }).then((r) => l.put(u, r)).catch(() => {}))));
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = [VERSION, LIBS, SHARE];
    await Promise.all((await caches.keys()).filter((k) => /^cedolino/.test(k) && !keep.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  if (labIconaManifest(e, 'ced', 'temi/icone/')) return;
  const req = e.request; const url = new URL(req.url);
  // file condivisi da altre app (menu Condividi di Android)
  if (req.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData(); const files = fd.getAll('file').filter((f) => f && f.size);
        const c = await caches.open(SHARE); for (const k of await c.keys()) await c.delete(k);
        await Promise.all(files.map((f, i) => c.put(`./__condiviso/${i}`, new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-nome': encodeURIComponent(f.name || `file-${i}`) } }))));
      } catch (err) {}
      return Response.redirect('./?app=pwa#condiviso', 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
  const libreria = /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(url.host);
  if (libreria) {
    // librerie e caratteri: dalla cache se ci sono (non cambiano), poi rete
    e.respondWith(caches.open(LIBS).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.hostname.endsWith('supabase.co')) return;
  // kit stampa (immagini grandi e zip): sempre dalla rete, senza riempire la cache dell'app
  if (/\/stampa\//.test(url.pathname)) return;
  // file dell'app: rete prima (aggiornamenti subito), cache se sei offline
  e.respondWith(fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});

/* avvisi (notifiche) programmati da Cedolino */
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Cedolino', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Cedolino', { body: d.body || '', icon: './icons/icon-192.png?v=2', badge: './icons/icon-192.png?v=2', tag: d.tag || 'cedolino', data: { url: d.url || './#home' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || './#home', self.registration.scope).href;
  e.waitUntil((async () => {
    const tutti = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of tutti) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); try { await c.navigate(url); } catch (err) { c.postMessage({ vai: url }); } return; } }
    await self.clients.openWindow(url);
  })());
});
/* icona scelta nell'app: il manifest usa l'icona del tema (vedi temi/labas-icone.js) */
function labIconaManifest(e,app,base){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!/manifest\.webmanifest$/.test(u.pathname))return false;
e.respondWith(caches.open("icona-scelta").then(function(c){return c.match("./__icona-"+app)}).then(function(r){return r?r.text():""}).catch(function(){return ""}).then(function(id){
return fetch(e.request).catch(function(){return caches.match(e.request,{ignoreSearch:true})}).then(function(res){if(!id||id==="orig"||!res||!res.ok)return res;
return res.clone().json().then(function(m){(m.icons||[]).forEach(function(i){var s=parseInt(i.sizes,10)||512;i.src=base+id+"-"+(s<=192?192:512)+".png";i.type="image/png"});return new Response(JSON.stringify(m),{headers:{"content-type":"application/manifest+json"}})}).catch(function(){return res})})}));return true}
