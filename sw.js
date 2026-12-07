/* WebKitty Lite 14.02 — Service Worker (بديل حديث لـ AppCache) */
var CACHE_NAME = "webkitty-1402-v16";
var ASSETS = [
  "./",
  "index.html",
  "jb.html",
  "jb13.html",
  "jbw.html",
  "help.html",
  "payloads.html",
  "cache.html",
  "goldhen.html",
  "css/ps4a.css",
  "img/logo.jpg",
  "img/logo-sm.jpg",
  "js/shim.js",
  "js/quiet.js",
  "src/main.js",
  "src/misc.js",
  "src/userland.js",
  "src/kernel.js",
  "src/thread.js",
  "src/ps4/impl.js",
  "src/ps4/afterglow.js",
  "src/ps4/payload.bin",
  "src/relapse/jb.js",
  "src/relapse/core.js",
  "src/relapse/mem.js",
  "src/relapse/int64.js",
  "src/relapse/ps4_offsets.js",
  "src/relapse/rpc_worker.js",
  "src/kpatches/1100.bin",
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE_NAME ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(e.request, copy); }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match("index.html");
      });
    })
  );
});
