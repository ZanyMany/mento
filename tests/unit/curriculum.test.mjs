// Every Ontario course code in the catalogue must be one verified on the Ministry's
// Curriculum and Resources site (see docs/CURRICULUM.md). Run: node --test tests/unit/curriculum.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const VERIFIED_2026_11_30 = new Set("MTH1W MPM2D MCR3U MHF4U MCV4U MDM4U SNC1W SNC2D SBI3U SBI4U SCH3U SCH4U SPH3U SPH4U ENL1W ENG2D ENG3U ENG4U CHC2D CHW3M CHY4U CGC1W CHV2O GLC2O FSF1D FSF2D FSF3U FSF4U ICS3U ICS4U".split(" "));
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const CAT = vm.runInNewContext("(" + /const CAT_CA = (\{[\s\S]*?\n\});\n/.exec(html)[1] + ")");

test("every Ontario course code is a verified Ministry code", () => {
  const seen = [];
  Object.entries(CAT).forEach(([sj, grades]) => Object.entries(grades).forEach(([g, [title]]) => {
    const codes = title.match(/\b[A-Z]{3}[0-9][A-Z]\b/g) || [];
    assert.ok(codes.length, `${sj} ${g} has no course code`);
    codes.forEach(c => { assert.ok(VERIFIED_2026_11_30.has(c), `${c} (${sj} ${g}) isn't verified`); seen.push(c); });
  }));
  assert.ok(seen.length >= 30);
});

test("verified strand names are used", () => {
  const strands = Object.values(CAT).flatMap(gs => Object.values(gs).flatMap(([, ...u]) => u.map(x => x.strand)));
  ["Strand A: STEM Skills, Careers, and Connections", "Strand B: Foundations of Language", "Strand B: Physical Geography and Physical Processes in Canada"]
    .forEach(s => assert.ok(strands.includes(s), s));
  assert.ok(!strands.includes("Interactions in the natural environment"), "old CGC1D strand still present");
});
