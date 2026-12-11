const cachePrefix = "t0it-static-";
const cacheName = `${cachePrefix}v7`;
const assetPaths = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./map.js",
  "./menu.js",
  "./translations.js",
  "./vendor/leaflet/leaflet.css",
  "./vendor/leaflet/leaflet.js",
  "./tartu-walk-network.js",
  "./app.webmanifest",
  "./images/kana-riis-hero.webp",
  "./images/kana-wrap.webp",
  "./images/penne.webp",
  "./images/riisikauss.webp",
  "./images/juustuburger.webp",
  "./images/kebab.webp",
  "./images/pitsa.webp",
  "./images/friikartulid.webp",
  "./images/pannkoogid.webp",
  "./images/burrito.webp",
  "./images/toit-192.png",
  "./images/toit-512.png"
];
const assetUrls = new Set(assetPaths.map((path) => new URL(path, self.registration.scope).href));
const homeUrls = new Set([self.registration.scope, new URL("./index.html", self.registration.scope).href]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => {
    return cache.addAll(assetPaths.map((path) => new Request(path, { cache: "reload" })));
  }));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName);
    await Promise.all(oldKeys.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  url.hash = "";
  const isHome = request.mode === "navigate" && homeUrls.has(url.href);
  if (request.method !== "GET" || (!isHome && !assetUrls.has(request.url))) {
    return;
  }

  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch {
      const cache = await caches.open(cacheName);
      return await cache.match(isHome ? "./index.html" : request) ?? Response.error();
    }
  })());
});
