// Build step for the parts of index.html that come from other files, so the app stays a single
// file that works as a static site or a Claude artifact. Run: npm run build
//  1. the built-in question bank (src/bank-*.js) -> <script id="mento-bank">
//  2. the privacy notice (docs/PRIVACY.md)       -> const PRIVACY = [...];
// CI fails if index.html is out of date with these sources.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SOURCES = ["src/bank-core.js", "src/bank-math.js", "src/bank-science.js"];
export const bundle = () => SOURCES.map(f => fs.readFileSync(path.join(root, f), "utf8").trim()).join("\n\n");
const OPEN = '<script id="mento-bank">', CLOSE = "</script>";
export function inline(html, code) {
  if (code.includes("</script")) throw new Error("bank source must not contain </script");
  const block = `${OPEN}\n${code}\n${CLOSE}\n`;
  const i = html.indexOf(OPEN);
  if (i >= 0) { const j = html.indexOf(CLOSE, i) + CLOSE.length + 1; return html.slice(0, i) + block + html.slice(j); }
  const anchor = '<script id="mento-engine">';
  return html.replace(anchor, () => block + anchor);
}

// The privacy notice as [kind, text] blocks: "h" heading, "p" paragraph, "li" / "li2" list items.
// Only the student-facing part is used: the title, the italic sync note and the owner-only note
// after the final "---" are left out.
export function privacyBlocks(md) {
  const body = md.split("\n---\n")[0].split("\n").slice(1).filter(l => !/^_.*_$/.test(l.trim())).join("\n");
  const out = [];
  body.split("\n").forEach(l => {
    if (!l.trim()) return;
    if (l.startsWith("## ")) out.push(["h", l.slice(3)]);
    else if (l.startsWith("  - ")) out.push(["li2", l.slice(4)]);
    else if (l.startsWith("- ")) out.push(["li", l.slice(2)]);
    else out.push(["p", l.trim()]);
  });
  const updated = /_Last updated: ([^.]+)\./.exec(md);
  if (updated) out.push(["p", `Last updated: ${updated[1]}.`]);
  return out;
}
export function inlinePrivacy(html, md) {
  const re = /const PRIVACY = \[.*?\];\n/s;
  if (!re.test(html)) throw new Error("const PRIVACY not found in index.html");
  return html.replace(re, () => `const PRIVACY = ${JSON.stringify(privacyBlocks(md))};\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = path.join(root, "index.html");
  let html = inline(fs.readFileSync(file, "utf8"), bundle());
  html = inlinePrivacy(html, fs.readFileSync(path.join(root, "docs/PRIVACY.md"), "utf8"));
  fs.writeFileSync(file, html);
  console.log("index.html updated with", SOURCES.join(", "), "and docs/PRIVACY.md");
}
