// Shows a page of our own when there is no internet. It keeps nothing else: a tracking page
// must never be out of date, and shipments must not stay behind on somebody's phone.

// Change the number after changing offline.html, so browsers fetch it again.
const cacheName = "offline-1";
const offlinePage = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.add(new Request(offlinePage, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name !== cacheName).map((name) => caches.delete(name)));
      // Lets the page load while this script still starts.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  // Only whole pages. Everything else goes to the internet as if this script wasn't there.
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    (async () => {
      try {
        return (await event.preloadResponse) ?? (await fetch(event.request));
      } catch {
        return (await caches.match(offlinePage)) ?? Response.error();
      }
    })(),
  );
});
