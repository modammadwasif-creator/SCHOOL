/* TCMA service worker: app jaisi speed + offline.
   Online ho to hamesha naya version; offline ho to cache se. */

const CACHE = "tcma-v2";

const SHELL = [
    "./",
    "index.html",
    "student.html",
    "admin.html",
    "style.css",
    "script.js",
    "logo.png",
    "manifest.webmanifest",
    "images/school-1.jpg",
    "images/school-2.jpg",
    "images/school-3.jpg",
    "images/school-4.jpg",
    "images/school-5.jpg",
    "images/hero-student.webp"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE)
            .then((cache) => Promise.allSettled(SHELL.map((u) => cache.add(u))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    if (!/^https?:$/.test(url.protocol)) return;

    const sameOrigin = url.origin === self.location.origin;

    if (sameOrigin) {
        // network-first: update turant dikhe, offline mein cache
        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy));
                    }
                    return res;
                })
                .catch(() => caches.match(req).then((hit) => hit || caches.match("index.html")))
        );
        return;
    }

    // bahar ki cheezein (gallery photos, fonts, icons): cache-first + background update
    event.respondWith(
        caches.match(req).then((hit) => {
            const net = fetch(req)
                .then((res) => {
                    if (res && (res.ok || res.type === "opaque")) {
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy));
                    }
                    return res;
                })
                .catch(() => hit);
            return hit || net;
        })
    );
});
