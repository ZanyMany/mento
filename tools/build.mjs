// Copies the built-in question bank (src/bank-*.js) into index.html, so the app stays a
// single file that works as a static site or a Claude artifact. Run: npm run build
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
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = path.join(root, "index.html");
  fs.writeFileSync(file, inline(fs.readFileSync(file, "utf8"), bundle()));
  console.log("index.html updated with", SOURCES.join(", "));
}
