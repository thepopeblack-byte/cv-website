// Registered only for /games. Never store analytics, form traffic or other pages.
const cacheName = "popeblack-games-v1";
const gamePath = "/games";
const art = "/scam-inspector.svg";
const isAsset = (path) => path === art || path.startsWith("/_next/static/");

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function save() {
  const cache = await caches.open(cacheName);
  try {
    const page = await fetch(gamePath, { cache: "no-store", redirect: "error" });
    if (!page.ok || !page.headers.get("content-type")?.includes("text/html")) throw Error();
    const html = await page.clone().text();
    // Next generates new chunk names for each release. Save the HTML last so
    // an interrupted refresh never replaces a working offline copy.
    const paths = new Set([art]);
    for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
      if (/\.(js|css|woff2)(\?|$)/.test(path)) paths.add(path);
    }
    if (![...paths].some((path) => path.includes(".js"))) throw Error();
    const missing = [];
    for (const path of paths) {
      if (path === art || !(await cache.match(path))) missing.push(path);
    }
    await cache.addAll(missing);
    await cache.put(gamePath, page);
    for (const request of await cache.keys()) {
      const url = new URL(request.url);
      if (url.pathname !== gamePath && !paths.has(url.pathname + url.search)) await cache.delete(request);
    }
    return true;
  } catch {
    return Boolean(await cache.match(gamePath));
  }
}

let saving;
self.addEventListener("message", (event) => {
  if (event.data !== "save-games" || !event.ports[0]) return;
  saving ??= save().finally(() => { saving = undefined; });
  event.waitUntil(saving.then(
    (ok) => event.ports[0].postMessage(ok ? "saved" : "failed"),
    () => event.ports[0].postMessage("failed"),
  ));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && url.pathname === gamePath) {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.match(gamePath, { cacheName })) || Response.error()));
  } else if (isAsset(url.pathname)) {
    event.respondWith(caches.match(request, { cacheName }).then((hit) => hit || fetch(request)));
  }
});
