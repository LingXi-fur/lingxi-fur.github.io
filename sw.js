const CACHE_NAME = 'lingxi-hub-v1'
self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(['./', './index.html', './favicon.svg', './manifest.webmanifest']).catch(() => {})),
  )
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const u = new URL(e.request.url)
  if (u.origin !== self.location.origin || u.pathname !== '/' && !u.pathname.startsWith('/index') && !u.pathname.endsWith('favicon.svg') && !u.pathname.endsWith('manifest.webmanifest')) return
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) caches.open(CACHE_NAME).then((c) => c.put(e.request, res.clone()))
        return res
      })
      .catch(() => caches.match(e.request)),
  )
})
