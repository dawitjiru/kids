/* Offline support: network first (so updates show up straight away), with a
   cached copy for when there is no connection. */
const CACHE = "brightpath-kids-v11";
const CORE = [
  "./", "index.html", "workbook.html", "manifest.webmanifest", "css/app.css",
  "assets/icon.svg", "assets/fonts/fredoka.woff2", "assets/fonts/nunito.woff2",
  "assets/vendor/supabase-2.121.0.js", "js/core/config.js", "js/core/cloud.js", "js/screens/account.js", "js/screens/admin.js",
  "js/core/util.js", "js/core/store.js", "js/core/audio.js", "js/core/ui.js", "js/core/engine.js",
  "js/data/content.js", "js/data/reading.js", "js/games/mathlab.js", "js/games/letters.js", "js/games/words.js", "js/games/phonics.js", "js/games/math.js",
  "js/games/science.js", "js/games/coding.js", "js/games/puzzles.js", "js/screens/screens.js", "js/app.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))),
  );
});
