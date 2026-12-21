/* TCMA service worker: app jaisi speed + offline support.
   Online ho to hamesha naya version, offline ho to saved copy,
   aur kuch bhi saved na ho to offline.html (English). */

const CACHE = "tcma-v7";

const SHELL = [
    "./",
    "index.html",
    "student.html",
    "admin.html",
    "offline.html",
    "style.css",
    "script.js",
    "logo.png",
    "manifest.webmanifest",
    "hero-mobile.webp",
    "hero-student.webp",
    "hero-desktop.webp",
    "hero-book.webp",
    "school-1.jpg",
    "school-2.jpg",
    "school-3.jpg",
    "school-4.jpg",
    "school-5.jpg"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE)
            // ek file na mile (404) to baqi phir bhi save hon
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

async function offlineFallback(req) {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;

    if (req.mode === "navigate") {
        // pehle isi page ka saved version, phir offline page
        const page = await cache.match(new URL(req.url).pathname.split("/").pop() || "index.html", { ignoreSearch: true });
        if (page) return page;
        const off = await cache.match("offline.html");
        if (off) return off;
    }

    return new Response("No internet connection.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
}

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    if (!/^https?:$/.test(url.protocol)) return;

    // internet check (?ping=...): sirf network, kabhi cache nahi.
    // Net na ho to ye fail hona chahiye taake page sahi pehchane.
    if (url.origin === self.location.origin && url.searchParams.has("ping")) {
        event.respondWith(fetch(req, { cache: "no-store" }));
        return;
    }

    if (url.origin === self.location.origin) {
        // network-first: online ho to naya, offline ho to saved copy
        event.respondWith(
            // no-cache: browser ki purani HTTP cache ke bajaye hamesha server se naya check
            fetch(req, { cache: "no-cache" })
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy));
                    }
                    return res;
                })
                .catch(() => offlineFallback(req))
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
                .catch(() => hit || new Response("", { status: 504 }));
            return hit || net;
        })
    );
});
