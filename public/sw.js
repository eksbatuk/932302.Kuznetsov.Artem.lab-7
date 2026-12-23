const CACHE_NAME = "about-me-v1";

const STATIC_FILES = [
    "/",
    "/about",
    "/index.html",
    "/style.css",
    "/script.js",
    "/manifest.json",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
];

// Картинки могут отсутствовать, поэтому кешируются по отдельности
const IMAGES = [1, 2, 3, 4, 5, 6, 7].map((n) => `/img${n}.jpg`);

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            await cache.addAll(STATIC_FILES);
            await Promise.allSettled(IMAGES.map((image) => cache.add(image)));
            await self.skipWaiting();
        })
    );
});

// Удаление старых версий кеша
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// Сначала сеть, без сети берётся копия из кеша
self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);

    if (event.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();
                    event.waitUntil(
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
                    );
                }
                return response;
            })
            .catch(async () => {
                const cached = await caches.match(event.request, { ignoreSearch: true });
                return cached || Response.error();
            })
    );
});
