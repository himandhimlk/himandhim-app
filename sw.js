// === HH_STANDALONE_SW_V1 ===
const CACHE_NAME = "hh-app-shell-v19";
const SHELL_ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never intercept Firebase RTDB, Hugging Face video/image streams, or Telegram APIs
  if (
    url.hostname.includes("firebasedatabase.app") ||
    url.hostname.includes("hf.space") ||
    url.hostname.includes("telegram.org") ||
    req.headers.has("range")
  ) {
    return;
  }

  // Network-first strategy: always pull latest GitHub Pages updates, fall back to cache offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp && resp.status === 200 && resp.type === "basic") {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
  }
});
