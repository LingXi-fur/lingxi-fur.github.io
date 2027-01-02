const CACHE_NAME = 'lingxi-hub-v16'
self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((c) => c.addAll(['./index.html', './studio/', './favicon.svg', './manifest.webmanifest']).catch(() => {})),
  )
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => /^lingxi-hub-v[0-9]+$/.test(key) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const u = new URL(e.request.url)
  const allowed = [
    '/',
    '/index.html',
    '/studio/',
    '/studio/index.html',
    '/try/',
    '/try/index.html',
    '/try/art/together.webp',
    '/try/art/apricot.webp',
    '/try/art/mint.webp',
    '/favicon.svg',
    '/manifest.webmanifest',
  ]
  if (u.origin !== self.location.origin || !allowed.includes(u.pathname)) return
  const path = u.pathname === '/' ? '/index.html' : u.pathname.replace(/^\/(studio|try)\/index\.html$/, '/$1/')
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (!res.ok || res.redirected || u.search) return res
        const copy = res.clone()
        return caches
          .open(CACHE_NAME)
          .then((c) => c.put(path, copy))
          .catch(() => {})
          .then(() => res)
      })
      .catch(() => caches.match(path, { cacheName: CACHE_NAME })),
  )
})
