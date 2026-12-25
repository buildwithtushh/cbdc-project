const CACHE_NAME = 'cbdc-studio-v4'

function scopeUrl(relPath) {
  return new URL(relPath, self.registration.scope).toString()
}

const PRECACHE_REL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/on-prem-architecture.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_REL.map(scopeUrl)))
      .catch(() => undefined),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Network-first for HTML navigations so users always get fresh hashed asset references after deploys
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(scopeUrl('./index.html'), copy)).catch(() => undefined)
          }
          return res
        })
        .catch(() => caches.match(scopeUrl('./index.html'))),
    )
    return
  }

  // Cache-first for static assets; never substitute or cache HTML fallback for non-navigation requests
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached
      return fetch(req).then((res) => {
        const contentType = res.headers.get('content-type') || ''
        if (res && res.status === 200 && res.type === 'basic' && !contentType.includes('text/html')) {
          const copy = res.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => undefined)
        }
        return res
      })
    }),
  )
})

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {}
  const title = data.title || 'CBDC Studio Alert'
  const options = {
    body: data.body || 'Quick CBDC / DTSP / RTSP review reminder!',
    icon: scopeUrl('./icons/icon-192.png'),
    badge: scopeUrl('./icons/icon-192.png'),
    vibrate: [120, 60, 120],
    tag: data.tag || 'cbdc-alert',
    data: { url: data.url || scopeUrl('./') },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = (event.notification.data && event.notification.data.url) || scopeUrl('./')
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl).catch(() => undefined)
          return client.focus()
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl)
      return undefined
    }),
  )
})
