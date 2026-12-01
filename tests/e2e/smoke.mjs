// End-to-end smoke test: loads index.html from disk in headless Chromium and walks the
// main flows that work without AI generation (onboarding, tabs, built-in offline quiz,
// test creation and plan). Fails on any page error.
// Run: node tests/e2e/smoke.mjs [screenshotDir]
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import { answerCurrent } from "./answer.mjs";
import { makeDocx } from "./docx.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const url = "file://" + path.join(root, "index.html");
const shots = process.argv[2] || "";
const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); else console.log("  ok  " + msg); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errs = [];
page.on("pageerror", e => errs.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error" && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errs.push("console: " + m.text()); });
const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + ".png"), fullPage: true }); };

await page.goto(url);
await page.waitForTimeout(500);
await shot("01-first-open");

// ---- onboarding: pick the first option of every step ----
check(await page.isVisible("#onboard"), "onboarding shows on first open");
await page.click("#obStart");
for (let i = 0; i < 15; i++) {
  if (!(await page.isVisible("#obBody"))) break;
  const opt = await page.$("#obOpts button");
  if (opt) await opt.click();
  await page.waitForTimeout(80);
  if (await page.isVisible("#obNext")) await page.click("#obNext");
  await page.waitForTimeout(80);
}
await shot("02-onboard-done");
const doneBtn = await page.$("#obGo");
if (doneBtn) await doneBtn.click();
await page.waitForTimeout(200);
check(await page.isVisible("#tabs"), "app opens after onboarding");
await shot("03-today");

// ---- onboarding can be cut short after the required steps ----
const skipOk = await page.evaluate(() => { startOnboard(); OBS.i = 3; renderOb(); const vis = !$("obRest").hidden; $("obRest").click(); return vis && !$("obDone").hidden; });
check(skipOk, "optional onboarding questions can be skipped");
await page.evaluate(() => nav("today"));

// ---- every tab renders ----
for (const tab of ["lessons", "scan", "you", "today"]) {
  await page.click(`.tabs button[data-tab=${tab}]`);
  await page.waitForTimeout(150);
  check(await page.isVisible("#v-" + tab), `tab ${tab} renders`);
  await shot("tab-" + tab);
}

// ---- built-in quiz (no AI): Math 9 > Linear relations > Equation of a line ----
const offline = await page.evaluate(() => {
  const t = topicById("math"); if (!t) return false;
  startDiag("math"); return true;
});
check(offline, "built-in Math topic exists");
for (let i = 0; i < 20; i++) {
  if (!(await page.isVisible("#quiz"))) break;
  const choice = await page.$("#qOpts .opt:not([disabled]), #qOpts input, #qOpts textarea");
  if (!choice) break;
  const tag = await choice.evaluate(e => e.tagName);
  if (tag === "BUTTON") await choice.click();
  else { await choice.fill("4"); const sub = await page.$("#qSubmit"); if (sub) await sub.click(); }
  await page.waitForTimeout(60);
  if (await page.isVisible("#fbNext")) await page.click("#fbNext");
  await page.waitForTimeout(60);
}
check(await page.isVisible("#results"), "quiz finishes and shows results");
await shot("05-results");
const mastery = await page.evaluate(() => typeof MentoEngine === "undefined" ? "skip" : Object.keys(S.mastery || {}).length);
check(mastery === "skip" || mastery > 0, "answers recorded in the understanding model");

// ---- built-in (no-AI) lesson: hub, key ideas, quiz with typed answers, fresh questions ----
const bk = "Math|10|Trigonometry|Sine law";
await page.evaluate(k => { const [sj, g, unit, u] = k.split("|"); showHub({ key: k, sj, g, unit, u, region: "CA" }); }, bk);
check(!(await page.isDisabled("#hubQuiz")) && !(await page.isDisabled("#hubNotes")), "built-in lesson offers a quiz and notes without AI");
await page.click("#hubNotes");
check(await page.isVisible("#notes") && /Finding a side/.test(await page.textContent("#notes")), "built-in key-ideas notes render");
await page.evaluate(k => { const [sj, g, unit, u] = k.split("|"); showHub({ key: k, sj, g, unit, u, region: "CA" }); }, bk);
await page.click("#hubQuiz");
const firstSet = await page.evaluate(() => Q.t.qs.map(q => q.q).join("|"));
for (let i = 0; i < 20 && await page.isVisible("#quiz"); i++) {
  const q = await answerCurrent(page, true);
  if (!/Correct|Nice|got it|Exactly/.test(await page.textContent("#fbTitle"))) fails.push("built-in answer marked wrong: " + q.q);
  await page.click("#fbNext");
}
check(await page.isVisible("#results"), "built-in quiz completes");
await page.evaluate(k => startDiag("b:" + k), bk);
check(await page.evaluate(() => Q.t.qs.map(q => q.q).join("|")) !== firstSet, "retaking a built-in lesson gives fresh questions");
await page.evaluate(() => { Q = null; nav("today"); });

// ---- revised-course notice ----
const note = await page.evaluate(() => { S.prof.grade = "10"; S.ui.s = "History"; S.ui.g = "10"; S.ui.subs = []; nav("lessons"); return !$("courseNote").hidden && $("courseNote").textContent; });
check(/revised this course for the 2026–27/.test(note || ""), "revised CHC2D shows a notice in Lessons");
const noNote = await page.evaluate(() => { S.ui.s = "Math"; S.ui.g = "9"; nav("lessons"); const h = $("courseNote").hidden; S.prof.grade = "9"; save(); return h; });
check(noNote, "other courses show no notice");

// ---- study a whole unit from the Lessons tab; notes for every lesson without AI ----
await page.evaluate(() => { S.ui.s = "Math"; S.ui.g = "9"; S.ui.open = { Math9: 0 }; nav("lessons"); });
await page.click('[data-unit-study="0"]');
const unitSel = await page.evaluate(() => ({ n: TS.sel.size, name: TS.name, visible: !$("tplan").hidden }));
check(unitSel.visible && unitSel.n === 5 && unitSel.name === "Number test", "'Study this whole unit' starts a test with every lesson in the unit selected");
await page.evaluate(() => nav("today"));
const builtinNotes = await page.evaluate(() => {
  const tst = { id: "tn", name: "Number test", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: "2099-01-01", lessons: ["Rational numbers & operations", "Percents"].map(u => ({ key: "Math|9|Number|" + u, u, unit: "Number" })) };
  openTestNotes(tst); return $("notes").textContent; });
check(/Notes for every lesson/.test(builtinNotes) && /Rational numbers & operations/.test(builtinNotes) && /built-in key ideas/.test(builtinNotes), "without AI, notes for every lesson combine the built-in key ideas");
await page.evaluate(() => nav("today"));

// ---- progress page ----
await page.evaluate(() => nav("today"));
await page.click("#toProgress");
check(await page.isVisible("#progress") && /This week/.test(await page.textContent("#progress")) && /By subject/.test(await page.textContent("#progress")), "progress page shows this week and subjects");
check(/not your school marks/.test(await page.textContent("#progress")), "progress page says it isn't school marks");
await shot("04b-progress");
await page.evaluate(() => nav("today"));

// ---- add a test through the UI ----
await page.evaluate(() => nav("today"));
await page.click("#addTest");
await page.waitForTimeout(150);
const d = new Date(); d.setDate(d.getDate() + 6);
const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
await page.fill("#tsDate", iso);
await page.dispatchEvent("#tsDate", "change");
await page.fill("#tsName", "Linear relations test");
await page.waitForTimeout(100);
const unitBox = await page.$("#tsLessons .ck");
if (unitBox) await unitBox.click();
await page.waitForTimeout(100);
await shot("06-test-setup");
await page.click("#tsGo");
await page.waitForTimeout(150);
await shot("07-test-step2");
await page.click("#tsGo");
await page.waitForTimeout(200);
check(await page.evaluate(() => (S.tests || []).length) === 1, "test saved");
await page.evaluate(() => nav("today"));
await page.waitForTimeout(150);
check(await page.isVisible("#tpCard"), "today's plan card shows");
await shot("08-today-with-test");

// ---- test detail: preparation estimate with reasons ----
await page.click("#testList .trow");
await page.waitForTimeout(150);
check(await page.isVisible("#tdetail"), "test detail opens from the Today list");
check(/Needs preparation|Developing understanding|Approaching readiness|Strong preparation/.test(await page.textContent("#tdetail")), "test shows a preparation band");
check(/not a prediction of your mark/.test(await page.textContent("#tdetail")), "readiness carries its disclaimer");
await shot("08b-test-detail");
const [ics] = await Promise.all([page.waitForEvent("download"), page.click("#tdCal")]);
const icsText = (await import("fs")).readFileSync(await ics.path(), "utf8");
check(/^BEGIN:VCALENDAR\r\n/.test(icsText) && /END:VCALENDAR\r\n$/.test(icsText) && icsText.includes("DTSTART;VALUE=DATE:" + iso.replace(/-/g, "")), "calendar file has the test date");
check((icsText.match(/BEGIN:VEVENT/g) || []).length >= 2 && icsText.includes("TRIGGER:PT16H"), "calendar file has study days with reminders");
check(icsText.split("\r\n").every(l => l.length <= 75), "calendar lines are folded");

// ---- practice test settings, timed practice test, mixed practice with confidence ----
check(!(await page.isDisabled("#tdPT")) && !(await page.isDisabled("#tdMix")), "test offers a practice test and mixed practice from built-in questions");
await page.click("#ptMore summary");
await page.click('#ptN button[data-v="10"]');
await page.click('#ptMins button[data-v="0"]');
check(/10 questions · no time limit/.test(await page.textContent("#tdPT")), "practice test settings apply");
await page.click("#tdPT");
await page.waitForTimeout(100);
check(await page.evaluate(() => Q && Q.t.mixed && Q.t.practice && Q.total === Q.t.qs.length && !Q.timer), "practice test assembled with the chosen length and no timer");
const answerAll = async () => { for (let i = 0; i < 30 && await page.isVisible("#quiz"); i++) {
  await answerCurrent(page, true);
  await page.click("#fbNext"); } };
await answerAll();
check(await page.isVisible("#results") && /By lesson/.test(await page.textContent("#results")), "practice test results break down by lesson");
check(await page.evaluate(() => (S.practiceRuns[S.tests[0].id] || []).length) === 1, "practice test result is recorded for readiness");
await page.click("#mixBack");
await page.click("#tdMix");
await page.waitForTimeout(100);
await answerCurrent(page, true);
check(await page.isVisible("#fbConf") && /Correct|Nice|got it|Exactly/.test(await page.textContent("#fbTitle")), "mixed practice shows feedback and asks how sure you were");
await page.click('#fbConf [data-c="2"]');
const lastEv = await page.evaluate(() => Q.lastEv);
check(lastEv && lastEv.c === 2 && Number.isFinite(lastEv.t) && lastEv.src === "mixed", "confidence and answer time are recorded");
await page.evaluate(() => { Q = null; openTest(S.tests[0].id); });

// ---- notes download as a PDF ----
const symbols = await page.evaluate(() => [pdfText("x² + 2x³"), pdfText("H₂O → 2H₂ + O₂"), pdfText("10⁻³ m, −5 ≈ √25 Ω, café, 3 × 4 = 12°")]);
check(symbols[0] === "x^2 + 2x^3" && symbols[1] === "H2O -> 2H2 + O2" && symbols[2] === "10^(-3) m, -5 ~ sqrt25 ohm, café, 3 × 4 = 12°", "maths and science symbols are written in plain form for the PDF: " + JSON.stringify(symbols));
await page.evaluate(k => { const [sj, g, unit, u] = k.split("|"); showHub({ key: k, sj, g, unit, u, region: "CA" }); }, "Science|10|Chemistry|Balancing chemical equations");
await page.click("#hubNotes");
check(await page.isVisible("#notes [data-pdf]"), "notes have a Download as PDF button");
const [pdfDl] = await Promise.all([page.waitForEvent("download"), page.click("#notes [data-pdf]")]);
const pdfBytes = (await import("fs")).readFileSync(await pdfDl.path());
check(/\.pdf$/.test(pdfDl.suggestedFilename()) && pdfBytes.slice(0, 5).toString() === "%PDF-" && pdfBytes.length > 2000, `notes download as a real PDF (${pdfDl.suggestedFilename()}, ${pdfBytes.length} bytes)`);
await page.evaluate(() => nav("today"));

// ---- Word documents are read in the browser ----
const docxB64 = makeDocx(["Photosynthesis makes glucose.", "Chlorophyll & light: <key> ideas"]).toString("base64");
const docxOut = await page.evaluate(async b64 => {
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return docxText(new File([bytes], "notes.docx"));
}, docxB64);
check(docxOut === "Photosynthesis makes glucose.\nChlorophyll & light: <key> ideas", "Word (.docx) text is extracted: " + JSON.stringify(docxOut));
const badDocx = await page.evaluate(async () => { try { await docxText(new File(["not a zip"], "x.docx")); return "no error"; } catch (e) { return "error"; } });
check(badDocx === "error", "a broken .docx is rejected instead of crashing");

// ---- study materials chosen for a test feed mixed practice, with source labels ----
const matOk = await page.evaluate(() => {
  const qs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ k: "a", d: 2, ty: "mc", q: `From my notes question ${i}?`, a: "Right", w: ["Wrong A", "Wrong B"], why: "Because the notes say so." }));
  S.mine.push({ id: "nMAT", subject: "Science", name: "My chemistry notes", skills: { a: { name: "Notes skill", tip: "Tip." } }, qs });
  S.tests[0].materials = ["nMAT"]; save(); openTest(S.tests[0].id);
  return !!document.querySelector('#tdMat .cb.on[data-id="nMAT"]');
});
check(matOk, "study materials can be chosen for a test");
await page.click("#tdMix");
await page.waitForTimeout(100);
check(await page.evaluate(() => Q.t.qs.some(q => q.lk === "nMAT")), "mixed practice includes questions from the chosen notes");
await answerCurrent(page, true);
check(/^Source: /.test(await page.textContent("#fbSrc")), "each answered question says where it came from");
await page.evaluate(() => { Q = null; S.tests[0].materials = []; save(); openTest(S.tests[0].id); });

// ---- built-in lesson evidence counts toward a test containing that lesson ----
const linked = await page.evaluate(() => {
  const k = "Math|9|Linear relations|Equation of a line (y = mx + b)";
  S.tests.push({ id: "t2", name: "Lines quiz", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: S.tests[0].date, lessons: [{ key: k, u: "Equation of a line (y = mx + b)", unit: "Linear relations" }] });
  save(); return testReadiness(S.tests[1]).answers;
});
check(linked > 0, "built-in quiz answers count toward the matching test lesson");
await page.evaluate(() => nav("today"));
check(await page.isVisible("#nextCard"), "What to study next card shows");
await page.click("#nextList .go");
await page.waitForTimeout(150);
check(await page.isVisible("#quiz"), "a recommendation starts practice");
await page.evaluate(() => nav("today"));

// ---- state survives reload ----
await page.reload();
await page.waitForTimeout(400);
check(await page.evaluate(() => (S.tests || []).length) === 2, "data persists across reload");

// ---- rewards: optional, and shown on results ----
await page.evaluate(() => nav("you"));
check(await page.isVisible("#rwCard") && /Level \d+/.test(await page.textContent("#rwLevel")), "rewards card shows a level");
await page.evaluate(() => { $("persAcc").open = true; });
await page.click("#gamify");
check(await page.isHidden("#rwCard"), "XP and achievements can be turned off");
await page.click("#gamify");

// ---- privacy notice ----
await page.evaluate(() => nav("you"));
await page.click("#privBtn");
const priv = await page.textContent("#privacy");
check(/stored only in this browser|saved in this browser only/i.test(priv) && /No ads, no tracking/.test(priv) && /Reset/.test(priv), "privacy notice opens and covers storage, tracking and deletion");
check(!/site owner|update both together/i.test(priv), "owner-only notes stay out of the in-app notice");
await page.click("#pvBack");

// ---- feedback ----
await page.evaluate(() => nav("you"));
check(await page.isVisible("#fbCopy") && await page.isHidden("#fbSend"), "feedback offers copy when no email is configured");
const fbText = await page.evaluate(() => { $("fbText").value = "Loved the test plan"; window.MENTO_FEEDBACK_EMAIL = "team@example.com"; renderFeedback(); return feedbackText(); });
check(await page.isVisible("#fbSend"), "feedback offers email once an address is configured");
check(/Loved the test plan/.test(fbText) && /App info: Grade/.test(fbText) && !/Linear relations test/.test(fbText), "feedback includes the message and counts, not test names");
await page.evaluate(() => { window.MENTO_FEEDBACK_EMAIL = ""; $("fbText").value = ""; });

// ---- backup round trip ----
await page.evaluate(() => nav("you"));
const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#exportBtn")]);
const backupPath = await dl.path();
const before = await page.evaluate(() => JSON.stringify(S.tests));
await page.evaluate(() => { S.tests = []; save(); });
await page.setInputFiles("#importIn", backupPath);
await page.waitForTimeout(200);
await page.click("#importBtn");
await page.waitForTimeout(200);
check(await page.evaluate(() => JSON.stringify(S.tests)) === before, "backup downloads and restores");

// ---- an old (v1) save upgrades without losing progress ----
const migrated = await page.evaluate(() => {
  const old = { onboarded: true, streak: 3, plans: { math: { scores: { slope: 0.5, eq: 1, int: 0 }, days: [], created: "2026-11-20T10:00:00Z" } }, prof: { grade: "9" } };
  const o = migrateState(JSON.parse(JSON.stringify(old)));
  const k = OFFLINE_KEY.math;
  return o.v === SCHEMA && o.streak === 3 && Array.isArray(o.tests) && o.reviews && o.mastery[k] && o.mastery[k].ev.length === 9;
});
check(migrated, "v1 saves migrate and keep a starting estimate");

// ---- desktop width ----
await page.setViewportSize({ width: 1280, height: 900 });
await page.evaluate(() => nav("today"));
await shot("09-desktop");

check(errs.length === 0, "no page errors" + (errs.length ? ":\n    " + errs.join("\n    ") : ""));
await browser.close();
if (fails.length) { console.log("\nFAILED:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("\nAll smoke checks passed.");
