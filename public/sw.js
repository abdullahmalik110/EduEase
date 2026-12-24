// EduEase offline support. Pages are fetched fresh whenever the network answers, so a demo never shows an old version;
// the saved copy is used only when the network does not answer. The model routes are never saved.
const CACHE = "eduease-v1";
const START = ["/", "/student", "/school", "/government", "/ngo", "/jobs"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(START)).catch(() => undefined).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  // Files whose names change with every build, and the vision models: the saved copy is always right.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/vision/")) {
    event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
      return res;
    })));
    return;
  }
  // Everything else: the network first, the saved copy when offline.
  event.respondWith(fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
    return res;
  }).catch(() => caches.match(request).then((hit) => hit ?? caches.match(url.pathname)).then((hit) => hit ?? Response.error())));
});
