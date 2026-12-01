// Mento service worker: makes the installed app open and work offline.
// - index.html: network first (so updates arrive), falls back to the cached copy offline.
// - Other same-origin files, fonts and pdf.js: cache first, refreshed in the background.
// - Never caches POST requests (AI generation), so nothing a student writes is stored here.
// Bump VERSION when the list of core files changes.
const VERSION = "mento-v3";
const CORE = ["./", "./index.html", "./server-sampler.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png",
  "./fonts/archivo-400-900-latin.woff2", "./fonts/archivo-400-900-latin-ext.woff2", "./fonts/ibm-plex-mono-500-latin.woff2", "./fonts/ibm-plex-mono-500-latin-ext.woff2",
  "./fonts/ibm-plex-mono-600-latin.woff2", "./fonts/ibm-plex-mono-600-latin-ext.woff2", "./vendor/jspdf/jspdf.umd.min.js"];
const RUNTIME_HOSTS = ["cdnjs.cloudflare.com"];   // only used if vendor/pdfjs is missing

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const same = url.origin === self.location.origin;
  if (!same && !RUNTIME_HOSTS.includes(url.hostname)) return;
  const isPage = req.mode === "navigate" || (same && /\/(index\.html)?$/.test(url.pathname));
  if (isPage) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return res; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
