// Keeps a copy of the game in the phone so it also works offline. Online, the newest version always wins.
const CACHE = "drak-1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("drak-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = e.request.mode === "navigate" ? "./" : e.request;
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(key, r.clone()); return r; });
    net.catch(() => {});
    const slow = new Promise((_, no) => setTimeout(no, 4000));          // weak signal: do not wait longer than 4 s
    try { return await Promise.race([net, slow]); }
    catch { return (await cache.match(key, { ignoreSearch: true })) || net; }
  })());
});
