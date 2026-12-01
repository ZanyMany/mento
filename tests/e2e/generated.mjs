// End-to-end test of the AI-generated question path, with the AI replaced by canned output.
// Checks parsing, deterministic validation (a wrong calculation is dropped), every question
// type, hints, reporting, and that a practice test reveals nothing until the end.
// Run: node tests/e2e/generated.mjs
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import { answerCurrent } from "./answer.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); else console.log("  ok  " + msg); };

const QUIZ = {
  subject: "Math", topic: "Pythagorean theorem",
  skills: [{ id: "a", name: "Finding the hypotenuse", tip: "c² = a² + b². Square the legs, add, then take the square root." },
           { id: "b", name: "Finding a leg", tip: "a² = c² − b². Subtract before taking the root." },
           { id: "c", name: "Right-triangle facts", tip: "The hypotenuse is the longest side, opposite the right angle." }],
  questions: [
    { type: "num", skill: "a", difficulty: 1, q: "Legs 3 cm and 4 cm. Hypotenuse?", answer: "5", unit: "cm", check: "sqrt(3^2+4^2)", hint: "Square both legs first.", why: "3² + 4² = 25, √25 = 5." },
    { type: "num", skill: "a", difficulty: 2, q: "Legs 6 and 8. Hypotenuse?", answer: "11", check: "sqrt(6^2+8^2)", why: "WRONG ON PURPOSE: should be 10, so validation must drop this." },
    { type: "num", skill: "b", difficulty: 2, q: "Hypotenuse 13, one leg 5. Other leg?", answer: "12", check: "sqrt(13^2-5^2)", why: "13² − 5² = 144, √144 = 12." },
    { type: "mc", skill: "a", difficulty: 2, q: "Legs 5 and 12. Hypotenuse?", answer: "13", wrong: ["17", "7", "60"], traps: ["Added the legs.", "Subtracted the legs.", "Multiplied the legs."], check: "sqrt(5^2+12^2)", why: "25 + 144 = 169, √169 = 13." },
    { type: "tf", skill: "c", difficulty: 1, q: "The hypotenuse is always the longest side of a right triangle.", answer: "True", why: "It is opposite the largest angle." },
    { type: "tf", skill: "c", difficulty: 1, q: "The theorem works for every triangle.", answer: "false", why: "Only right triangles." },
    { type: "fill", skill: "c", difficulty: 1, q: "The side opposite the right angle is the ___.", answer: "hypotenuse", alt: ["hypoteneuse"], why: "Definition." },
    { type: "mc", skill: "b", difficulty: 3, q: "Ladder 10 m, base 6 m from wall. Height reached?", answer: "8 m", wrong: ["4 m", "16 m", "11.7 m"], traps: ["Subtracted lengths.", "Added lengths.", "Added the squares."], why: "10² − 6² = 64, √64 = 8." },
    { type: "mc", skill: "c", difficulty: 2, q: "Which set could be a right triangle's sides?", answer: "7, 24, 25", wrong: ["5, 6, 7", "2, 3, 4", "4, 5, 7"], why: "49 + 576 = 625." },
    { type: "fill", skill: "b", difficulty: 2, q: "To find a leg, you ___ the squares.", answer: "subtract", why: "a² = c² − b²." },
    { type: "num", skill: "b", difficulty: 3, q: "Hypotenuse 10, leg 7. Other leg, to one decimal?", answer: "7.1", check: "sqrt(100-49)", why: "√51 ≈ 7.1." },
    { type: "mc", skill: "a", difficulty: 1, q: "Which formula finds the hypotenuse?", answer: "c² = a² + b²", wrong: ["c = a + b", "c² = a² − b²", "c = a × b"], why: "Pythagoras." },
    { type: "match", skill: "c", difficulty: 2, q: "Match each side to its description.", pairs: [["Hypotenuse", "Opposite the right angle"], ["Leg", "Forms the right angle"], ["Right angle", "Measures 90°"]], why: "Definitions." },
    { type: "multi", skill: "a", difficulty: 3, q: "A ramp rises 3 m over a horizontal 4 m.", parts: [{ q: "a) Ramp length?", answer: "5", unit: "m", check: "sqrt(3^2+4^2)" }, { q: "b) Rise plus length?", answer: "8", unit: "m", check: "3+5" }], why: "5 m, then 3 + 5 = 8." },
    { type: "multi", skill: "a", difficulty: 3, q: "BROKEN: part b's check disagrees.", parts: [{ q: "a) ?", answer: "5", check: "sqrt(9+16)" }, { q: "b) ?", answer: "9", check: "3+5" }], why: "Should be dropped." }
  ]
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errs = [];
page.on("pageerror", e => errs.push("pageerror: " + e.message));
await page.addInitScript(() => {
  localStorage.setItem("weakspot.v1", JSON.stringify({ onboarded: true, prof: { grade: "9", region: "CA", styles: ["examples"] } }));
});
await page.goto("file://" + path.join(root, "index.html"));
await page.waitForTimeout(300);

// Install a fake AI that returns the canned quiz.
await page.evaluate(q => {
  window.__prompts = [];
  sampler = Object.assign(async () => ({ text: "" }), { json: async prompt => { window.__prompts.push(prompt);
    if (/wants help understanding/.test(prompt)) return { text: "1. Square both legs. 2. Add. 3. Take the square root." };
    const lessonIds = [...prompt.matchAll(/skill id "(L\d)": ([^\n(]+)/g)];
    if (lessonIds.length) return { subject: "Math", topic: "Unit", skills: lessonIds.map(m => ({ id: m[1], name: m[2].trim(), tip: "Tip for " + m[2].trim() })),
      questions: lessonIds.flatMap(m => [0, 1, 2, 3, 4, 5].map(i => ({ type: "mc", skill: m[1], difficulty: 1 + (i % 3), q: `${m[2].trim()} question ${i}?`, answer: "Right", wrong: ["Wrong A", "Wrong B", "Wrong C"], why: "Because." }))) };
    if (/Write review notes/.test(prompt)) { const names = [...prompt.matchAll(/^\d+\. ([^\n(]+)/gm)].map(m => m[1].trim());
      return { summary: "These lessons fit together.", remember: ["Fact one"], terms: [{ term: "Data", def: "Information" }], points: names.map(n => ({ title: n, bullets: ["Key idea of " + n] })),
        examples: [{ problem: "An example", steps: ["Step"], answer: "42" }], mistakes: ["A mistake"], memory: ["A trick"], check: names.map(n => ({ q: "About " + n + "?", a: "Yes" })) }; }
    const out = JSON.parse(JSON.stringify(q)); if (/chose their own study material/.test(prompt)) out.questions.forEach((x, i) => { x.src = i % 2 ? "course" : "notes"; }); return out; }, limits: async () => ({}) });
}, QUIZ);

// Generate a quiz for a catalogue lesson.
const ctx = { key: "Math|9|Geometry & measurement|Pythagorean theorem", sj: "Math", g: "9", u: "Pythagorean theorem", unit: "Geometry & measurement", region: "CA" };
await page.evaluate(c => writeQuiz(c, { focus: [], diff: "Balanced", len: "12", note: "" }), ctx);
await page.waitForTimeout(300);
const topic = await page.evaluate(k => S.gen[k], ctx.key);
check(topic && topic.qs.length === 13, `parsed 13 valid questions (got ${topic && topic.qs.length})`);
check(topic && topic.qs.some(q => q.ty === "match") && topic.qs.some(q => q.ty === "multi"), "AI matching and multi-step questions are accepted");
check(topic && topic.dropped === 2, "questions whose worked calculation disagrees with their answer were dropped (including a multi-step part)");
check(topic && topic.qs.filter(q => q.ty === "tf").every(q => ["True", "False"].includes(q.a)), "true/false answers normalised");
check(await page.isVisible("#quiz"), "generated quiz starts");

// Answer every question correctly, using a hint on the first one.
let usedHint = false, sawTyped = false, sawTF = false, reported = false, sawMatch = false, sawMulti = false;
await page.evaluate(() => { nextQuizLen = 13; });
for (let i = 0; i < 20 && await page.isVisible("#quiz"); i++) {
  const q = await page.evaluate(() => Q.t.qs[Q.cur]);
  if (!usedHint && await page.isVisible("#qHint")) { await page.click("#qHint"); usedHint = await page.isVisible("#qHintText"); }
  if (q.ty === "match" || q.ty === "multi") { await answerCurrent(page, true); if (q.ty === "match") sawMatch = true; else sawMulti = true; }
  else if (q.ty === "num" || q.ty === "fill") {
    sawTyped = true;
    await page.fill("#qIn", q.ty === "num" ? `${q.a} ${q.unit || ""}`.trim() : q.a.toUpperCase());
    await page.click("#qSubmit");
  } else {
    if (q.ty === "tf") sawTF = /^True or false:/.test(await page.textContent("#qText"));
    await page.click(`#qOpts .opt[data-v="${q.a}"]`);
  }
  await page.waitForTimeout(40);
  const title = await page.textContent("#fbTitle");
  if (!/Correct|Nice|got it|Exactly/.test(title)) fails.push(`marked wrong when right: ${q.q} -> ${title}`);
  if (!reported && q.ty === "mc") {
    await page.click("#fbReport"); await page.click('#fbReportBox [data-why="wrong"]'); reported = true;
  }
  await page.click("#fbNext");
  await page.waitForTimeout(40);
}
check(usedHint, "hint can be shown before answering");
check(sawTyped, "typed (numeric / fill-in) questions render and accept answers");
check(sawTF, "true/false questions render");
check(sawMatch && sawMulti, "matching and multi-step questions render and accept answers");
check(await page.isVisible("#results"), "quiz reaches the results screen");
const ev = await page.evaluate(k => S.mastery[k].ev, ctx.key);
check(ev.some(e => e.h), "hinted answer recorded as hinted");
const partial = await page.evaluate(() => { const q = { ty: "multi", parts: [{ a: "5" }, { a: "8" }] }; return MentoEngine.gradeParts(q, ["5", "7"]).w; });
check(partial === 0.5, "multi-step answers get partial credit");
check(ev.some(e => e.void), "reported question's answer no longer counts");
check(await page.evaluate(() => Object.keys(S.flagged).length) === 1, "reported question is remembered");

// A wrong multiple-choice answer shows the misconception behind it.
await page.evaluate(k => { nextQuizLen = 12; startDiag(S.gen[k].id); }, ctx.key);
for (let i = 0; i < 12 && await page.isVisible("#quiz"); i++) {
  const q = await page.evaluate(() => Q.t.qs[Q.cur]);
  if (q.ty === "mc" && q.traps && q.traps[0]) {
    await page.click(`#qOpts .opt[data-v="${q.w[0]}"]`);
    check(await page.isVisible("#fbTrap") && (await page.textContent("#fbTrap")).includes(q.traps[0]), "wrong option shows its misconception");
    check(await page.isVisible("#fbExplain"), "explanation options appear after answering when AI is on");
    await page.click('#fbExplain [data-x="steps"]');
    await page.waitForFunction(() => /AI-written explanation/.test(document.getElementById("fbMore").textContent));
    check(await page.evaluate(() => /Show the solution as short numbered steps/.test(window.__prompts[window.__prompts.length - 1])), "step-by-step asks the AI for numbered steps");
    check(/^Source: written by AI/.test(await page.textContent("#fbSrc")), "AI-written questions are labelled as such");
    break;
  }
  await answerCurrent(page, q.ty !== "num" && q.ty !== "fill");
  await page.click("#fbNext");
}
check(await page.evaluate(() => Q.used && [...Q.used].every(i => !isFlagged(Q.t.qs[i]))), "reported question is not asked again");

// Practice test: no hints, no right/wrong until the end.
await page.evaluate(k => {
  const t = Object.assign({}, S.gen[k], { id: "pTEST", practice: true, testId: "t1", subject: "Unit test", name: "Practice test" });
  S.tests = [{ id: "t1", name: "Geometry test", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: "2099-01-01", lessons: [{ key: k, u: "Pythagorean theorem", unit: "Geometry & measurement" }] }];
  S.ptests = { t1: t }; save(); runPractice(t);
}, ctx.key);
await page.waitForTimeout(100);
check(await page.isHidden("#qHintRow"), "no hints during a practice test");
await answerCurrent(page, false);
check((await page.textContent("#fbTitle")) === "Answer saved", "practice test doesn't reveal correctness");
check(await page.evaluate(() => !document.querySelector("#qOpts .right, #qOpts .wrong, #qIn.right, #qIn.wrong")), "practice test doesn't colour answers");
await page.evaluate(() => { clearInterval(timerInt); Q = null; nav("today"); });

// AI practice test written from the student's chosen notes, with source labels.
const grounded = await page.evaluate(async k => {
  const qs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ k: "a", d: 2, ty: "mc", q: `Note q ${i}?`, a: "A", w: ["B", "C"], why: "w" }));
  S.mine.push({ id: "nM", subject: "Math", name: "Ramp worksheet", skills: { a: { name: "Ramps", tip: "t" } }, qs, src: "A ramp rises 3 m over 4 m." });
  S.tests = [{ id: "t2", name: "Geometry test", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: "2099-01-01", lessons: [{ key: "Math|9|Data|Collecting & organizing data", u: "Collecting & organizing data", unit: "Data" }], materials: ["nM"] }];
  S.ptests = {}; save();
  await startPracticeTest(S.tests[0]);
  const p = window.__prompts[window.__prompts.length - 1];
  return { prompt: /Ramp worksheet|A ramp rises 3 m/.test(p) && /"src"/.test(p), labelled: Object.values(S.ptests)[0].qs.every(q => q.src === "notes" || q.src === "course") };
});
check(grounded.prompt, "AI practice tests are written from the chosen notes first");
check(grounded.labelled, "AI practice questions are labelled notes vs course knowledge");
await page.evaluate(() => { clearInterval(timerInt); Q = null; nav("today"); });

// Whole-unit study: practice covers every lesson, writing questions for lessons not opened yet.
const unitLessons = ["Collecting & organizing data", "Scatter plots & lines of best fit", "Measures of central tendency", "Misleading graphs & data literacy"];
await page.evaluate(ls => {
  S.tests = [{ id: "tu", name: "Data unit test", sj: "Math", g: "9", region: "CA", course: "Mathematics (MTH1W)", date: "2099-01-01", lessons: ls.map(u => ({ key: "Math|9|Data|" + u, u, unit: "Data" })) }];
  ls.forEach(u => { delete S.gen["Math|9|Data|" + u]; }); save(); window.__prompts = []; openTest("tu");
}, unitLessons);
check(/will be written when you start/.test(await page.textContent(".ptset")), "practice card says questions for unopened lessons will be written");
await page.click("#tdMix");
await page.waitForFunction(() => Q && Q.t && Q.t.mixed, null, { timeout: 15000 });
const cover = await page.evaluate(ls => ({ lessons: new Set(Q.t.qs.map(q => q.ln)).size, saved: ls.filter(u => S.gen["Math|9|Data|" + u]).length, calls: window.__prompts.filter(p => /skill id "L0"/.test(p)).length }), unitLessons);
check(cover.lessons === 4 && cover.saved === 3, `mixed practice covers every lesson on the test (${cover.lessons} lessons; ${cover.saved} newly written, 1 built-in)`);
check(cover.calls === 1, "missing lessons are written in batches, not one request each");
await page.evaluate(() => { Q = null; openTest("tu"); });
await page.click("#tdNotes");
await page.waitForSelector("#tnPractise");
const notesText = await page.textContent("#notes");
check(unitLessons.every(u => notesText.includes(u)) && /About Measures of central tendency\?/.test(notesText), "notes for every lesson cover each lesson with a check question");
check(await page.isVisible("#notes [data-pdf]"), "whole-test notes can be downloaded as a PDF");
await page.evaluate(() => nav("today"));

check(errs.length === 0, "no page errors" + (errs.length ? ":\n    " + errs.join("\n    ") : ""));
await browser.close();
if (fails.length) { console.log("\nFAILED:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("\nAll generated-question checks passed.");
