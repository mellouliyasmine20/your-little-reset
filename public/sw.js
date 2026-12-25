const C = 'ylr-v1'
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(async c => {
  const html = await (await fetch('/')).text()
  await c.addAll(['/', '/manifest.webmanifest', ...(html.match(/\/assets\/[^"]+/g) ?? [])]); self.skipWaiting()
})))
self.addEventListener('activate', e => e.waitUntil(clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r }).catch(() => caches.match(e.request, { ignoreVary: true })))
})
