// ═══════════════════════════════════════════
//  BR-GEEK — Service Worker
//  Cache + Offline básico
// ═══════════════════════════════════════════

const CACHE_NAME = "br-geek-v1";
const OFFLINE_URL = "/";

const CACHE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/css/layout.css",
  "/css/base.css",
  "/css/components.css",
  "/css/animations.css",
  "/css/themes.css",
  "/css/frames.css",
  "/css/responsive.css",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
];

// ═══ INSTALAÇÃO ═══
self.addEventListener("install", function(event) {
  console.log("[SW] Instalando...");
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      console.log("[SW] Cacheando assets...");
      return cache.addAll(CACHE_ASSETS).catch(function(err) {
        console.log("[SW] Alguns assets falharam:", err);
      });
    })
  );
  self.skipWaiting();
});

// ═══ ATIVAÇÃO ═══
self.addEventListener("activate", function(event) {
  console.log("[SW] Ativando...");
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            console.log("[SW] Removendo cache antigo:", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ═══ FETCH (rede primeiro, cache como fallback) ═══
self.addEventListener("fetch", function(event) {
  // Só pra GET
  if (event.request.method !== "GET") return;

  // Ignora APIs
  if (event.request.url.includes("/api/")) return;

  event.respondWith(
    fetch(event.request)
      .then(function(response) {
        // Cacheia a resposta
        if (response.status === 200) {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(function() {
        // Offline → tenta cache
        return caches.match(event.request).then(function(cached) {
          return cached || caches.match(OFFLINE_URL);
        });
      })
  );
});