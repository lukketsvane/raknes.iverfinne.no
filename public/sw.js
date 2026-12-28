const prefix = 'raknes-slekt-'
const current = prefix + 'v1'
const core = ['/', '/lora.ttf', '/bilete/andlet-6.webp', '/bilete/andlet-7.webp', '/bilete/andlet-3.webp', '/bilete/andlet-90002.webp', '/bilete/andlet-90003.webp']

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current)
    await cache.addAll(core.map(path => new Request(path, {cache: 'no-cache', redirect: 'error'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== current) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

async function store(path, response, image) {
  const cache = await caches.open(current)
  await cache.put(path, response)
  if (image) {
    const photos = (await cache.keys()).filter(req => !core.includes(new URL(req.url).pathname))
    await Promise.all(photos.slice(0, -20).map(req => cache.delete(req)))
  }
}

async function load(event, path, image) {
  // pakk.js gjev filene i /a/ namn etter innhaldet, så den lagra er alltid rett
  const fixed = path.startsWith('/a/') && await caches.match(path, {cacheName: current})
  if (fixed) return fixed
  const response = await fetch(event.request, {cache: 'no-cache'}).catch(() => null)
  if (!response || response.status >= 500) {
    return await caches.match(path, {cacheName: current}) || response || Response.error()
  }
  if (response.status === 200 && !response.redirected && (!image || response.headers.get('content-type')?.startsWith('image/'))) {
    event.waitUntil(store(path, response.clone(), image).catch(() => {}))
  }
  return response
}

self.addEventListener('fetch', event => {
  const {request} = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.search) return
  const path = url.pathname === '/index.html' ? '/' : url.pathname
  const image = /^\/(?:bilete(?:\/arkiv)?|kart)\/[^/]+\.(jpe?g|png|webp)$/i.test(path)
  if (core.includes(path) || image) event.respondWith(load(event, path, image))
})
