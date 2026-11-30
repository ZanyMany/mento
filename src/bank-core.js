// ============================================================================================
// MentoBank: built-in practice questions that need no AI and cost nothing to run.
// Calculation questions are generated from formulas with random numbers, so the answer is
// computed (correct by construction) and every quiz gets fresh questions. Concept questions
// come from fixed banks of well-established facts. Lessons are keyed by curriculum lesson key.
//
// SOURCE: src/bank-*.js. These files are copied into index.html by `npm run build`; edit the
// src files, not the copy in index.html. tests/unit/bank.test.mjs checks every lesson.
// ============================================================================================
(function (root) {
  const BANK = {};
  const MINUS = "−";
  function rng(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function tools(r) {
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const pick = a => a[Math.floor(r() * a.length)];
    const nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return { r, int, pick, nz, shuffle };
  }
  const fmt = (x, dp = 2) => { const v = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp); return String(Object.is(v, -0) ? 0 : v); };
  // Display a number or string with a proper minus sign.
  const show = x => typeof x === "number" ? (x < 0 ? MINUS + fmt(-x, 4) : fmt(x, 4)) : String(x).replace(/^-/, MINUS);
  const p = n => n < 0 ? `(${show(n)})` : show(n);
  const pt = (x, y) => `(${show(x)}, ${show(y)})`;
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
  const SUB = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  const sup = n => String(n).split("").map(c => SUP[c] || c).join("");
  const sub = s => String(s).replace(/\d/g, c => SUB[c]);     // "H2O" -> "H₂O"
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? show(n) : `${show(n)}/${d}`; };
  const fracVal = (n, d) => n / d;
  function poly(terms) {   // [[coef, "x²"], [coef, "x"], [coef, ""]] -> "2x² − 3x + 4"
    let out = "";
    terms.forEach(([c, v]) => {
      if (!c) return;
      const abs = Math.abs(c), body = (abs === 1 && v ? "" : fmt(abs, 4)) + v;
      out += out ? (c < 0 ? ` ${MINUS} ` : " + ") + body : (c < 0 ? MINUS : "") + body;
    });
    return out || "0";
  }
  const lin = (a, b, v = "x") => poly([[a, v], [b, ""]]);
  const paren = (v, c) => c === 0 ? v : `(${v} ${c < 0 ? MINUS : "+"} ${Math.abs(c)})`;
  const round = (x, dp) => ({ a: (Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp), tol: Math.pow(10, -dp) * 1.001 });
  const K = (sj, g, unit, u) => `${sj}|${g}|${unit}|${u}`;
  const norm = s => String(s).replace(/[−–]/g, "-").replace(/\s+/g, "").toLowerCase();
  const uniq = (a, wrong) => { const seen = new Set([norm(a)]); return wrong.map(String).filter(w => { const n = norm(w); if (!w || seen.has(n)) return false; seen.add(n); return true; }); };

  // Question builders. num(): exact by default; pass { tol } for rounded answers, { unit }, { check } (an expression verified by MentoEngine).
  const mc = (q, a, wrong, why, more = {}) => Object.assign({ ty: "mc", q, a: String(a), w: uniq(a, wrong).slice(0, 3), why }, more);
  const num = (q, a, why, more = {}) => Object.assign({ ty: "num", q, a: typeof a === "number" ? fmt(a, 6) : String(a), w: [], why, tol: 1e-6 }, more);
  const tf = (q, truth, why, more = {}) => Object.assign({ ty: "tf", q, a: truth ? "True" : "False", w: [truth ? "False" : "True"], why }, more);
  const fill = (q, a, alt, why, more = {}) => Object.assign({ ty: "fill", q, a, alt: alt || [], w: [], why }, more);
  // match(): 3-6 [left, right] pairs. multi(): 2-4 numeric parts, each like num() ({ q, a, unit, tol, check }).
  const match = (q, pairs, why, more = {}) => Object.assign({ ty: "match", q, pairs, a: pairs.map(x => `${x[0]} → ${x[1]}`).join("; "), w: [], why }, more);
  const multi = (q, parts, why, more = {}) => Object.assign({ ty: "multi", q, parts: parts.map(x => Object.assign({ tol: 1e-6 }, x, { a: typeof x.a === "number" ? fmt(x.a, 6) : String(x.a) })),
    a: parts.map(x => `${x.q.replace(/\?$/, "")}: ${typeof x.a === "number" ? fmt(x.a, 6) : x.a}${x.unit ? " " + x.unit : ""}`).join("; "), w: [], why }, more);
  const bank = items => T => Object.assign({}, T.pick(items));

  function add(key, skills) { BANK[key] = skills; }
  // Build a fresh question set for a lesson. Same seed -> same questions (used by tests).
  function build(key, seed = Date.now(), n = 15) {
    const def = BANK[key]; if (!def) return null;
    const T = tools(rng(seed)), ids = Object.keys(def), qs = [], seen = new Set();
    for (let tries = 0; qs.length < n && tries < 400; tries++) {
      const id = ids[tries % ids.length];
      let q; try { q = T.pick(def[id].g)(T); } catch (e) { q = null; }
      if (!q || seen.has(q.q) || (q.ty === "mc" && q.w.length < 2)) continue;
      seen.add(q.q); q.k = id; q.d = q.d || 2; qs.push(q);
    }
    const skills = {}; ids.forEach(id => { skills[id] = { name: def[id].name, tip: def[id].tip }; });
    return { skills, qs };
  }
  root.MentoBank = { add, build, has: k => !!BANK[k], keys: () => Object.keys(BANK),
    _b: { add, K, mc, num, tf, fill, match, multi, bank, show, sup, sub, p, pt, frac, fracVal, poly, lin, paren, round, fmt, gcd, MINUS } };
})(typeof window !== "undefined" ? window : globalThis);
