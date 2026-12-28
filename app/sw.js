// Skifteboksen service worker: lets the app open offline once it has been visited.
// Scope is the app folder. Bump CACHE when any app file changes.
var CACHE = "skifteboksen-v10";
var SHELL = [
  "./", "./home.html", "./add.html", "./status.html", "./profile.html", "./tryon.html",
  "./home.js", "./add.js", "./add-nav.js", "./status.js", "./status-nav.js", "./profile.js", "./tryon.js",
  "./season-config.js", "./vendor/fflate.js", "./pwa.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Pages: network first, so changes show up; fall back to the cached copy offline.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res;
    }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("./home.html"); }); }));
    return;
  }
  // Everything else: cache first, then network.
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    });
  }));
});
