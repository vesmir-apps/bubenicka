/*
  service-worker.js - Makes the app work without internet.

  What it does:  the browser runs this file in the background. It saves a copy of
                 every file in the phone and always answers from that copy, so the
                 app opens at once, with or without connection.
  How to use it: nothing to do here. After changing ANY file of the app, run
                     python3 tools/make-offline-list.py
                 It writes a new version in offline-files.js, and that is how the
                 phones find out that there is something new.
  Depends on:    offline-files.js.
*/
importScripts("offline-files.js");     // gives self.OFFLINE = { version, files }

// Several apps can live in the same github.io address and they share this
// storage: the name says whose copy it is, and only our own copies are deleted.
const PREFIX = `bubenicka:${self.registration.scope}:`;
const CACHE_NAME = PREFIX + self.OFFLINE.version;

// ==================== Saving the files ====================

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // All or nothing: if one file fails, the browser will try again another time
    // and the previous version keeps working. "reload" skips older copies.
    await cache.addAll(self.OFFLINE.files.map(file => new Request(file, { cache: "reload" })));
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

/** The page sends this when she accepts the new version. */
self.addEventListener("message", event => {
  if (event.data === "use-new-version") self.skipWaiting();
});

// ==================== Answering ====================

self.addEventListener("fetch", event => {
  const isOurs = event.request.url.startsWith(self.registration.scope);
  if (event.request.method === "GET" && isOurs) event.respondWith(answer(event.request));
});

async function answer(request) {
  const cache = await caches.open(CACHE_NAME);
  // ignoreSearch: an address with ?something is still the same file.
  const saved = await cache.match(request, { ignoreSearch: true });
  if (saved) return saved;
  if (request.mode === "navigate") return (await cache.match("index.html")) || fetch(request);
  return fetch(request);
}
