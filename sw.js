// === HH_APP_NETWORK_FIRST_SW_V2 ===
const CACHE_NAME = "hh-app-shell-v48";
const CORE_FALLBACK_URLS = ["./", "./index.html", "./manifest.json"];

const NETWORK_FIRST_EXT = /\.(?:html|js|css|json)$/i;
const IMAGE_FONT_EXT = /\.(?:webp|png|jpe?g|gif|svg|ico|woff2?)$/i;

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_FALLBACK_URLS.map((u) =>
          fetch(u, { cache: "no-cache", credentials: "same-origin" })
            .then((res) => (res && res.ok ? cache.put(u, res.clone()) : null))
            .catch(() => null)
        )
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const isNav = request.mode === "navigate";
  const cacheKey = isNav ? "./index.html" : request;

  try {
    // Use request.url directly (avoids navigate-mode Request constructor errors in WebView)
    const fresh = await fetch(request.url, {
      cache: "no-cache",
      credentials: "same-origin",
    });
    if (fresh && fresh.ok && fresh.type === "basic") {
      cache.put(cacheKey, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (err) {
    const exact = await cache.match(cacheKey);
    if (exact) return exact;
    const loose = await cache.match(request, { ignoreSearch: true });
    if (loose) return loose;
    if (isNav) {
      const shell = (await cache.match("./index.html")) || (await cache.match("./"));
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const netPromise = fetch(request, { credentials: "same-origin" })
    .then((res) => {
      if (res && res.ok && res.type === "basic") {
        cache.put(request, res.clone()).catch(() => {});
      }
      return res;
    })
    .catch(() => null);

  if (cached) return cached;
  const fresh = await netPromise;
  if (fresh) return fresh;
  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return;

  const url = new URL(req.url);
  // Bypass cross-origin APIs (Firebase, Hugging Face streams, Telegram SDK, Google Fonts)
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  if (req.mode === "navigate" || path.endsWith("/") || NETWORK_FIRST_EXT.test(path)) {
    event.respondWith(networkFirst(req));
    return;
  }

  if (IMAGE_FONT_EXT.test(path)) {
    event.respondWith(staleWhileRevalidate(req));
  }
});
