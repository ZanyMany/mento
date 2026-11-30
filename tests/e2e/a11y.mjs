// Accessibility test: runs axe-core's WCAG 2.1 A and AA rules on every main screen, in light and
// dark mode, and fails on any violation (contrast, labels, roles, keyboard reachability...).
// Run: node tests/e2e/a11y.mjs   (needs the axe-core dev dependency: npm install)
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

let AXE = process.env.AXE_PATH;
if (!AXE) { try { AXE = require.resolve("axe-core/axe.min.js"); } catch (e) { console.log("axe-core isn't installed. Run `npm install` first."); process.exit(1); } }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const SCREENS = {
  today: () => nav("today"),
  lessons: () => nav("lessons"),
  scan: () => nav("scan"),
  you: () => { nav("you"); $("persAcc").open = true; },
  "test detail": () => { openTest("t1"); $("ptMore").open = true; },
  progress: () => renderProgress(),
  "lesson hub": () => showHub({ key: "Math|9|Number|Percents", sj: "Math", g: "9", unit: "Number", u: "Percents", region: "CA" }),
  quiz: () => startDiag("b:Math|9|Number|Percents"),
  onboarding: () => { startOnboard(); OBS.i = 1; renderOb(); },
  privacy: () => renderPrivacy()
};

const browser = await chromium.launch();
const problems = [];
for (const scheme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
  await page.addInitScript(() => localStorage.setItem("weakspot.v1", JSON.stringify({ onboarded: true })));
  await page.goto("file://" + path.join(root, "index.html"));
  await page.waitForTimeout(300);
  await page.addScriptTag({ path: AXE });
  await page.evaluate(() => {
    const d = new Date(); d.setDate(d.getDate() + 5); const now = Date.now();
    S.tests = [{ id: "t1", name: "Unit 1 test", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: dayKey(d), lessons: ["Rational numbers & operations", "Exponent rules", "Percents"].map(u => ({ key: "Math|9|Number|" + u, u, unit: "Number" })) }];
    S.mastery["Math|9|Number|Percents"] = { name: "Percents", ev: [0, 1, 2, 3, 4, 5].map(i => ({ at: now - i * 1000, sid: 1, s: "A", d: 2, ok: i % 2 === 0, ty: "mc", t: 10 })) };
    save();
  });
  for (const [name, go] of Object.entries(SCREENS)) {
    await page.evaluate(`(${go.toString()})()`);
    await page.waitForTimeout(100);
    const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, resultTypes: ["violations"] })).violations
      .map(x => `${x.id} (${x.impact}): ${x.help} — ${x.nodes.slice(0, 2).map(n => n.target.join(" ")).join(", ")}`));
    if (v.length) problems.push(...v.map(x => `${scheme}/${name}: ${x}`)); else console.log(`  ok  ${scheme} · ${name}`);
  }
  await page.close();
}
await browser.close();
if (problems.length) { console.log("\nFAILED:\n  " + problems.join("\n  ")); process.exit(1); }
console.log("\nAll accessibility checks passed.");
