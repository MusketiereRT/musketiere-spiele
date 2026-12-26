/* Musketiere Missionen: Offline-Speicher.
   Seiten, Comic-Bilder und alle eigenen Dateien: erst Netz (damit Updates sofort ankommen), bei Funkloch aus dem Speicher.
   three.js und Schriften: aus dem Speicher, weil sich diese Adressen nie ändern. */
var V = "mm-v2"; /* neue Version: alter Speicher mit veralteten Comic-Bildern wird gelöscht */
var PAGES = ["/", "/nepal.html", "/ukraine.html", "/hatay.html", "/afrin.html", "/backoffice.html", "/kherson.html", "/izmir.html", "/tecc.html", "/subotica.html"];
var FILES = ["/manifest.webmanifest", "/app/icon-192.png", "/app/icon-512.png", "/app/icon-180.png", "/app/favicon-32.png", "/vorschau.jpg"];
var CDN = ["https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"];
var KEEP = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    var jobs = PAGES.concat(FILES).map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); });
    jobs = jobs.concat(CDN.map(function (u) { return fetch(u, { mode: "cors" }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {}); }));
    return Promise.all(jobs);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function pageKey(url) { var u = new URL(url); return u.pathname === "/index.html" ? "/" : u.pathname; }

self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate" || /\.html$|\/$/.test(url.pathname)) {
      var key = pageKey(req.url);
      e.respondWith(fetch(req).then(function (r) {
        if (r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(key, cp); }); }
        return r;
      }).catch(function () { return caches.match(key).then(function (m) { return m || caches.match("/"); }); }));
      return;
    }
    e.respondWith(fetch(req, { cache: "no-cache" }).then(function (r) {
      if (r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
    return;
  }
  if (KEEP.test(req.url)) {
    e.respondWith(caches.match(req.url).then(function (m) {
      return m || fetch(req).then(function (r) { if (r.ok || r.type === "opaque") { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req.url, cp); }); } return r; });
    }));
  }
});
