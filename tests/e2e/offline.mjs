// Offline test: serves the app over http from inside this process, lets the service worker
// install, then cuts the network and reloads. The app must still open and run a built-in quiz.
// Run: node tests/e2e/offline.mjs
import { createRequire } from "module";
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "index.html";
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const fails = [];
const check = (c, m) => { if (!c) fails.push(m); else console.log("  ok  " + m); };
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const errs = [], outside = [];
page.on("pageerror", e => errs.push(e.message));
page.on("request", r => { if (!/^http:\/\/127\.0\.0\.1/.test(r.url()) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
try {
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();   // let the worker take control and cache the page
  await page.waitForTimeout(500);
  check(await page.evaluate(() => !!navigator.serviceWorker.controller), "service worker installed and controlling the page");

  check(outside.length === 0, "loading the app makes no third-party requests" + (outside.length ? ": " + outside.slice(0, 3).join(", ") : ""));
  check(await page.evaluate(async () => (await loadPdfJs()).version) === "3.11.174" && outside.length === 0, "the PDF reader is served from the site, not a CDN");
  await context.setOffline(true);
  await page.reload();
  await page.waitForTimeout(500);
  check(await page.evaluate(() => typeof MentoEngine === "object" && typeof MentoBank === "object"), "app loads with no network");
  await page.evaluate(() => { S.onboarded = true; startDiag("b:Math|9|Number|Percents"); });
  check(await page.isVisible("#quiz"), "built-in quiz runs offline");
  check(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "Archivo"') && [...document.fonts].some(f => f.family.includes("Archivo") && f.status === "loaded"); }), "self-hosted fonts load offline");
  check(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
} finally {
  await browser.close();
  server.close();
}
if (fails.length) { console.log("\nFAILED:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("\nAll offline checks passed.");
