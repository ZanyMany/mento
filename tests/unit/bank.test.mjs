// Checks every built-in lesson across many random seeds: enough questions, every question
// well-formed, numeric answers parse, calculation checks agree, no "undefined"/"NaN" text,
// multiple-choice options distinct, and every chemical equation actually balanced.
// Run: node --test tests/unit/bank.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import { bundle, inlinePrivacy } from "../../tools/build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const block = id => new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(html)[1];
const ctx = {}; vm.createContext(ctx);
vm.runInContext(block("mento-bank"), ctx);
vm.runInContext(block("mento-engine"), ctx);
const { MentoBank: B, MentoEngine: E } = ctx;
const SEEDS = 40;

test("index.html contains the current bank sources (run `npm run build` after editing src/)", () => {
  assert.equal(block("mento-bank").trim(), bundle().trim());
});

test("covers Grade 9-10 math and science lessons", () => {
  const keys = B.keys();
  assert.ok(keys.filter(k => /^Math\|9\|/.test(k)).length >= 20, "Math 9");
  assert.ok(keys.filter(k => /^Math\|10\|/.test(k)).length >= 18, "Math 10");
  assert.ok(keys.filter(k => /^Science\|9\|/.test(k)).length >= 15, "Science 9");
  assert.ok(keys.filter(k => /^Science\|10\|/.test(k)).length >= 15, "Science 10");
});

test("every lesson key exists in the Ontario catalogue", () => {
  const src = /const CAT_CA = (\{[\s\S]*?\n\});\n/.exec(html)[1];
  const CAT = vm.runInNewContext("(" + src + ")");
  const valid = new Set();
  Object.entries(CAT).forEach(([sj, grades]) => Object.entries(grades).forEach(([g, [, ...units]]) => units.forEach(u => u.lessons.forEach(l => valid.add(`${sj}|${g}|${u.unit}|${l}`)))));
  B.keys().forEach(k => assert.ok(valid.has(k), "not in catalogue: " + k));
});

for (const key of B.keys()) {
  test(`lesson: ${key}`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const t = B.build(key, seed * 7919);
      assert.ok(t.qs.length >= 8, `only ${t.qs.length} questions (seed ${seed})`);
      const skillIds = Object.keys(t.skills);
      skillIds.forEach(id => assert.ok(t.skills[id].name && t.skills[id].tip, "skill needs name and tip"));
      for (const q of t.qs) {
        const where = `${key} seed ${seed}: ${q.q}`;
        assert.ok(skillIds.includes(q.k), where + " bad skill");
        assert.ok([1, 2, 3].includes(q.d), where + " bad difficulty");
        assert.ok(["mc", "tf", "num", "fill", "match", "multi"].includes(q.ty), where + " bad type");
        if (q.ty === "match") {
          assert.ok(q.pairs.every(p => p[0] && p[1] && !/undefined|\bNaN\b/.test(p.join(" "))), where + " bad pair");
          assert.equal(E.gradeParts(q, q.pairs.map(p => p[1])).w, 1, where + " correct matching doesn't score 1");
        }
        if (q.ty === "multi") {
          q.parts.forEach(pt => assert.ok(Number.isFinite(E.parseNumber(pt.a)), where + " part not numeric: " + pt.a));
          assert.equal(E.gradeParts(q, q.parts.map(pt => pt.a)).w, 1, where + " correct parts don't score 1");
          assert.equal(E.gradeParts(q, q.parts.map(() => "-99999")).w, 0, where + " wrong parts score above 0");
        }
        const text = [q.q, q.a, q.why, ...(q.w || []), ...(q.pairs || []).flat(), ...(q.parts || []).map(p => p.q + " " + p.a)].join(" ").replace(/slopes? (of a vertical line )?is undefined|undefined slope/g, "");
        assert.ok(!/undefined|Infinity|\[object|\bnull\b/.test(text), where + " has broken text: " + text);
        assert.ok(!/\bNaN\b/.test([q.q, q.a, q.why].join(" ")), where + " has NaN: " + text);   // (the formula NaN for sodium nitride may appear as a wrong option)
        assert.ok(q.why && q.why.length > 10, where + " needs an explanation");
        assert.ok(E.validateQuestion(q).ok, where + " fails validation: " + E.validateQuestion(q).why);
        if (q.ty === "mc") {
          assert.ok(q.w.length >= 2, where + " needs 2+ wrong options");
          const all = [q.a, ...q.w].map(E.normText);
          assert.equal(new Set(all).size, all.length, where + " duplicate options");
        }
        if (q.ty === "tf") assert.ok(["True", "False"].includes(q.a), where);
        if (q.ty === "num") {
          assert.ok(Number.isFinite(E.parseNumber(q.a)), where + " answer not numeric: " + q.a);
          assert.ok(E.numericMatch(q.a, q.a, q.tol), where + " answer doesn't match itself");
          if (q.tol != null) assert.ok(q.tol < Math.max(1.02, Math.abs(E.parseNumber(q.a)) * 0.05), where + " tolerance too loose");
        }
      }
    }
  });
}

test("same seed gives the same questions; different seeds vary", () => {
  const k = "Math|9|Algebra|Solving linear equations";
  assert.deepEqual(B.build(k, 5).qs.map(q => q.q), B.build(k, 5).qs.map(q => q.q));
  assert.notDeepEqual(B.build(k, 5).qs.map(q => q.q), B.build(k, 6).qs.map(q => q.q));
});

test("every chemical equation in the bank is balanced", () => {
  B._b.EQS.forEach(e => assert.ok(B._b.balanced(e.L, e.R), JSON.stringify(e)));
  assert.deepEqual({ ...B._b.atoms("Ca(OH)2") }, { Ca: 1, O: 2, H: 2 });
  assert.deepEqual({ ...B._b.atoms("Al2(SO4)3") }, { Al: 2, S: 3, O: 12 });
});

test("spot checks of computed answers", () => {
  const find = (key, re) => { for (let s = 1; s < 400; s++) { const q = B.build(key, s).qs.find(x => re.test(x.q)); if (q) return q; } throw new Error("not found " + re); };
  const q1 = find("Math|9|Algebra|Solving linear equations", /^Solve for x: .* = /);
  const m = /Solve for x: (.*) = (.*)$/.exec(q1.q);
  const f = s => s.replace(/−/g, "-").replace(/(\d)x/g, "$1*x").replace(/(^|[^\d])x/g, "$11*x");
  const x = Number(q1.a), lhs = vm.runInNewContext(f(m[1]), { x }), rhs = vm.runInNewContext(f(m[2]), { x });
  assert.equal(lhs, rhs, `${q1.q} with x = ${x}`);
  const q2 = find("Science|9|Chemistry|Atomic structure", /neutrons does it have\?$/);
  const [, Z, A] = /atomic number (\d+) and mass number (\d+)/.exec(q2.q);
  assert.equal(Number(q2.a), A - Z);
});

test("matching and multi-step questions appear in the bank", () => {
  const types = new Set();
  B.keys().forEach(k => { for (let seed = 1; seed <= 5; seed++) B.build(k, seed).qs.forEach(q => types.add(q.ty)); });
  assert.ok(types.has("match") && types.has("multi"), [...types].join(","));
});

test("the in-app privacy notice matches docs/PRIVACY.md (run `npm run build` after editing it)", () => {
  const md = fs.readFileSync(path.join(root, "docs/PRIVACY.md"), "utf8");
  assert.equal(inlinePrivacy(html, md), html);
});
