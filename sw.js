const VERSIE = "mptapp-v4";
const BESTANDEN = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./instructeur/", "./instructeur/index.html", "./instructeur/manifest.webmanifest", "./dashboard/", "./dashboard/index.html", "./dashboard/manifest.webmanifest",
  "./oefeningen/backsquat-1.jpg", "./oefeningen/backsquat-2.jpg", "./oefeningen/frontsquat-1.jpg", "./oefeningen/frontsquat-2.jpg", "./oefeningen/deadlift-1.jpg", "./oefeningen/deadlift-2.jpg", "./oefeningen/rdl-1.jpg", "./oefeningen/rdl-2.jpg", "./oefeningen/bench-1.jpg", "./oefeningen/bench-2.jpg", "./oefeningen/incline-1.jpg", "./oefeningen/incline-2.jpg", "./oefeningen/ohp-1.jpg", "./oefeningen/ohp-2.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("mptapp-") && k !== VERSIE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const MAP = new URL("./", self.location).href;
const EIGEN = new Set(BESTANDEN.map(u => new URL(u, self.location).href));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || !url.href.startsWith(MAP)) return;
  const adres = url.origin + url.pathname;
  if (req.mode === "navigate" && EIGEN.has(adres + "/")) return e.respondWith(Response.redirect(adres + "/" + url.search, 302));
  e.respondWith(caches.open(VERSIE).then(async cache => {
    const hit = await cache.match(adres) || (req.mode === "navigate" ? await cache.match(MAP + "index.html") : null);
    const net = fetch(req, { cache: "no-cache" }).then(res => { if (EIGEN.has(adres) && res && res.ok && !res.redirected) cache.put(adres, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || new Response("Offline", { status: 503 });
  }));
});

self.addEventListener("message", e => {
  if (e.data === "recache") e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN.map(u => new Request(u, { cache: "no-cache" })))).catch(() => {}));
});
