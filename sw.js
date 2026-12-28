const CACHE_NAME = "arc-en-ciel-audit-20261228-1";
const CACHE_PREFIX = "arc-en-ciel-";
const CORE_ASSETS = [
  "./", "./index.html", "./404.html", "./styles.css", "./app.js",
  "./manifest.webmanifest", "./assets/icon.svg", "./assets/logo-mark.webp",
  "./data/restaurant.json", "./data/restaurant-menu.json", "./data/lounge-menu.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then(response => {
        if (response.ok) {
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, response.clone()))
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request) ||
          await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        if (request.mode === "navigate") {
          return (await caches.match("./index.html")) ||
            new Response("Page indisponible hors ligne.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        }
        throw new Error("Ressource indisponible hors ligne.");
      })
  );
});