// Unit tests for MentoEngine. The engine lives inside index.html (so the app stays one file);
// this test pulls the <script id="mento-engine"> block out and runs it in a Node VM.
// Run: node --test tests/unit
import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const src = /<script id="mento-engine">([\s\S]*?)<\/script>/.exec(html)[1];
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);
const E = ctx.MentoEngine;

const DAY = 864e5;
const NOW = new Date(2026, 10, 30, 18, 0).getTime();
let sidN = 0;
// Build a session of answers: pattern like "1101" (1 = right), all on day `daysAgo`.
function session(daysAgo, pattern, opts = {}) {
  const sid = ++sidN, at = NOW - daysAgo * DAY;
  return [...pattern].map((c, i) => ({ at: at + i * 1000, sid, s: opts.skills ? opts.skills[i % opts.skills.length] : "Skill A", d: opts.d || 2, ok: c === "1", ty: opts.ty || "mc", h: !!opts.h }));
}
const rec = (...sessions) => ({ ev: sessions.flat() });

test("no evidence means not started, never a score", () => {
  const st = E.topicState(undefined, NOW);
  assert.equal(st.status, "new");
  assert.equal(st.current, null);
});

test("one correct answer is not proof of understanding", () => {
  const st = E.topicState(rec(session(0, "1")), NOW);
  assert.equal(st.status, "early");
  assert.ok(st.mastery < 0.65, `mastery ${st.mastery}`);
});

test("one perfect session on a single day stays 'developing' until confirmed on another day", () => {
  const st = E.topicState(rec(session(0, "11111111")), NOW);
  assert.equal(st.status, "developing");
  assert.match(E.explainTopic("Slope", st), /another day/);
});

test("strong spaced practice becomes solid", () => {
  const st = E.topicState(rec(session(6, "11111"), session(3, "11110"), session(0, "11111")), NOW);
  assert.equal(st.status, "solid");
  assert.equal(st.confidence, "high");
});

test("poor accuracy is 'needs work'", () => {
  const st = E.topicState(rec(session(2, "01000"), session(0, "00100")), NOW);
  assert.equal(st.status, "weak");
  assert.ok(st.current < 0.4);
});

test("true/false guesses count for less than typed numeric answers", () => {
  const tf = E.topicState(rec(session(0, "111111", { ty: "tf" })), NOW);
  const num = E.topicState(rec(session(0, "111111", { ty: "num" })), NOW);
  assert.ok(num.mastery > tf.mastery);
});

test("hard questions answered correctly count for more than easy ones", () => {
  const easy = E.topicState(rec(session(0, "111111", { d: 1 })), NOW);
  const hard = E.topicState(rec(session(0, "111111", { d: 3 })), NOW);
  assert.ok(hard.mastery > easy.mastery);
});

test("answers that needed a hint count as half credit", () => {
  const plain = E.topicState(rec(session(0, "111111")), NOW);
  const hinted = E.topicState(rec(session(0, "111111", { h: true })), NOW);
  assert.ok(hinted.mastery < plain.mastery);
});

test("a solid topic not practised for weeks is flagged for review", () => {
  const st = E.topicState(rec(session(40, "11111"), session(36, "11111")), NOW);
  assert.equal(st.status, "fading");
  assert.ok(st.current < st.mastery);
});

test("recurring mistakes on the same skill are detected", () => {
  const ev = [...session(2, "10", { skills: ["Coefficients", "Formulas"] }), ...session(1, "10", { skills: ["Formulas", "Coefficients"] }), ...session(0, "10", { skills: ["Formulas", "Coefficients"] })];
  const st = E.topicState({ ev }, NOW);
  assert.equal(st.recurring.length, 1);
  assert.equal(st.recurring[0].skill, "Coefficients");
  assert.match(E.explainTopic("Balancing equations", st), /Coefficients in [23] of your last 3 tries/);
});

test("trend reports improvement across sessions", () => {
  const st = E.topicState(rec(session(6, "01010"), session(4, "01100"), session(2, "11110"), session(0, "11111")), NOW);
  assert.equal(st.trend.dir, "up");
  assert.match(E.explainTopic("Chemical reactions", st), /went up from \d+% to \d+% over your last 4 sessions/);
});

test("voided (reported) answers are ignored", () => {
  const ev = session(0, "000000").map(e => Object.assign(e, { void: true }));
  assert.equal(E.topicState({ ev }, NOW).status, "new");
});

test("readiness: finishing everything with poor accuracy is not 'strong'", () => {
  const lessons = ["A", "B", "C"].map(n => ({ key: n, name: n, rec: rec(session(3, "01001"), session(1, "00101"), session(0, "10010")) }));
  const r = E.readiness(lessons, {}, NOW);
  assert.ok(r.step <= 2, r.band);
  assert.ok(r.reasons.some(x => /weakest/.test(x.text)));
});

test("readiness: untouched lessons are named and keep the band low", () => {
  const lessons = [
    { key: "a", name: "Slope", rec: rec(session(5, "11111"), session(2, "11111"), session(0, "11111")) },
    { key: "b", name: "Graphing lines", rec: null },
    { key: "c", name: "Direct variation", rec: null }
  ];
  const r = E.readiness(lessons, {}, NOW);
  assert.ok(r.step <= 2, r.band);
  assert.match(r.reasons[0].text, /2 of 3 lessons not practised yet: Graphing lines, Direct variation/);
  const none = E.readiness(lessons.map(l => Object.assign({}, l, { rec: null })), {}, NOW);
  assert.equal(none.band, "needs");
  assert.match(none.reasons[0].text, /No practice yet on any of this test's 3 lessons/);
});

test("readiness: broad, strong, recent practice is 'strong'", () => {
  const good = () => rec(session(5, "11111"), session(2, "11111"), session(0, "11111"));
  const lessons = ["A", "B", "C", "D"].map(n => ({ key: n, name: n, rec: good() }));
  const r = E.readiness(lessons, { practice: [{ n: 15, got: 13 }] }, NOW);
  assert.equal(r.band, "strong");
});

test("readiness: a poor practice test blocks 'strong'", () => {
  const good = () => rec(session(5, "11111"), session(2, "11111"), session(0, "11111"));
  const lessons = ["A", "B"].map(n => ({ key: n, name: n, rec: good() }));
  const r = E.readiness(lessons, { practice: [{ n: 15, got: 6 }] }, NOW);
  assert.notEqual(r.band, "strong");
});

test("recommendations prioritise untouched lessons on a close test and explain why", () => {
  const items = [
    { key: "a", name: "Slope", rec: rec(session(3, "11111"), session(0, "11111")), testName: "Unit 2 test", daysLeft: 2 },
    { key: "b", name: "Graphing lines", rec: null, testName: "Unit 2 test", daysLeft: 2 },
    { key: "c", name: "Cells", rec: rec(session(1, "00100")), daysLeft: null }
  ];
  const out = E.recommend(items, NOW);
  assert.equal(out[0].key, "b");
  assert.equal(out[0].action, "diagnose");
  assert.match(out[0].reason, /on your Unit 2 test \(in 2 days\)/);
  assert.equal(new Set(out.map(o => o.key)).size, out.length);
});

test("recommendations: no duplicates and nothing for a topic with no test and no evidence", () => {
  const out = E.recommend([{ key: "x", name: "X", rec: null, daysLeft: null }], NOW);
  assert.equal(out.length, 0);
});

test("evalExpr handles arithmetic, powers, functions in degrees", () => {
  assert.equal(E.evalExpr("2+3*4"), 14);
  assert.equal(E.evalExpr("(2+3)*4"), 20);
  assert.equal(E.evalExpr("2^3^2"), 512);
  assert.equal(E.evalExpr("-3^2"), -9);
  assert.ok(Math.abs(E.evalExpr("sin(30)") - 0.5) < 1e-9);
  assert.ok(Math.abs(E.evalExpr("sqrt(3^2+4^2)") - 5) < 1e-9);
  assert.ok(Math.abs(E.evalExpr("log(1000)") - 3) < 1e-9);
  assert.throws(() => E.evalExpr("alert(1)"));
  assert.throws(() => E.evalExpr("2+"));
  assert.throws(() => E.evalExpr("constructor"));
});

test("numeric answers accept units, commas, fractions and rounding", () => {
  assert.ok(E.numericMatch("12.5 cm", "12.5"));
  assert.ok(E.numericMatch("x = 4", "4"));
  assert.ok(E.numericMatch("1,200", "1200"));
  assert.ok(E.numericMatch("3/4", "0.75"));
  assert.ok(E.numericMatch("7.07", "7.1"));
  assert.ok(!E.numericMatch("7.3", "7.1"));
  assert.ok(!E.numericMatch("abc", "7"));
  assert.ok(E.numericMatch("-2", "-2"));
});

test("text answers ignore case, articles, accents and plurals", () => {
  assert.ok(E.textMatch("The Mitochondria", "mitochondria"));
  assert.ok(E.textMatch("prophase", "Prophase"));
  assert.ok(E.textMatch("électron", "electron"));
  assert.ok(E.textMatch("neutron", "neutrons"));
  assert.ok(E.textMatch("Na+", "x", ["Na+"]));
  assert.ok(!E.textMatch("proton", "neutron"));
  assert.ok(!E.textMatch("", "neutron"));
});

test("generated questions whose worked check disagrees with the answer are rejected", () => {
  assert.ok(E.validateQuestion({ ty: "num", q: "?", a: "8", check: "14-6" }).ok);
  assert.ok(!E.validateQuestion({ ty: "num", q: "?", a: "9", check: "14-6" }).ok);
  assert.ok(E.validateQuestion({ ty: "mc", q: "?", a: "5 cm", w: ["6 cm", "7 cm"], check: "sqrt(3^2+4^2)" }).ok);
  assert.ok(!E.validateQuestion({ ty: "mc", q: "?", a: "Yes", w: ["yes", "No"] }).ok);
});

test("events are capped so storage can't grow forever", () => {
  const store = {};
  for (let i = 0; i < 30; i++) E.addEvents(store, "k", { name: "K" }, session(0, "11111"));
  assert.equal(store.k.ev.length, 120);
  assert.equal(store.k.name, "K");
});

test("progress: weekly counts, subjects and improving topics", () => {
  const store = {
    "Science|9|Chemistry|Atomic structure": { name: "Atomic structure", ev: [...session(20, "01010"), ...session(12, "01100"), ...session(4, "11110"), ...session(1, "11111")] },
    "Math|9|Number|Percents": { name: "Percents", ev: [...session(2, "00100"), ...session(0, "01000")] },
    "test:t1": { ev: session(0, "11111") }
  };
  const p = E.progress(store, NOW);
  assert.equal(p.week.answers, 20);
  assert.equal(p.prevWeek.answers, 5);
  assert.deepEqual([...p.subjects.map(s => s.name)].sort(), ["Math", "Science"]);
  assert.equal(p.improving[0].name, "Atomic structure");
  assert.equal(p.attention[0].name, "Percents");
  assert.equal(p.topics.length, 2, "practice-test records are not topics");
});

test("dueForReview: fading or neglected weak topics, not fresh ones", () => {
  const store = {
    old: { name: "Old", ev: [...session(40, "11111"), ...session(36, "11111")] },
    weak: { name: "Weak", ev: session(3, "00100") },
    fresh: { name: "Fresh", ev: [...session(5, "11111"), ...session(2, "11111"), ...session(0, "11111")] }
  };
  assert.deepEqual([...E.dueForReview(store, NOW).map(t => t.name)].sort(), ["Old", "Weak"]);
});

test("a correct answer the student calls a guess counts half; sure-but-wrong answers are flagged", () => {
  const plain = E.topicState(rec(session(0, "111111")), NOW);
  const guessed = E.topicState({ ev: session(0, "111111").map(e => Object.assign(e, { c: 0 })) }, NOW);
  assert.ok(guessed.mastery < plain.mastery);
  const sure = E.topicState({ ev: [...session(1, "11111"), ...session(0, "00111").map((e, i) => Object.assign(e, { c: 2 }))] }, NOW);
  assert.equal(sure.confidentWrong, 2);
  assert.match(E.explainTopic("Slope", sure), /sure about 2 answers on Slope that turned out wrong/);
  const out = E.recommend([{ key: "s", name: "Slope", rec: { ev: sure.answers ? [...session(1, "11111"), ...session(0, "00111").map(e => Object.assign(e, { c: 2 }))] : [] } }], NOW);
  assert.ok(out.some(r => /misconception/.test(r.reason)));
});

test("partial credit for matching and multi-step answers", () => {
  const ev = [0.5, 0.5, 0.5, 0.5, 0.5].map((w, i) => ({ at: NOW - i, sid: 1, s: "A", d: 2, ok: false, w, ty: "multi" }));
  const st = E.topicState({ ev }, NOW);
  assert.ok(st.mastery > 0.3 && st.mastery < 0.6, String(st.mastery));
});

test("study time adds up from answer times", () => {
  const ev = session(0, "11111").map(e => Object.assign(e, { t: 60 }));
  assert.equal(E.progress({ k: { name: "K", ev } }, NOW).week.mins, 5);
});

test("rewards: only real learning earns XP", () => {
  const good = { a: { ev: session(0, "11111").map(e => Object.assign(e, { t: 20 })) } };
  const hinted = { a: { ev: session(0, "11111").map(e => Object.assign(e, { t: 20, h: true })) } };
  const guessed = { a: { ev: session(0, "11111").map(e => Object.assign(e, { t: 20, c: 0 })) } };
  const rushed = { a: { ev: session(0, "11111").map(e => Object.assign(e, { t: 1 })) } };
  const wrong = { a: { ev: session(0, "00000").map(e => Object.assign(e, { t: 20 })) } };
  assert.equal(E.rewards(good, {}, NOW).xp, 50);
  [hinted, guessed, rushed, wrong].forEach(st => assert.equal(E.rewards(st, {}, NOW).xp, 0));
});

test("rewards: at most 20 answers per lesson per day count", () => {
  const ev = []; for (let i = 0; i < 10; i++) ev.push(...session(0, "11111").map(e => Object.assign(e, { t: 20 })));
  assert.equal(E.rewards({ a: { ev } }, {}, NOW).xp, 200 + 50);   // 20 counted answers x 10 XP, plus the bonus for reaching Solid
});

test("rewards: levels and achievements", () => {
  const solid = rec(session(6, "11111"), session(3, "11111"), session(0, "11111"));
  const r = E.rewards({ a: solid }, { practiceRuns: 1, bestBandStep: 3, bestStreak: 2 }, NOW);
  const got = new Set([...r.achievements].filter(a => a.got).map(a => a.id));
  ["first10", "solid1", "spaced", "ptest", "approach"].forEach(id => assert.ok(got.has(id), id));
  ["solid5", "strong", "streak7"].forEach(id => assert.ok(!got.has(id), id));
  assert.ok(r.level >= 2 && r.xp >= r.from && r.xp < r.to);
});
