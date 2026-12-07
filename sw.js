/* WebKitty Lite — Service Worker */
var CACHE_NAME = "webkitty-1402-v20";
var ASSETS = [
  "./",
  "./index.html",
  "cache.html",
  "goldhen.html",
  "jb.html",
  "jb13.html",
  "jbw.html",
  "help.html",
  "payloads.html",
  "css/ps4a.css",
  "img/logo.jpg",
  "img/logo-sm.jpg",
  "js/shim.js",
  "js/quiet.js",
  "src/wobkot/main.js",
  "src/wobkot/misc.js",
  "src/wobkot/userland.js",
  "src/wobkot/kernel.js",
  "src/wobkot/lapse.js",
  "src/wobkot/thread.js",
  "src/wobkot/worker.js",
  "src/wobkot/ps4/impl.js",
  "src/wobkot/ps4/afterglow.js",
  "src/kpatches/1000.bin",
  "src/kpatches/1050.bin",
  "src/kpatches/1100.bin",
  "src/kpatches/1102.bin",
  "src/kpatches/1150.bin",
  "src/kpatches/1200.bin",
  "src/kpatches/1250.bin",
  "src/kpatches/1300.bin",
  "src/kpatches/1302.bin",
  "src/kpatches/1350.bin",
  "src/kpatches/1352.bin",
  "src/kpatches/1400.bin",
  "src/kpatches/1402.bin",
  "src/kpatches/600.bin",
  "src/kpatches/620.bin",
  "src/kpatches/650.bin",
  "src/kpatches/670.bin",
  "src/kpatches/700.bin",
  "src/kpatches/750.bin",
  "src/kpatches/800.bin",
  "src/kpatches/850.bin",
  "src/kpatches/900.bin",
  "src/kpatches/903.bin",
  "src/kpatches/950.bin",
  "payloads/goldhen.bin",
  "src/relapse/bundle.js",
  "src/relapse/rpc_worker.js",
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
