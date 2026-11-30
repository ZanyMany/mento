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

// Strand titles fetched from the Ministry (tests/fixtures/ministry-strands.json). Every unit's
// strand label must name a real strand of its course: it must share at least two significant
// words with one official strand title (or all of a one-word title such as "Writing").
const MIN = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/ministry-strands.json"), "utf8")).courses;
const words = s => new Set(s.toLowerCase().normalize("NFKD").replace(/[’']/g, "").replace(/^[a-f]\. /, "").split(/[^a-z0-9]+/).filter(w => w.length > 3 && !["strand", "strands", "within"].includes(w)));

test("every course in the catalogue has Ministry strands on file", () => {
  Object.values(CAT).forEach(grades => Object.values(grades).forEach(([title]) =>
    (title.match(/\b[A-Z]{3}[0-9][A-Z]\b/g) || []).forEach(c => assert.ok(MIN[c] && MIN[c].strands.length, `no Ministry strands on file for ${c}`))));
});

test("every unit's strand label names one of its course's Ministry strands", () => {
  Object.entries(CAT).forEach(([sj, grades]) => Object.entries(grades).forEach(([g, [title, ...units]]) => {
    const codes = title.match(/\b[A-Z]{3}[0-9][A-Z]\b/g);
    units.forEach(u => {
      if (codes.includes(u.strand)) return;    // multi-course entries label units with the course code
      const lw = words(u.strand);
      const ok = codes.some(c => MIN[c].strands.some(t => { const tw = [...words(t)]; const hit = tw.filter(w => lw.has(w)).length; return hit >= Math.min(2, tw.length); }));
      assert.ok(ok, `${sj} ${g} unit "${u.unit}" has strand "${u.strand}", which doesn't match any of: ${codes.map(c => MIN[c].strands.join("; ")).join(" | ")}`);
    });
  }));
});
