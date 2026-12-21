// ABBY service worker: network first for pages; when the network fails, show
// the cached offline page. Static assets are cached as they are used.
const VERSION = "abby-v1";
const scope = self.registration.scope; // ends with "/"
const OFFLINE = new URL("offline/", scope).href;
const OFFLINE_ALT = new URL("offline", scope).href;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) => c.add(OFFLINE).catch(() => c.add(OFFLINE_ALT))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // The standalone concept stores (concepts/) are separate sites: leave them alone.
  if (/^(ask-abby|minna|axiom|shared)\//.test(req.url.slice(scope.length))) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(async () => (await caches.match(OFFLINE)) || (await caches.match(OFFLINE_ALT)) || Response.error()),
    );
    return;
  }
  if (req.url.includes("/_next/static/")) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
  }
});
