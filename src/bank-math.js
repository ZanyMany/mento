// ---- Grade 9 & 10 mathematics (MTH1W, MPM2D) ----
// Every calculation question is generated from a formula, so its answer is computed, not written.
(function (B) {
  const { K, mc, num, tf, match, multi, bank, show, sup, p, frac, fracVal, poly, lin, paren, pt, round, MINUS, gcd } = B;

  // ---------------- Grade 9: Number ----------------
  B.add(K("Math", 9, "Number", "Rational numbers & operations"), {
    a: { name: "Integer operations", tip: "Adding: same signs add and keep the sign; different signs subtract and keep the sign of the larger. Multiplying or dividing: same signs give a positive, different signs give a negative.", g: [
      T => { const a = T.nz(-12, 12), b = T.nz(-12, 12), op = T.pick(["+", MINUS, "×"]);
        const v = op === "+" ? a + b : op === MINUS ? a - b : a * b;
        const why = op === "×" ? `${(a < 0) === (b < 0) ? "Same signs, so the product is positive" : "Different signs, so the product is negative"}: ${show(a)} × ${p(b)} = ${show(v)}.`
          : op === MINUS ? `Subtracting is adding the opposite: ${show(a)} + ${p(-b)} = ${show(v)}.` : `${show(a)} + ${p(b)} = ${show(v)}. ${(a < 0) === (b < 0) ? "Same signs: add and keep the sign." : "Different signs: subtract and keep the sign of the larger number."}`;
        return num(`Calculate: ${show(a)} ${op} ${p(b)}`, v, why, { d: op === "+" ? 1 : 2 }); },
      T => { const b = T.nz(-9, 9), q = T.nz(-9, 9), a = b * q;
        return num(`Calculate: ${show(a)} ÷ ${p(b)}`, q, `${(a < 0) === (b < 0) ? "Same signs give a positive" : "Different signs give a negative"}: ${show(a)} ÷ ${p(b)} = ${show(q)}.`); }] },
    b: { name: "Fraction operations", tip: "To add or subtract fractions, use a common denominator, then add the numerators. To multiply, multiply tops and bottoms. Always simplify.", g: [
      T => { const b = T.int(2, 9), d = T.int(2, 9), a = T.int(1, b - 1), c = T.int(1, d - 1); if (gcd(a, b) !== 1 || gcd(c, d) !== 1) return null;
        const N = a * d + c * b, D = b * d, cands = [[a + c, b + d], [a + c, b * d], [N, b + d]].filter(([n, m]) => n * D !== N * m);
        return mc(`Calculate: ${a}/${b} + ${c}/${d}`, frac(N, D), cands.map(([n, m]) => frac(n, m)),
          `Common denominator ${D}: ${a}/${b} = ${a * d}/${D} and ${c}/${d} = ${c * b}/${D}. Add the numerators: ${N}/${D}${frac(N, D) !== `${N}/${D}` ? ` = ${frac(N, D)}` : ""}. Adding the tops and the bottoms separately is a common mistake.`); },
      T => { const b = T.int(2, 9), d = T.int(2, 9), a = T.int(1, b - 1), c = T.int(1, d - 1); if (gcd(a, b) !== 1 || gcd(c, d) !== 1) return null;
        const N = a * c, D = b * d, cands = [[a * d, b * c], [a + c, b + d], [a * c, b + d]].filter(([n, m]) => n * D !== N * m);
        return mc(`Calculate: ${a}/${b} × ${c}/${d}`, frac(N, D), cands.map(([n, m]) => frac(n, m)),
          `Multiply the numerators and the denominators: (${a} × ${c})/(${b} × ${d}) = ${N}/${D}${frac(N, D) !== `${N}/${D}` ? `, which simplifies to ${frac(N, D)}` : ""}.`); }] },
    c: { name: "Order of operations (BEDMAS)", tip: "BEDMAS: Brackets, Exponents, Division and Multiplication (left to right), Addition and Subtraction (left to right).", g: [
      T => { const a = T.int(2, 12), b = T.int(2, 9), c = T.int(2, 9);
        return num(`Calculate: ${a} + ${b} × ${c}`, a + b * c, `Multiply before adding: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}. Adding first gives ${(a + b) * c}, which is wrong.`, { d: 1 }); },
      T => { const a = T.int(2, 6), b = T.int(1, 9), c = T.int(1, 9), d = T.int(1, 20);
        return num(`Calculate: ${a} × (${b} + ${c}) ${MINUS} ${d}`, a * (b + c) - d, `Brackets first: ${b} + ${c} = ${b + c}. Then multiply: ${a} × ${b + c} = ${a * (b + c)}. Then subtract: ${a * (b + c)} ${MINUS} ${d} = ${show(a * (b + c) - d)}.`); },
      T => { const a = T.int(2, 9), b = T.int(2, 6), c = T.int(2, 6);
        return num(`Calculate: ${a}² ${MINUS} ${b} × ${c}`, a * a - b * c, `Exponent first: ${a}² = ${a * a}. Then multiply: ${b} × ${c} = ${b * c}. Then subtract: ${a * a} ${MINUS} ${b * c} = ${show(a * a - b * c)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 9, "Number", "Exponent rules"), {
    a: { name: "Multiplying & dividing powers", tip: "Same base: multiplying adds the exponents (x³ × x⁴ = x⁷); dividing subtracts them (x⁶ ÷ x² = x⁴).", g: [
      T => { const m = T.int(2, 9), n = T.int(2, 9);
        return mc(`Simplify: x${sup(m)} × x${sup(n)}`, `x${sup(m + n)}`, [`x${sup(m * n)}`, `2x${sup(m + n)}`, `x${sup(Math.abs(m - n) || 1)}`],
          `Same base, multiplying: add the exponents. ${m} + ${n} = ${m + n}, so x${sup(m + n)}. Multiplying the exponents is a common mistake.`, { d: 1 }); },
      T => { const n = T.int(2, 6), m = n + T.int(1, 7);
        return num(`Simplify y${sup(m)} ÷ y${sup(n)} = y^?. Enter the exponent.`, m - n, `Same base, dividing: subtract the exponents. ${m} ${MINUS} ${n} = ${m - n}, so y${sup(m - n)}.`); }] },
    b: { name: "Power of a power", tip: "A power of a power multiplies the exponents: (x³)⁴ = x¹². A power of a product applies to every factor: (2x)³ = 2³x³ = 8x³.", g: [
      T => { const m = T.int(2, 6), n = T.int(2, 5);
        return mc(`Simplify: (x${sup(m)})${sup(n)}`, `x${sup(m * n)}`, [`x${sup(m + n)}`, `${n}x${sup(m)}`, Math.pow(m, n) <= 99 ? `x${sup(Math.pow(m, n))}` : `x${sup(m * n + 1)}`],
          `Power of a power: multiply the exponents. ${m} × ${n} = ${m * n}, so x${sup(m * n)}.`); },
      T => { const a = T.int(2, 5), n = T.int(2, 3);
        return num(`Expand (${a}x)${sup(n)}. What is the coefficient (the number in front of x${sup(n)})?`, Math.pow(a, n), `The exponent applies to the ${a} too: ${a}${sup(n)} = ${Math.pow(a, n)}, so (${a}x)${sup(n)} = ${Math.pow(a, n)}x${sup(n)}.`, { d: 3 }); }] },
    c: { name: "Zero exponents & evaluating", tip: "Any non-zero base to the power 0 is 1. Brackets matter: (−2)⁴ = 16, but −2⁴ means −(2⁴) = −16.", g: [
      T => { const a = T.int(2, 5), n = T.int(2, 4); return num(`Evaluate: ${a}${sup(n)}`, Math.pow(a, n), `${a}${sup(n)} means ${Array(n).fill(a).join(" × ")} = ${Math.pow(a, n)}. It is not ${a} × ${n}.`, { d: 1 }); },
      T => { const a = T.int(2, 50), v = T.pick([0, 1]); return tf(`${a}${sup(0)} = ${v}`, v === 1, `Any non-zero number to the power 0 equals 1. One way to see it: ${a}³ ÷ ${a}³ = ${a}${sup(0)}, and anything divided by itself is 1.`); },
      T => { const a = T.int(2, 3), n = T.pick([2, 4]), v = Math.pow(a, n);
        return mc(`Evaluate: ${MINUS}${a}${sup(n)}`, show(-v), [String(v), show(-a * n), String(a * n)], `Without brackets, the exponent applies only to ${a}: ${MINUS}(${a}${sup(n)}) = ${show(-v)}. With brackets, (${MINUS}${a})${sup(n)} would be ${v}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 9, "Number", "Square roots & powers"), {
    a: { name: "Squares & square roots", tip: "√49 = 7 because 7² = 49. Squaring and taking the square root undo each other.", g: [
      T => { const n = T.int(2, 15); return num(`Evaluate: √${n * n}`, n, `${n} × ${n} = ${n * n}, so √${n * n} = ${n}.`, { d: 1 }); },
      T => { const n = T.int(2, 20); return num(`Evaluate: ${n}²`, n * n, `${n}² = ${n} × ${n} = ${n * n}. It is not ${n} × 2.`, { d: 1 }); }] },
    b: { name: "Estimating square roots", tip: "√50 is between √49 = 7 and √64 = 8, and closer to 7 because 50 is closer to 49.", g: [
      T => { const k = T.int(3, 12), x = T.int(k * k + 1, (k + 1) * (k + 1) - 1);
        return mc(`√${x} is between which two whole numbers?`, `${k} and ${k + 1}`, [`${k - 1} and ${k}`, `${k + 1} and ${k + 2}`, `${Math.floor(x / 2)} and ${Math.floor(x / 2) + 1}`],
          `${k}² = ${k * k} and ${k + 1}² = ${(k + 1) * (k + 1)}. Since ${x} is between them, √${x} is between ${k} and ${k + 1}.`); },
      T => { const x = T.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 15, 18, 20, 24, 30, 40, 50, 60, 70, 80, 90]), r = round(Math.sqrt(x), 1);
        return num(`Evaluate √${x} to one decimal place.`, r.a, `Use a calculator: √${x} ≈ ${Math.sqrt(x).toFixed(3)}, which rounds to ${r.a}.`, { tol: r.tol, check: `sqrt(${x})`, d: 2 }); }] },
    c: { name: "Area and side length", tip: "A square with area A has side length √A. A square with side s has area s².", g: [
      T => { const s = T.int(3, 15); return num(`A square has an area of ${s * s} cm². How long is each side?`, s, `Side = √area = √${s * s} = ${s} cm.`, { unit: "cm" }); },
      T => { const s = T.int(3, 15); return num(`A square garden has sides of ${s} m. What is its area?`, s * s, `Area = side² = ${s}² = ${s * s} m².`, { unit: "m²", d: 1 }); }] }
  });

  B.add(K("Math", 9, "Number", "Ratios, rates & proportions"), {
    a: { name: "Solving proportions", tip: "Scale or cross-multiply: 3/4 = x/20. Since 20 = 4 × 5, x = 3 × 5 = 15.", g: [
      T => { let a = T.int(1, 9), b = T.int(2, 9); if (a === b) a++; const k = T.int(2, 9);
        return num(`Solve: ${a}/${b} = x/${b * k}`, a * k, `${b * k} = ${b} × ${k}, so multiply the numerator by ${k} too: x = ${a} × ${k} = ${a * k}.`); },
      T => { const f = T.int(2, 5), c = T.int(10, 24), m = T.int(2, 4);
        return num(`A recipe uses ${f} cups of flour for ${c} muffins. How many cups for ${c * m} muffins?`, f * m, `${c * m} muffins is ${m} times as many, so you need ${m} × ${f} = ${f * m} cups.`, { unit: "cups" }); }] },
    b: { name: "Unit rates & best buys", tip: "Divide to find the price of one unit. The lower unit price is the better buy.", g: [
      T => { const n = T.int(2, 12), u = T.int(25, 450) / 100, tot = Math.round(n * u * 100) / 100;
        return num(`${n} pens cost $${tot.toFixed(2)}. What is the price of one pen, in dollars?`, (tot / n).toFixed(2), `Unit price = $${tot.toFixed(2)} ÷ ${n} = $${(tot / n).toFixed(2)} per pen.`, { tol: 0.011 }); },
      T => { const s1 = T.pick([250, 500, 750]), s2 = T.pick([1000, 1500, 2000]), u1 = T.int(40, 90) / 100, u2 = T.int(40, 90) / 100;
        if (Math.abs(u1 - u2) < 0.04) return null;
        const p1 = (s1 / 100 * u1).toFixed(2), p2 = (s2 / 100 * u2).toFixed(2), better = u1 < u2 ? "The " + s1 + " mL bottle" : "The " + s2 + " mL bottle", other = u1 < u2 ? "The " + s2 + " mL bottle" : "The " + s1 + " mL bottle";
        return mc(`Juice: ${s1} mL for $${p1}, or ${s2} mL for $${p2}. Which is the better buy?`, better, [other, "They cost the same per mL"],
          `Compare the price per 100 mL: $${p1} ÷ ${s1 / 100} = $${u1.toFixed(2)} and $${p2} ÷ ${s2 / 100} = $${u2.toFixed(2)}. The lower unit price wins.`, { d: 3 }); }] },
    c: { name: "Sharing in a ratio", tip: "To split $60 in the ratio 2:3: there are 5 parts, each worth $12, so $24 and $36.", g: [
      T => { let a = T.int(1, 7), b = T.int(1, 7); if (a === b) b++; const part = T.int(2, 12), tot = (a + b) * part;
        return num(`$${tot} is shared in the ratio ${a}:${b}. How much is the larger share?`, Math.max(a, b) * part, `${a} + ${b} = ${a + b} parts. Each part is $${tot} ÷ ${a + b} = $${part}. The larger share is ${Math.max(a, b)} × $${part} = $${Math.max(a, b) * part}.`, { d: 2 }); }] }
  });

  B.add(K("Math", 9, "Number", "Percents"), {
    a: { name: "Percent of a number", tip: "To find p% of a number, multiply by p ÷ 100. For example, 15% of 80 = 0.15 × 80 = 12.", g: [
      T => { const pc = T.pick([5, 10, 12, 15, 20, 25, 30, 40, 75]), n = T.int(2, 40) * 10;
        return num(`What is ${pc}% of ${n}?`, B.fmt(pc / 100 * n, 2), `${pc}% = ${pc / 100}. ${pc / 100} × ${n} = ${B.fmt(pc / 100 * n, 2)}.`, { tol: 0.01, d: 1 }); },
      T => { const pc = T.pick([10, 20, 25, 40, 50]), whole = T.int(2, 20) * 20, part = pc / 100 * whole;
        return num(`${part} is ${pc}% of what number?`, whole, `If ${pc}% of x is ${part}, then x = ${part} ÷ ${pc / 100} = ${whole}.`, { d: 3 }); }] },
    b: { name: "Percent increase & decrease", tip: "Percent change = (new − original) ÷ original × 100. Always divide by the original amount.", g: [
      T => { const o = T.int(2, 20) * 10, pc = T.pick([10, 15, 20, 25, 30, 50]), up = T.r() < 0.5, n = o * (1 + (up ? pc : -pc) / 100);
        return num(`A price changes from $${o} to $${B.fmt(n, 2)}. What is the percent ${up ? "increase" : "decrease"}?`, pc, `Change = ${B.fmt(Math.abs(n - o), 2)}. ${B.fmt(Math.abs(n - o), 2)} ÷ ${o} × 100 = ${pc}%. Divide by the original price, not the new one.`, { unit: "%", tol: 0.05 }); }] },
    c: { name: "Taxes & discounts", tip: "Ontario's HST is 13%: total = price × 1.13. With a 25% discount, you pay 75% of the price.", g: [
      T => { const pr = T.int(10, 200), d = T.pick([10, 15, 20, 25, 30, 40, 50]), s = pr * (1 - d / 100);
        return num(`A $${pr} jacket is ${d}% off. What is the sale price before tax, in dollars?`, s.toFixed(2), `You pay ${100 - d}%: ${pr} × ${(1 - d / 100).toFixed(2)} = $${s.toFixed(2)}.`, { tol: 0.011 }); },
      T => { const pr = T.int(5, 120) + T.pick([0, 0.5, 0.99]), t = Math.round(pr * 1.13 * 100) / 100;
        return num(`An item costs $${pr.toFixed(2)} before tax. What is the total with 13% HST, in dollars?`, t.toFixed(2), `Total = $${pr.toFixed(2)} × 1.13 = $${t.toFixed(2)}.`, { tol: 0.011, d: 2 }); },
      T => tf("Taking 20% off a price, then 20% off the new price, is the same as 40% off.", false, "The second discount is taken from a smaller price: 0.8 × 0.8 = 0.64, so you pay 64%, which is only 36% off.")] }
  });

  // ---------------- Grade 9: Algebra ----------------
  B.add(K("Math", 9, "Algebra", "Algebraic expressions & like terms"), {
    a: { name: "Evaluating expressions", tip: "Substitute the value in brackets, then follow BEDMAS. With x = −3: 2x² = 2(−3)² = 2 × 9 = 18.", g: [
      T => { const a = T.nz(-9, 9), b = T.int(-10, 10), x = T.nz(-6, 6);
        return num(`Evaluate ${lin(a, b)} when x = ${show(x)}.`, a * x + b, `Substitute: ${show(a)}${p(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(a * x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(a * x + b)}.`, { d: 1 }); },
      T => { const a = T.int(1, 4), b = T.int(-9, 9), x = T.nz(-5, -1);
        return num(`Evaluate ${poly([[a, "x²"], [b, ""]])} when x = ${show(x)}.`, a * x * x + b, `Square first: (${show(x)})² = ${x * x}. Then ${a} × ${x * x} = ${a * x * x}, and ${a * x * x} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(a * x * x + b)}. Squaring a negative gives a positive.`, { d: 3 }); }] },
    b: { name: "Collecting like terms", tip: "Like terms have the same variable and exponent. Add their coefficients: 3x + 5x = 8x. Constants combine with constants.", g: [
      T => { const a = T.nz(-7, 9), b = T.nz(-9, 9), c = T.nz(-7, 9), d = T.nz(-9, 9); if (a + c === 0) return null;
        return mc(`Simplify: ${poly([[a, "x"], [b, ""], [c, "x"], [d, ""]])}`, lin(a + c, b + d), [`${show(a + b + c + d)}x`, lin(a + c, b - d), lin(a - c, b + d)],
          `x-terms: ${show(a)}x + ${p(c)}x = ${show(a + c)}x. Constants: ${show(b)} + ${p(d)} = ${show(b + d)}. Result: ${lin(a + c, b + d)}.`); },
      T => T.pick([
        tf("3x and 3x² are like terms.", false, "Like terms need the same variable with the same exponent. x and x² are different."),
        tf("−4ab and 7ba are like terms.", true, "ab and ba are the same product, so these are like terms. They combine to 3ab."),
        tf("5x + 2y can be simplified to 7xy.", false, "x and y are different variables, so 5x + 2y is already as simple as it gets.")])] }
  });

  B.add(K("Math", 9, "Algebra", "Expanding & simplifying"), {
    a: { name: "The distributive property", tip: "Multiply the term outside the brackets by every term inside: −3(2x − 5) = −6x + 15. Watch the signs.", g: [
      T => { let a = T.nz(-6, 6); if (Math.abs(a) === 1) a *= 3; const b = T.nz(-5, 5), c = T.nz(-9, 9);
        return mc(`Expand: ${show(a)}(${lin(b, c)})`, lin(a * b, a * c), [lin(a * b, c), lin(a * b, -a * c), lin(a + b, a + c)],
          `Multiply each term by ${show(a)}: ${show(a)} × ${lin(b, 0)} = ${lin(a * b, 0)}, and ${show(a)} × ${p(c)} = ${show(a * c)}. Result: ${lin(a * b, a * c)}.`); }] },
    b: { name: "Expand and simplify", tip: "Expand each bracket first, then collect like terms.", g: [
      T => { const a = T.int(2, 6), b = T.nz(-6, 6), c = T.nz(-5, 5), d = T.nz(-6, 6); if (a + c === 0) return null;
        return mc(`Expand and simplify: ${a}${paren("x", b)} ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${paren("x", d)}`, lin(a + c, a * b + c * d), [lin(a + c, b + d), lin(a + c, a * b + d), lin(a + Math.abs(c), a * b + Math.abs(c) * d)],
          `${a}${paren("x", b)} = ${lin(a, a * b)}. ${show(c)}${paren("x", d)} = ${lin(c, c * d)}. Add: ${lin(a + c, a * b + c * d)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 9, "Algebra", "Solving linear equations"), {
    a: { name: "Two-step equations", tip: "Undo operations in reverse order and do the same to both sides: 3x + 4 = 19 → 3x = 15 → x = 5.", g: [
      T => { const a = T.nz(-9, 9), x = T.int(-10, 10), b = T.int(-15, 15), c = a * x + b;
        return num(`Solve for x: ${lin(a, b)} = ${show(c)}`, x, `${b ? `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} ${b > 0 ? "from" : "to"} both sides: ${lin(a, 0)} = ${show(c - b)}. ` : ""}Divide both sides by ${show(a)}: x = ${show(x)}.`, { d: 1 }); }] },
    b: { name: "Variables on both sides", tip: "Move the x-terms to one side and the numbers to the other, then divide.", g: [
      T => { const a = T.nz(-8, 8); let c = T.nz(-8, 8); if (c === a) c = a + 1 || 2; const x = T.int(-9, 9), b = T.int(-12, 12), d = (a - c) * x + b;
        return num(`Solve for x: ${lin(a, b)} = ${lin(c, d)}`, x, `Subtract ${lin(c, 0)} from both sides: ${lin(a - c, b)} = ${show(d)}. Then ${lin(a - c, 0)} = ${show(d - b)}, so x = ${show(x)}.`, { d: 2 }); }] },
    c: { name: "Brackets & fractions", tip: "Expand brackets first (or divide both sides by the number outside). Clear fractions by multiplying both sides by the denominator.", g: [
      T => { const a = T.int(2, 6), x = T.int(-8, 8), b = T.nz(-7, 7), c = a * (x + b);
        return num(`Solve for x: ${a}${paren("x", b)} = ${show(c)}`, x, `Divide both sides by ${a}: ${lin(1, b)} = ${show(c / a)}. Then x = ${show(x)}.`, { d: 2 }); },
      T => { const a = T.int(2, 6), q = T.int(-6, 6), x = a * q, b = T.int(-8, 8), c = q + b;
        return num(`Solve for x: x/${a} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(c)}`, x, `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: x/${a} = ${show(q)}. Multiply by ${a}: x = ${show(x)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 9, "Algebra", "Rearranging formulas"), {
    a: { name: "Isolating a variable", tip: "Treat the formula like an equation: undo operations around the variable you want, in reverse order.", g: [bank([
      mc("Solve A = lw for w.", "w = A/l", ["w = Al", "w = A − l", "w = l/A"], "w is multiplied by l, so divide both sides by l: w = A/l."),
      mc("Solve d = vt for t.", "t = d/v", ["t = dv", "t = v/d", "t = d − v"], "t is multiplied by v, so divide both sides by v: t = d/v."),
      mc("Solve P = 2l + 2w for l.", "l = (P − 2w)/2", ["l = P − 2w", "l = P/2 − w/2", "l = (P + 2w)/2"], "Subtract 2w: 2l = P − 2w. Divide by 2: l = (P − 2w)/2."),
      mc("Solve y = mx + b for x.", "x = (y − b)/m", ["x = y/m − b", "x = (y + b)/m", "x = m(y − b)"], "Subtract b: mx = y − b. Divide by m: x = (y − b)/m."),
      mc("Solve C = 2πr for r.", "r = C/(2π)", ["r = 2πC", "r = C − 2π", "r = 2π/C"], "r is multiplied by 2π, so divide both sides by 2π."),
      mc("Solve V = lwh for h.", "h = V/(lw)", ["h = Vlw", "h = V − lw", "h = lw/V"], "h is multiplied by lw, so divide both sides by lw."),
      mc("Solve F = 1.8C + 32 for C.", "C = (F − 32)/1.8", ["C = F/1.8 − 32", "C = 1.8(F − 32)", "C = (F + 32)/1.8"], "Subtract 32: 1.8C = F − 32. Divide by 1.8.")])] },
    b: { name: "Using a rearranged formula", tip: "Rearrange first, then substitute. Check units in your answer.", g: [
      T => { const v = T.int(40, 110), t = T.pick([1.5, 2, 2.5, 3, 4]), d = v * t;
        return num(`Using d = vt, a car travels ${d} km in ${t} h. What is its speed?`, v, `Rearrange: v = d/t = ${d} ÷ ${t} = ${v} km/h.`, { unit: "km/h" }); },
      T => { const l = T.int(3, 20), w = T.int(2, 15);
        return num(`A rectangle has area ${l * w} m² and length ${l} m. Using A = lw, what is its width?`, w, `w = A/l = ${l * w} ÷ ${l} = ${w} m.`, { unit: "m", d: 1 }); }] }
  });

  // ---------------- Grade 9: Linear relations ----------------
  const table = (f, xs) => `x: ${xs.join(", ")} → y: ${xs.map(x => show(f(x))).join(", ")}`;
  B.add(K("Math", 9, "Linear relations", "Linear vs non-linear relations"), {
    a: { name: "First differences", tip: "In a table with x going up by 1, find the change in y each step. Constant first differences mean the relation is linear.", g: [
      T => { const lin1 = T.r() < 0.5, m = T.nz(-4, 5), b = T.int(-5, 5), f = lin1 ? (x => m * x + b) : (x => x * x + b);
        return tf(`This relation is linear: ${table(f, [0, 1, 2, 3, 4])}`, lin1, lin1 ? `The first differences are all ${show(m)}, which is constant, so it is linear.` : `The first differences are 1, 3, 5, 7. They are not constant, so it is non-linear.`); },
      T => { const m = T.nz(-6, 6), b = T.int(-8, 8);
        return num(`What is the constant first difference in this table? ${table(x => m * x + b, [0, 1, 2, 3])}`, m, `Each time x goes up by 1, y changes by ${show(m)}. That is the rate of change (the slope).`, { d: 1 }); }] },
    b: { name: "Recognizing from equations", tip: "Linear equations have x to the power 1 only (y = mx + b). x², x in an exponent or x in a denominator make it non-linear.", g: [
      T => { const m = T.nz(-5, 5), b = T.nz(-6, 6);
        return mc("Which equation is a linear relation?", `y = ${lin(m, b)}`, [`y = ${poly([[1, "x²"], [b, ""]])}`, `y = 2^x ${b < 0 ? MINUS : "+"} ${Math.abs(b)}`, `y = ${Math.abs(m)}/x`],
          "Only y = mx + b has x to the first power, so its graph is a straight line."); }] }
  });

  B.add(K("Math", 9, "Linear relations", "Slope & rate of change"), {
    a: { name: "Slope from two points", tip: "Slope m = rise ÷ run = (y₂ − y₁) ÷ (x₂ − x₁). Subtract in the same order on top and bottom.", g: [
      T => { const m = T.nz(-4, 4), x1 = T.int(-5, 5), run = T.int(1, 5), y1 = T.int(-6, 6);
        return num(`Find the slope of the line through ${pt(x1, y1)} and ${pt(x1 + run, y1 + m * run)}.`, m, `m = (${show(y1 + m * run)} ${MINUS} ${p(y1)}) ÷ (${show(x1 + run)} ${MINUS} ${p(x1)}) = ${show(m * run)} ÷ ${run} = ${show(m)}.`, { d: 1 }); },
      T => { let rise = T.nz(-5, 5), run = T.int(2, 5); if (gcd(rise, run) !== 1) return null; const x1 = T.int(-4, 4), y1 = T.int(-4, 4);
        const ws = [[run, rise], [-rise, run], [rise - run, 1]].filter(([a, b]) => b !== 0 && a * run !== rise * b).map(([a, b]) => frac(a, b));
        return mc(`Find the slope of the line through ${pt(x1, y1)} and ${pt(x1 + run, y1 + rise)}.`, frac(rise, run), ws, `Rise = ${show(rise)}, run = ${run}. Slope = rise ÷ run = ${frac(rise, run)}. Putting run over rise flips the fraction, a common mistake.`, { d: 2 }); }] },
    b: { name: "Rate of change in context", tip: "Rate of change = change in the dependent quantity ÷ change in the independent quantity, with units (e.g. km/h).", g: [
      T => { const r = T.int(8, 25), t1 = T.int(0, 2), t2 = t1 + T.int(2, 4), d0 = T.int(0, 10);
        return num(`A cyclist is ${d0 + r * t1} km from home at ${t1} h and ${d0 + r * t2} km from home at ${t2} h. What is the rate of change in km/h?`, r, `(${d0 + r * t2} ${MINUS} ${d0 + r * t1}) ÷ (${t2} ${MINUS} ${t1}) = ${r * (t2 - t1)} ÷ ${t2 - t1} = ${r} km/h.`, { unit: "km/h" }); }] },
    c: { name: "Slope facts", tip: "Rising left to right means positive slope; falling means negative. Horizontal lines have slope 0. Vertical lines have undefined slope.", g: [bank([
      tf("A horizontal line has a slope of 0.", true, "The rise is 0 for any run, and 0 ÷ run = 0."),
      tf("A vertical line has a slope of 0.", false, "The run is 0, and you can't divide by 0, so the slope of a vertical line is undefined."),
      tf("A line that falls from left to right has a negative slope.", true, "As x increases, y decreases, so rise ÷ run is negative."),
      tf("A line with slope −5 is steeper than a line with slope 2.", true, "Steepness depends on the size of the slope, ignoring the sign: |−5| = 5 > 2.")])] }
  });

  B.add(K("Math", 9, "Linear relations", "Equation of a line (y = mx + b)"), {
    a: { name: "Reading y = mx + b", tip: "In y = mx + b, m is the slope and b is the y-intercept (where the line crosses the y-axis).", g: [
      T => { const ms = T.shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3), bs = ms.map(() => T.nz(-6, 6));
        return match("Match each line to its slope.", ms.map((m, i) => [`y = ${lin(m, bs[i])}`, `slope ${show(m)}`]), "In y = mx + b, the slope is the number multiplying x.", { d: 1 }); },
      T => { const m = T.nz(-6, 6), b = T.nz(-9, 9), ask = T.pick(["slope", "y-intercept"]);
        return num(`What is the ${ask} of y = ${lin(m, b)}?`, ask === "slope" ? m : b, `In y = mx + b, m = ${show(m)} is the slope and b = ${show(b)} is the y-intercept.`, { d: 1 }); },
      T => { const m = T.nz(-5, 5), b = T.int(-9, 9), x = T.nz(-5, 5);
        return num(`For y = ${lin(m, b)}, find y when x = ${show(x)}.`, m * x + b, `y = ${show(m)}${p(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(m * x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(m * x + b)}.`); }] },
    b: { name: "Equation from two points", tip: "Find the slope first, then substitute one point into y = mx + b to solve for b.", g: [
      T => { const m = T.nz(-4, 4), b = T.nz(-6, 6), x1 = T.int(-3, 3), x2 = x1 + T.int(1, 3); if (Math.abs(b) === Math.abs(m)) return null;
        return mc(`Which equation passes through ${pt(x1, m * x1 + b)} and ${pt(x2, m * x2 + b)}?`, `y = ${lin(m, b)}`, [`y = ${lin(b, m)}`, `y = ${lin(m, -b)}`, `y = ${lin(-m, b)}`],
          `Slope: (${show(m * x2 + b)} ${MINUS} ${p(m * x1 + b)}) ÷ (${x2} ${MINUS} ${p(x1)}) = ${show(m)}. Substitute ${pt(x1, m * x1 + b)}: ${show(m * x1 + b)} = ${show(m)}${p(x1)} + b, so b = ${show(b)}.`, { d: 3 }); }] },
    c: { name: "Intercepts", tip: "The y-intercept is where x = 0. To find the x-intercept, set y = 0 and solve for x.", g: [
      T => { const m = T.nz(-4, 4), x0 = T.nz(-6, 6), b = -m * x0;
        return num(`What is the x-intercept of y = ${lin(m, b)}?`, x0, `Set y = 0: 0 = ${lin(m, b)}, so ${lin(m, 0)} = ${show(-b)} and x = ${show(x0)}.`, { d: 2 }); }] }
  });

  B.add(K("Math", 9, "Linear relations", "Graphing lines"), {
    a: { name: "Points on a line", tip: "A point is on the line if its coordinates make the equation true. Substitute x and check y.", g: [
      T => { const m = T.nz(-4, 4), b = T.int(-6, 6), x = T.int(-4, 4), on = T.r() < 0.5, y = m * x + b + (on ? 0 : T.nz(-3, 3));
        return tf(`The point ${pt(x, y)} is on the line y = ${lin(m, b)}.`, on, `Substitute x = ${show(x)}: y = ${show(m)}${p(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${show(m * x + b)}. ${on ? "That matches" : `That is not ${show(y)}`}, so the point is ${on ? "" : "not "}on the line.`); }] },
    b: { name: "Parallel lines", tip: "Parallel lines have the same slope and different y-intercepts.", g: [
      T => { const m = T.nz(-5, 5), b = T.nz(-8, 8);
        return mc(`What is the slope of a line parallel to y = ${lin(m, b)}?`, show(m), [show(-m), frac(-1, m), show(b)], `Parallel lines have equal slopes, so the slope is ${show(m)}.`); }] },
    c: { name: "Using slope and intercept", tip: "Start at the y-intercept (0, b), then use the slope: move right by the run and up by the rise (down if negative).", g: [
      T => { const m = T.nz(-4, 4), b = T.int(-5, 5);
        return mc(`To graph y = ${lin(m, b)}, start at (0, ${show(b)}). Using the slope, which point do you reach next?`, pt(1, b + m), [pt(m, b + 1), pt(1, b - m), pt(-1, b + m)],
          `The slope ${show(m)} means ${m > 0 ? "up" : "down"} ${Math.abs(m)} for every 1 to the right: (0 + 1, ${show(b)} ${m < 0 ? MINUS : "+"} ${Math.abs(m)}) = ${pt(1, b + m)}.`); }] }
  });

  B.add(K("Math", 9, "Linear relations", "Linear models & direct variation"), {
    a: { name: "Direct vs partial variation", tip: "Direct variation: y = kx (the line goes through the origin). Partial variation: y = kx + b with b ≠ 0 (a starting value).", g: [
      T => { const k = T.int(2, 9), b = T.int(0, 1) * T.int(2, 15);
        return tf(`y = ${lin(k, b)} is a direct variation.`, b === 0, b === 0 ? "It has the form y = kx with no constant term, so the line passes through (0, 0)." : `The + ${b} is a starting value, so this is a partial variation, not direct.`); }] },
    b: { name: "The constant of variation", tip: "In y = kx, k = y ÷ x. Once you know k, find any other value.", g: [
      T => { const k = T.int(2, 12), x1 = T.int(2, 9), x2 = T.int(2, 15);
        return num(`y varies directly with x, and y = ${k * x1} when x = ${x1}. Find y when x = ${x2}.`, k * x2, `k = ${k * x1} ÷ ${x1} = ${k}. Then y = ${k} × ${x2} = ${k * x2}.`); }] },
    c: { name: "Linear cost models", tip: "Cost = fixed fee + rate × quantity. The fixed fee is the y-intercept; the rate is the slope.", g: [
      T => { const F = T.int(2, 12) * 5, r = T.int(5, 30), n = T.int(2, 9);
        return num(`A bike rental costs $${F} plus $${r} per hour. What is the cost for ${n} hours, in dollars?`, F + r * n, `C = ${F} + ${r} × ${n} = ${F} + ${r * n} = $${F + r * n}.`, { d: 1 }); },
      T => { const F = T.int(2, 12) * 5, r = T.int(5, 30), n = T.int(2, 9), C = F + r * n;
        return num(`A plumber charges a fixed call-out fee plus $${r} per hour. A ${n}-hour job costs $${C}. What is the fixed fee, in dollars?`, F, `Hourly part: ${r} × ${n} = $${r * n}. Fixed fee = ${C} ${MINUS} ${r * n} = $${F}.`, { d: 3 }); }] }
  });

  // ---------------- Grade 9: Data ----------------
  B.add(K("Math", 9, "Data", "Measures of central tendency"), {
    a: { name: "Mean", tip: "Mean = sum of the values ÷ how many values there are.", g: [
      T => { const xs = Array.from({ length: T.int(5, 7) }, () => T.int(1, 30)), s = xs.reduce((a, b) => a + b, 0), r = round(s / xs.length, 1);
        return num(`Find the mean of: ${xs.join(", ")} (to one decimal place)`, r.a, `Sum = ${s}. There are ${xs.length} values. ${s} ÷ ${xs.length} = ${(s / xs.length).toFixed(2)} ≈ ${r.a}.`, { tol: r.tol, d: 1 }); }] },
    b: { name: "Median & mode", tip: "Median: the middle value once sorted (average the two middle values if there's an even count). Mode: the value that appears most often.", g: [
      T => { const n = T.pick([5, 7, 6]), xs = Array.from({ length: n }, () => T.int(1, 40)), s = xs.slice().sort((a, b) => a - b);
        const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
        return num(`Find the median of: ${xs.join(", ")}`, med, `Sorted: ${s.join(", ")}. ${n % 2 ? `The middle value is ${med}.` : `The two middle values are ${s[n / 2 - 1]} and ${s[n / 2]}; their average is ${med}.`} Forgetting to sort first is a common mistake.`, { tol: 0.001, d: n % 2 ? 2 : 3 }); },
      T => { const m = T.int(1, 20), others = []; while (others.length < 4) { const v = T.int(1, 20); if (v !== m && !others.includes(v)) others.push(v); }
        const xs = T.shuffle([m, m, m, ...others.slice(0, 2), ...others.slice(2)]);
        return num(`Find the mode of: ${xs.join(", ")}`, m, `${m} appears 3 times, more than any other value.`, { d: 1 }); },
      T => { const xs = Array.from({ length: 6 }, () => T.int(1, 50)), mx = Math.max(...xs), mn = Math.min(...xs);
        return num(`Find the range of: ${xs.join(", ")}`, mx - mn, `Range = greatest − least = ${mx} ${MINUS} ${mn} = ${mx - mn}.`, { d: 1 }); }] },
    c: { name: "Choosing a measure", tip: "Outliers pull the mean toward them; the median resists outliers. Use the mode for the most common category.", g: [bank([
      mc("House prices on a street include one mansion worth far more than the rest. Which measure best describes a typical price?", "Median", ["Mean", "Range"], "The mansion is an outlier that drags the mean up. The median isn't affected much by one extreme value."),
      mc("A store wants to know which shoe size to stock most of. Which measure should it use?", "Mode", ["Mean", "Median"], "The mode is the most common value, which is what the store needs."),
      tf("Adding a very large value to a data set changes the mean more than the median.", true, "The mean uses every value's size; the median only depends on the middle position.")])] }
  });

  // ---------------- Grade 9: Geometry & measurement ----------------
  B.add(K("Math", 9, "Geometry & measurement", "Angle relationships & polygons"), {
    a: { name: "Angle relationships", tip: "Supplementary angles add to 180°, complementary to 90°. Opposite angles are equal. The angles in a triangle add to 180°.", g: [
      T => { const a = T.int(15, 165); return num(`Two angles are supplementary. One is ${a}°. What is the other?`, 180 - a, `Supplementary angles add to 180°: 180 ${MINUS} ${a} = ${180 - a}°.`, { unit: "°", d: 1 }); },
      T => { const a = T.int(10, 80); return num(`Two angles are complementary. One is ${a}°. What is the other?`, 90 - a, `Complementary angles add to 90°: 90 ${MINUS} ${a} = ${90 - a}°.`, { unit: "°", d: 1 }); },
      T => { const a = T.int(20, 100), b = T.int(20, 150 - a); return num(`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, 180 - a - b, `Angles in a triangle add to 180°: 180 ${MINUS} ${a} ${MINUS} ${b} = ${180 - a - b}°.`, { unit: "°" }); }] },
    b: { name: "Polygon angle sums", tip: "Interior angles of an n-sided polygon add to (n − 2) × 180°. Exterior angles of any polygon add to 360°.", g: [
      T => { const n = T.int(4, 12); return num(`What is the sum of the interior angles of a ${n}-sided polygon?`, (n - 2) * 180, `(n − 2) × 180° = (${n} ${MINUS} 2) × 180° = ${(n - 2) * 180}°.`, { unit: "°" }); },
      T => { const n = T.pick([5, 6, 8, 9, 10, 12]); return num(`What is the measure of each interior angle of a regular ${n}-sided polygon?`, (n - 2) * 180 / n, `Sum = (${n} ${MINUS} 2) × 180° = ${(n - 2) * 180}°. Each of the ${n} equal angles is ${(n - 2) * 180} ÷ ${n} = ${(n - 2) * 180 / n}°.`, { unit: "°", d: 3 }); },
      T => tf(`The exterior angles of a ${T.int(5, 12)}-sided polygon add to 360°.`, true, "The exterior angles of any convex polygon add to 360°, whatever the number of sides.")] },
    c: { name: "Parallel lines & transversals", tip: "When a line crosses two parallel lines: alternate angles are equal (Z), corresponding angles are equal (F), and co-interior angles add to 180° (C).", g: [
      T => { const a = T.int(35, 145), kind = T.pick(["alternate", "corresponding", "co-interior"]), v = kind === "co-interior" ? 180 - a : a;
        return num(`A transversal crosses two parallel lines. One angle is ${a}°. What is its ${kind} angle?`, v, kind === "co-interior" ? `Co-interior angles add to 180°: 180 ${MINUS} ${a} = ${v}°.` : `${kind[0].toUpperCase() + kind.slice(1)} angles are equal, so it is ${a}°.`, { unit: "°" }); }] }
  });

  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]];
  B.add(K("Math", 9, "Geometry & measurement", "Pythagorean theorem"), {
    a: { name: "Finding the hypotenuse", tip: "c² = a² + b², where c is the hypotenuse (the side opposite the right angle). Square the legs, add, then square-root.", g: [
      T => { const [a, b, c] = T.pick(TRIPLES), k = T.pick([1, 2]);
        return multi(`A right-triangle garden has legs of ${a * k} m and ${b * k} m.`, [{ q: "a) How long is the hypotenuse?", a: c * k, unit: "m", check: `sqrt(${a * k}^2+${b * k}^2)` }, { q: "b) What is the perimeter of the garden?", a: (a + b + c) * k, unit: "m" }],
          `a) c² = ${a * k}² + ${b * k}² = ${c * c * k * k}, so c = ${c * k} m. b) Perimeter = ${a * k} + ${b * k} + ${c * k} = ${(a + b + c) * k} m. Part b needs your answer from part a.`, { d: 3 }); },
      T => { const [a, b, c] = T.pick(TRIPLES), k = T.pick([1, 1, 2, 3]);
        return num(`A right triangle has legs ${a * k} cm and ${b * k} cm. How long is the hypotenuse?`, c * k, `c² = ${a * k}² + ${b * k}² = ${a * a * k * k} + ${b * b * k * k} = ${c * c * k * k}. c = √${c * c * k * k} = ${c * k} cm.`, { unit: "cm", check: `sqrt(${a * k}^2+${b * k}^2)`, d: 1 }); },
      T => { const a = T.int(2, 15), b = T.int(2, 15), r = round(Math.hypot(a, b), 1);
        return num(`A right triangle has legs ${a} m and ${b} m. How long is the hypotenuse, to one decimal place?`, r.a, `c² = ${a * a} + ${b * b} = ${a * a + b * b}. c = √${a * a + b * b} ≈ ${r.a} m.`, { unit: "m", tol: r.tol, check: `sqrt(${a}^2+${b}^2)` }); }] },
    b: { name: "Finding a leg", tip: "To find a leg, subtract: a² = c² − b². The hypotenuse is always the longest side.", g: [
      T => { const [a, b, c] = T.pick(TRIPLES), k = T.pick([1, 2]);
        return num(`A ${c * k} m ladder reaches ${b * k} m up a wall. How far is its base from the wall?`, a * k, `The ladder is the hypotenuse. a² = ${c * k}² ${MINUS} ${b * k}² = ${c * c * k * k} ${MINUS} ${b * b * k * k} = ${a * a * k * k}. a = ${a * k} m. Adding the squares here is a common mistake.`, { unit: "m", check: `sqrt(${c * k}^2-${b * k}^2)`, d: 3 }); }] },
    c: { name: "Is it a right triangle?", tip: "A triangle is right-angled exactly when the two shorter sides satisfy a² + b² = c².", g: [
      T => { const [a, b, c] = T.pick(TRIPLES), right = T.r() < 0.5, cc = right ? c : c + T.pick([-1, 1]);
        return tf(`A triangle with sides ${a}, ${b} and ${cc} is a right triangle.`, right, `${a}² + ${b}² = ${a * a + b * b} and ${cc}² = ${cc * cc}. ${right ? "They are equal, so it is a right triangle." : "They are not equal, so it is not a right triangle."}`); }] }
  });

  B.add(K("Math", 9, "Geometry & measurement", "Perimeter & area of composite shapes"), {
    a: { name: "Basic area & perimeter", tip: "Rectangle: A = lw. Triangle: A = bh ÷ 2. Circle: A = πr², C = 2πr.", g: [
      T => { const b = T.int(3, 20), h = T.int(2, 20); return num(`A triangle has base ${b} cm and height ${h} cm. What is its area?`, B.fmt(b * h / 2, 1), `A = bh ÷ 2 = ${b} × ${h} ÷ 2 = ${B.fmt(b * h / 2, 1)} cm². Forgetting to halve is a common mistake.`, { unit: "cm²", tol: 0.01, d: 1 }); },
      T => { const r = T.int(2, 15), v = round(Math.PI * r * r, 1); return num(`What is the area of a circle with radius ${r} cm, to one decimal place?`, v.a, `A = πr² = π × ${r}² = π × ${r * r} ≈ ${v.a} cm².`, { unit: "cm²", tol: v.tol, check: `pi*${r}^2` }); },
      T => { const d = T.int(2, 30), v = round(Math.PI * d, 1); return num(`What is the circumference of a circle with diameter ${d} m, to one decimal place?`, v.a, `C = πd = π × ${d} ≈ ${v.a} m.`, { unit: "m", tol: v.tol, check: `pi*${d}` }); }] },
    b: { name: "Composite shapes", tip: "Split the shape into simple parts, find each area, then add (or subtract a cut-out).", g: [
      T => { const L = T.int(8, 20), W = T.int(6, 15), l = T.int(2, L - 3), w = T.int(2, W - 3);
        return num(`An L-shaped room is a ${L} m by ${W} m rectangle with a ${l} m by ${w} m corner removed. What is its area?`, L * W - l * w, `Big rectangle: ${L} × ${W} = ${L * W} m². Cut-out: ${l} × ${w} = ${l * w} m². Area = ${L * W} ${MINUS} ${l * w} = ${L * W - l * w} m².`, { unit: "m²" }); },
      T => { const l = T.int(6, 20), w = T.pick([2, 4, 6, 8, 10]), v = round(l * w + Math.PI * (w / 2) * (w / 2) / 2, 1);
        return num(`A shape is a ${l} cm by ${w} cm rectangle with a semicircle on one ${w} cm end. What is its area, to one decimal place?`, v.a, `Rectangle: ${l} × ${w} = ${l * w}. Semicircle radius ${w / 2}: π × ${w / 2}² ÷ 2 ≈ ${(Math.PI * w * w / 8).toFixed(2)}. Total ≈ ${v.a} cm².`, { unit: "cm²", tol: v.tol, check: `${l}*${w}+pi*(${w}/2)^2/2`, d: 3 }); }] }
  });

  B.add(K("Math", 9, "Geometry & measurement", "Surface area & volume"), {
    a: { name: "Prisms", tip: "Rectangular prism: V = lwh. Surface area = 2(lw + lh + wh), the total area of all six faces.", g: [
      T => { const l = T.int(2, 12), w = T.int(2, 10), h = T.int(2, 10); return num(`What is the volume of a ${l} cm × ${w} cm × ${h} cm box?`, l * w * h, `V = lwh = ${l} × ${w} × ${h} = ${l * w * h} cm³.`, { unit: "cm³", d: 1 }); },
      T => { const l = T.int(2, 12), w = T.int(2, 10), h = T.int(2, 10), sa = 2 * (l * w + l * h + w * h);
        return num(`What is the surface area of a ${l} cm × ${w} cm × ${h} cm box?`, sa, `SA = 2(lw + lh + wh) = 2(${l * w} + ${l * h} + ${w * h}) = ${sa} cm².`, { unit: "cm²" }); }] },
    b: { name: "Cylinders & cones", tip: "Cylinder: V = πr²h. Cone: V = πr²h ÷ 3 (one third of the matching cylinder).", g: [
      T => { const r = T.int(2, 10), h = T.int(3, 20), v = round(Math.PI * r * r * h, 1); return num(`What is the volume of a cylinder with radius ${r} cm and height ${h} cm, to one decimal place?`, v.a, `V = πr²h = π × ${r * r} × ${h} ≈ ${v.a} cm³.`, { unit: "cm³", tol: v.tol, check: `pi*${r}^2*${h}` }); },
      T => { const r = T.int(2, 10), h = T.int(3, 20), v = round(Math.PI * r * r * h / 3, 1); return num(`What is the volume of a cone with radius ${r} cm and height ${h} cm, to one decimal place?`, v.a, `V = πr²h ÷ 3 = π × ${r * r} × ${h} ÷ 3 ≈ ${v.a} cm³.`, { unit: "cm³", tol: v.tol, check: `pi*${r}^2*${h}/3`, d: 3 }); },
      T => tf("Doubling the radius of a cylinder (keeping the height the same) doubles its volume.", false, "Volume uses r², so doubling r multiplies the volume by 2² = 4.")] }
  });

  B.add(K("Math", 9, "Geometry & measurement", "Optimization of shapes"), {
    a: { name: "Maximum area", tip: "For a fixed perimeter, the rectangle with the largest area is a square.", g: [
      T => { const s = T.int(3, 25), P = 4 * s; return num(`You have ${P} m of fencing for a rectangular pen. What is the largest area you can enclose?`, s * s, `The best rectangle is a square with side ${P} ÷ 4 = ${s} m. Area = ${s}² = ${s * s} m².`, { unit: "m²", d: 2 }); },
      T => { const s = T.int(3, 20); return num(`A rectangle must have an area of ${s * s} m². What is the smallest possible perimeter?`, 4 * s, `The smallest perimeter for a fixed area is a square: side √${s * s} = ${s} m, so P = 4 × ${s} = ${4 * s} m.`, { unit: "m", d: 3 }); }] },
    b: { name: "Optimization facts", tip: "Squares and cubes are the optimal rectangles and boxes. Against a wall (3 sides fenced), the best length is twice the width.", g: [bank([
      tf("Of all rectangles with perimeter 40 m, a 10 m by 10 m square has the largest area.", true, "100 m² beats any other choice, such as 12 × 8 = 96 m²."),
      tf("A long, thin rectangle uses the least fencing for a given area.", false, "Thin rectangles need more fencing. A square uses the least."),
      tf("For a rectangular box with a fixed volume, a cube has the smallest surface area.", true, "Just as the square is optimal in 2-D, the cube is optimal in 3-D.")])] }
  });

  // ---------------- Grade 9: Financial literacy ----------------
  B.add(K("Math", 9, "Financial literacy", "Budgeting"), {
    a: { name: "Income & expenses", tip: "What's left = income − total expenses. Percent of income = expense ÷ income × 100.", g: [
      T => { const inc = T.int(8, 30) * 100, rent = T.int(2, 6) * 100, food = T.int(15, 50) * 10, other = T.int(5, 30) * 10;
        return num(`Monthly income: $${inc}. Expenses: rent $${rent}, food $${food}, other $${other}. How much is left, in dollars?`, inc - rent - food - other, `Total expenses = ${rent} + ${food} + ${other} = $${rent + food + other}. Left = ${inc} ${MINUS} ${rent + food + other} = $${inc - rent - food - other}.`, { d: 1 }); },
      T => { const inc = T.int(10, 40) * 100, ex = T.int(2, 8) * 50, r = round(ex / inc * 100, 1);
        return num(`You earn $${inc} a month and spend $${ex} on transit. What percent of your income is that, to one decimal place?`, r.a, `${ex} ÷ ${inc} × 100 ≈ ${r.a}%.`, { unit: "%", tol: r.tol }); }] },
    b: { name: "Saving goals", tip: "Months needed = goal ÷ amount saved per month, rounded up to a whole month.", g: [
      T => { const s = T.int(3, 20) * 10, goal = T.int(4, 30) * 50, m = Math.ceil(goal / s);
        return num(`You save $${s} a month. How many months until you have at least $${goal}?`, m, `${goal} ÷ ${s} = ${(goal / s).toFixed(2)}. You need whole months, so round up: ${m} months.`, { d: 2 }); }] }
  });

  B.add(K("Math", 9, "Financial literacy", "Simple & compound interest"), {
    a: { name: "Simple interest", tip: "I = Prt: principal × annual rate (as a decimal) × time in years.", g: [
      T => { const P = T.int(5, 50) * 100, r = T.pick([2, 3, 4, 5, 6, 8]), t = T.int(1, 6), I = P * r / 100 * t;
        return num(`How much simple interest does $${P} earn at ${r}% per year for ${t} years, in dollars?`, I.toFixed(2), `I = Prt = ${P} × ${r / 100} × ${t} = $${I.toFixed(2)}.`, { tol: 0.011, d: 1 }); }] },
    b: { name: "Compound interest", tip: "A = P(1 + i)ⁿ: interest is added each period and then earns interest itself.", g: [
      T => { const P = T.int(5, 30) * 100, r = T.pick([3, 4, 5, 6]), t = T.int(2, 6), A = P * Math.pow(1 + r / 100, t);
        return multi(`$${P} is invested at ${r}% per year, compounded annually, for ${t} years.`, [{ q: "a) What is it worth at the end, in dollars?", a: A.toFixed(2), tol: 0.02, check: `${P}*(1+${r}/100)^${t}` }, { q: "b) How much interest did it earn, in dollars?", a: (A - P).toFixed(2), tol: 0.02, check: `${P}*(1+${r}/100)^${t}-${P}` }],
          `a) A = ${P}(1 + ${r / 100})${sup(t)} ≈ $${A.toFixed(2)}. b) Interest = A − P = ${A.toFixed(2)} − ${P} ≈ $${(A - P).toFixed(2)}.`, { d: 3 }); },
      T => { const P = T.int(5, 50) * 100, r = T.pick([2, 3, 4, 5, 6, 8]), t = T.int(2, 10), A = P * Math.pow(1 + r / 100, t);
        return num(`$${P} is invested at ${r}% per year, compounded annually. What is it worth after ${t} years, in dollars?`, A.toFixed(2), `A = ${P}(1 + ${r / 100})${sup(t)} = ${P} × ${(1 + r / 100).toFixed(2)}${sup(t)} ≈ $${A.toFixed(2)}.`, { tol: 0.02, check: `${P}*(1+${r}/100)^${t}`, d: 3 }); },
      T => tf(`At the same rate, compound interest earns more than simple interest over ${T.int(2, 10)} years.`, true, "With compounding, earlier interest also earns interest, so the total grows faster after the first year.")] }
  });

  B.add(K("Math", 9, "Financial literacy", "Appreciation & depreciation"), {
    a: { name: "Depreciation", tip: "Losing r% per year: value = P(1 − r)ⁿ. Each year you keep (100 − r)% of the previous value.", g: [
      T => { const P = T.int(10, 40) * 1000, r = T.pick([10, 12, 15, 20, 25]), t = T.int(2, 6), V = P * Math.pow(1 - r / 100, t);
        return num(`A $${P} car loses ${r}% of its value each year. What is it worth after ${t} years, in dollars?`, V.toFixed(2), `V = ${P}(1 ${MINUS} ${r / 100})${sup(t)} = ${P} × ${(1 - r / 100).toFixed(2)}${sup(t)} ≈ $${V.toFixed(2)}.`, { tol: 0.02, check: `${P}*(1-${r}/100)^${t}` }); }] },
    b: { name: "Appreciation", tip: "Gaining r% per year: value = P(1 + r)ⁿ.", g: [
      T => { const P = T.int(2, 9) * 100000, r = T.pick([2, 3, 4, 5]), t = T.int(2, 10), V = P * Math.pow(1 + r / 100, t);
        return num(`A $${P} home gains ${r}% in value per year. What is it worth after ${t} years, to the nearest dollar?`, Math.round(V), `V = ${P}(1 + ${r / 100})${sup(t)} ≈ $${Math.round(V)}.`, { tol: 1.01, check: `${P}*(1+${r}/100)^${t}` }); },
      T => tf("If something loses 10% of its value each year, it is worth nothing after 10 years.", false, "Each year it keeps 90% of the previous value, so after 10 years it keeps 0.9¹⁰ ≈ 35% of its original value.")] }
  });

  B.add(K("Math", 9, "Financial literacy", "Comparing financial options"), {
    a: { name: "Comparing plans", tip: "Write each option as a cost equation, then compare the totals for the amount you'll actually use.", g: [
      T => { const fa = T.int(10, 30), ra = T.int(3, 10), fb = fa + ra * T.int(2, 8), g = T.int(1, 10), ca = fa + ra * g;
        if (ca === fb) return null;
        return mc(`Plan A: $${fa}/month plus $${ra} per GB. Plan B: $${fb}/month unlimited. You use ${g} GB. Which is cheaper?`, ca < fb ? "Plan A" : "Plan B", [ca < fb ? "Plan B" : "Plan A", "They cost the same"],
          `Plan A: ${fa} + ${ra} × ${g} = $${ca}. Plan B: $${fb}. ${ca < fb ? "A" : "B"} is cheaper.`); },
      T => { const fa = T.int(10, 30), ra = T.int(3, 10), k = T.int(2, 8), fb = fa + ra * k;
        return num(`Plan A: $${fa}/month plus $${ra} per GB. Plan B: $${fb}/month unlimited. At how many GB do they cost the same?`, k, `Set ${fa} + ${ra}g = ${fb}. ${ra}g = ${fb - fa}, so g = ${k} GB.`, { unit: "GB", d: 3 }); }] }
  });

  // ---------------- Grade 10 (MPM2D) ----------------
  function sys(T) { const x = T.int(-5, 5), y = T.int(-5, 5); let m1 = T.nz(-3, 3), m2 = T.nz(-3, 3); if (m1 === m2) m2 = -m1 || 2; return { x, y, m1, m2, b1: y - m1 * x, b2: y - m2 * x }; }
  B.add(K("Math", 10, "Linear systems", "Solving systems by graphing"), {
    a: { name: "Number of solutions", tip: "Different slopes: one solution (they cross). Same slope, different intercepts: no solution (parallel). Same line: infinitely many.", g: [
      T => { const m = T.nz(-4, 4), b = T.int(-5, 5), kind = T.pick(["one", "none", "inf"]), m2 = kind === "one" ? m + T.pick([1, 2, -1]) : m, b2 = kind === "none" ? b + T.nz(-4, 4) : b;
        const second = kind === "inf" ? `${2 * -m}x + 2y = ${2 * b}` : `y = ${lin(m2, b2)}`;
        const ans = { one: "Exactly one", none: "No solution", inf: "Infinitely many" };
        return mc(`How many solutions does this system have? y = ${lin(m, b)} and ${second}`, ans[kind], Object.values(ans).filter(x => x !== ans[kind]),
          kind === "one" ? "The slopes are different, so the lines cross exactly once." : kind === "none" ? "Same slope, different y-intercepts: parallel lines never meet." : "Divide the second equation by 2 and rearrange: it is the same line, so every point is a solution.", { d: kind === "inf" ? 3 : 2 }); }] },
    b: { name: "Checking a solution", tip: "A point solves a system only if it satisfies both equations.", g: [
      T => { const s = sys(T), good = T.r() < 0.5, x = s.x, y = good ? s.y : s.y + T.nz(-2, 2);
        return tf(`${pt(x, y)} is the solution of y = ${lin(s.m1, s.b1)} and y = ${lin(s.m2, s.b2)}.`, good, `Substitute x = ${show(x)}: the first gives y = ${show(s.m1 * x + s.b1)}, the second gives y = ${show(s.m2 * x + s.b2)}. ${good ? "Both equal " + show(y) + ", so it is the solution." : "The point's y is " + show(y) + ", which doesn't match, so it isn't."}`); }] }
  });

  B.add(K("Math", 10, "Linear systems", "Substitution"), {
    a: { name: "Substituting an expression", tip: "If y = …, replace y in the other equation, solve for x, then substitute back to find y.", g: [
      T => { const s = sys(T);
        return num(`Solve by substitution: y = ${lin(s.m1, s.b1)} and y = ${lin(s.m2, s.b2)}. What is x?`, s.x, `Set them equal: ${lin(s.m1, s.b1)} = ${lin(s.m2, s.b2)}. Then ${lin(s.m1 - s.m2, 0)} = ${show(s.b2 - s.b1)}, so x = ${show(s.x)}.`); },
      T => { const s = sys(T), a = T.int(1, 4), b = T.nz(-3, 3), c = a * s.x + b * s.y;
        return num(`Solve by substitution: y = ${lin(s.m1, s.b1)} and ${poly([[a, "x"], [b, "y"]])} = ${show(c)}. What is y?`, s.y, `Substitute: ${a === 1 ? "" : a}x + ${p(b)}(${lin(s.m1, s.b1)}) = ${show(c)}. Solving gives x = ${show(s.x)}, then y = ${show(s.m1)}${p(s.x)} ${s.b1 < 0 ? MINUS : "+"} ${Math.abs(s.b1)} = ${show(s.y)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 10, "Linear systems", "Elimination"), {
    a: { name: "Eliminating a variable", tip: "Make the coefficients of one variable opposites (multiply an equation if needed), add the equations, then solve.", g: [
      T => { const x = T.int(-6, 6), y = T.int(-6, 6), b = T.nz(1, 4), a1 = T.nz(-4, 4), a2 = T.nz(-4, 4); if (a1 === -a2) return null;
        const c1 = a1 * x + b * y, c2 = a2 * x - b * y;
        return num(`Solve by elimination: ${poly([[a1, "x"], [b, "y"]])} = ${show(c1)} and ${poly([[a2, "x"], [-b, "y"]])} = ${show(c2)}. What is x?`, x, `Add the equations: the y-terms cancel. ${lin(a1 + a2, 0)} = ${show(c1 + c2)}, so x = ${show(x)}.`); },
      T => { const x = T.int(-6, 6), y = T.int(-6, 6), a = T.nz(1, 4), b1 = T.nz(-4, 4), b2 = T.nz(-4, 4); if (b1 === b2) return null;
        const c1 = a * x + b1 * y, c2 = a * x + b2 * y;
        return num(`Solve by elimination: ${poly([[a, "x"], [b1, "y"]])} = ${show(c1)} and ${poly([[a, "x"], [b2, "y"]])} = ${show(c2)}. What is y?`, y, `Subtract the second equation from the first: the x-terms cancel. ${lin(b1 - b2, 0, "y")} = ${show(c1 - c2)}, so y = ${show(y)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 10, "Linear systems", "Linear systems word problems"), {
    a: { name: "Setting up two equations", tip: "Define two variables, write one equation for each fact (a count and a value), then solve.", g: [
      T => { const pa = T.int(8, 15), ps = T.int(3, pa - 2), a = T.int(20, 120), st = T.int(20, 120);
        return multi(`A play sold ${a + st} tickets and collected $${pa * a + ps * st}. Adult tickets cost $${pa} and student tickets $${ps}.`, [{ q: "a) How many adult tickets were sold?", a }, { q: "b) How many student tickets were sold?", a: st }],
          `Let a = adults, s = students. a + s = ${a + st} and ${pa}a + ${ps}s = ${pa * a + ps * st}. Substituting s = ${a + st} − a gives ${pa - ps}a = ${(pa - ps) * a}, so a = ${a} and s = ${st}.`, { d: 3 }); },
      T => { const pa = T.int(8, 15), ps = T.int(3, pa - 2), a = T.int(20, 120), s = T.int(20, 120);
        return num(`A play sold ${a + s} tickets for $${pa * a + ps * s}. Adults paid $${pa} and students $${ps}. How many adult tickets were sold?`, a, `a + s = ${a + s} and ${pa}a + ${ps}s = ${pa * a + ps * s}. Substitute s = ${a + s} − a: ${pa}a + ${ps}(${a + s} − a) = ${pa * a + ps * s}, so ${pa - ps}a = ${(pa - ps) * a} and a = ${a}.`, { d: 3 }); },
      T => { const x = T.int(5, 40), y = T.int(1, x - 1);
        return num(`Two numbers add to ${x + y} and differ by ${x - y}. What is the larger number?`, x, `x + y = ${x + y} and x − y = ${x - y}. Adding: 2x = ${2 * x}, so x = ${x}.`, { d: 2 }); }] }
  });

  B.add(K("Math", 10, "Analytic geometry", "Midpoint & length of a line segment"), {
    a: { name: "Midpoint", tip: "Midpoint = ((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2): average the x's and average the y's.", g: [
      T => { const x1 = T.int(-8, 8), y1 = T.int(-8, 8), x2 = x1 + 2 * T.int(-5, 5), y2 = y1 + 2 * T.nz(-5, 5), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return mc(`What is the midpoint of ${pt(x1, y1)} and ${pt(x2, y2)}?`, pt(mx, my), [pt((x2 - x1) / 2, (y2 - y1) / 2), pt(my, mx), pt(x1 + x2, y1 + y2)],
          `Average each coordinate: x = (${show(x1)} + ${p(x2)}) ÷ 2 = ${show(mx)}, y = (${show(y1)} + ${p(y2)}) ÷ 2 = ${show(my)}.`, { d: 1 }); }] },
    b: { name: "Length of a segment", tip: "Length = √((x₂ − x₁)² + (y₂ − y₁)²): it's the Pythagorean theorem on the grid.", g: [
      T => { const [a, b, c] = T.pick(TRIPLES.slice(0, 5)), x1 = T.int(-6, 6), y1 = T.int(-6, 6), sx = T.pick([1, -1]), sy = T.pick([1, -1]);
        return num(`How long is the segment from ${pt(x1, y1)} to ${pt(x1 + sx * a, y1 + sy * b)}?`, c, `Δx = ${show(sx * a)}, Δy = ${show(sy * b)}. Length = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`, { check: `sqrt(${a}^2+${b}^2)` }); },
      T => { const x1 = T.int(-6, 6), y1 = T.int(-6, 6), dx = T.nz(-7, 7), dy = T.nz(-7, 7), r = round(Math.hypot(dx, dy), 1);
        return num(`How long is the segment from ${pt(x1, y1)} to ${pt(x1 + dx, y1 + dy)}, to one decimal place?`, r.a, `Δx = ${show(dx)}, Δy = ${show(dy)}. Length = √(${dx * dx} + ${dy * dy}) = √${dx * dx + dy * dy} ≈ ${r.a}.`, { tol: r.tol, check: `sqrt(${dx * dx}+${dy * dy})`, d: 3 }); }] }
  });

  B.add(K("Math", 10, "Analytic geometry", "Equations of circles"), {
    a: { name: "x² + y² = r²", tip: "A circle centred at the origin with radius r has equation x² + y² = r². The right side is r², not r.", g: [
      T => { const r = T.int(2, 15); return num(`What is the radius of the circle x² + y² = ${r * r}?`, r, `r² = ${r * r}, so r = √${r * r} = ${r}.`, { d: 1 }); },
      T => { const r = T.int(2, 12); return mc(`Which is the equation of a circle centred at (0, 0) with radius ${r}?`, `x² + y² = ${r * r}`, [`x² + y² = ${r}`, `x² + y² = ${2 * r}`, `x + y = ${r}`], `x² + y² = r² = ${r}² = ${r * r}.`); }] },
    b: { name: "Points and circles", tip: "Substitute the point into x² + y²: equal to r² means on the circle, less means inside, more means outside.", g: [
      T => { const [a, b, c] = T.pick(TRIPLES.slice(0, 5)), k = T.pick([-1, 0, 1]), r2 = c * c + k * T.int(1, 6), sx = T.pick([1, -1]), sy = T.pick([1, -1]);
        const ans = k === 0 ? "On the circle" : c * c < r2 ? "Inside" : "Outside";
        return mc(`Is the point ${pt(sx * a, sy * b)} inside, on, or outside the circle x² + y² = ${r2}?`, ans, ["On the circle", "Inside", "Outside"].filter(x => x !== ans),
          `${show(sx * a)}² + ${p(sy * b)}² = ${c * c}. Compared with ${r2}: ${c * c === r2 ? "equal, so it's on the circle" : c * c < r2 ? "smaller, so it's inside" : "bigger, so it's outside"}.`); }] }
  });

  B.add(K("Math", 10, "Analytic geometry", "Classifying triangles & quadrilaterals on a grid"), {
    a: { name: "Classifying triangles", tip: "Find the side lengths with the distance formula. Two equal sides: isosceles. a² + b² = c²: right. All different and not right: scalene.", g: [
      T => { const kind = T.pick(["iso", "right", "scalene"]); let P;
        if (kind === "iso") { const a = T.int(1, 5), h = T.int(1, 7); if (a === h) return null; const x = T.int(-3, 3), y = T.int(-3, 3); P = [[x - a, y], [x + a, y], [x, y + h]]; }
        else if (kind === "right") { const a = T.int(2, 6), b = T.int(2, 6); if (a === b) return null; const x = T.int(-3, 3), y = T.int(-3, 3); P = [[x, y], [x + a, y], [x, y + b]]; }
        else P = [[0, 0], [T.int(3, 7), 0], [T.int(1, 6), T.int(2, 6)]];
        const d2 = (A, Bp) => (A[0] - Bp[0]) ** 2 + (A[1] - Bp[1]) ** 2, s = [d2(P[0], P[1]), d2(P[1], P[2]), d2(P[0], P[2])].sort((a, b) => a - b);
        const isIso = s[0] === s[1] || s[1] === s[2], isRight = s[0] + s[1] === s[2];
        if ((kind === "scalene" && (isIso || isRight)) || (kind === "iso" && isRight) || (kind === "right" && isIso)) return null;
        const ans = { iso: "Isosceles", right: "Right-angled", scalene: "Scalene (no right angle)" }[kind];
        return mc(`Classify the triangle with vertices ${P.map(q => pt(q[0], q[1])).join(", ")}.`, ans, ["Isosceles", "Right-angled", "Scalene (no right angle)", "Equilateral"].filter(x => x !== ans),
          `Squared side lengths: ${s.join(", ")}. ${isIso ? "Two are equal, so it's isosceles." : isRight ? `${s[0]} + ${s[1]} = ${s[2]}, so it's right-angled.` : "All different and the two smaller don't add to the largest, so it's scalene with no right angle."}`, { d: 3 }); }] },
    b: { name: "Using slopes", tip: "Equal slopes: parallel sides. Slopes that are negative reciprocals (product −1): perpendicular sides.", g: [
      T => { const m = T.nz(-4, 4), kind = T.pick(["Parallel", "Perpendicular", "Neither"]);
        const k = T.pick([1, 2]); if (kind === "Neither" && m * (m + k) === -1) return null;
        const other = kind === "Parallel" ? show(m) : kind === "Perpendicular" ? frac(-1, m) : show(m + k);
        return mc(`One side of a quadrilateral has slope ${show(m)} and another has slope ${other}. These sides are:`, kind, ["Parallel", "Perpendicular", "Neither"].filter(x => x !== kind),
          kind === "Parallel" ? "Equal slopes mean the sides are parallel." : kind === "Perpendicular" ? `${show(m)} × ${other} = −1. Negative reciprocal slopes mean the sides are perpendicular.` : "The slopes are neither equal nor negative reciprocals, so the sides are neither parallel nor perpendicular."); }] }
  });

  B.add(K("Math", 10, "Analytic geometry", "Verifying geometric properties"), {
    a: { name: "Properties of quadrilaterals", tip: "Parallelogram diagonals bisect each other. Rectangle diagonals are equal. Rhombus diagonals are perpendicular.", g: [bank([
      tf("The diagonals of a rectangle are equal in length.", true, "Both diagonals are hypotenuses of congruent right triangles, so they are equal."),
      tf("The diagonals of every parallelogram are equal in length.", false, "Only rectangles (including squares) have equal diagonals. A slanted parallelogram's are different lengths."),
      tf("The diagonals of a parallelogram bisect each other.", true, "Each diagonal cuts the other at its midpoint. You can check by showing both diagonals have the same midpoint."),
      tf("The diagonals of a rhombus are perpendicular.", true, "Their slopes are negative reciprocals, so they meet at 90°."),
      mc("To show a quadrilateral is a parallelogram on a grid, what is enough?", "Both pairs of opposite sides have equal slopes", ["One pair of sides is the same length", "The diagonals are equal", "All four angles are equal"], "Equal slopes for both pairs of opposite sides means both pairs are parallel, which is the definition of a parallelogram.")])] },
    b: { name: "Midsegments", tip: "The segment joining the midpoints of two sides of a triangle is parallel to the third side and half its length.", g: [
      T => { const L = T.int(4, 30); return num(`In a triangle, the third side is ${L} cm. How long is the midsegment joining the midpoints of the other two sides?`, B.fmt(L / 2, 1), `A midsegment is half the length of the third side: ${L} ÷ 2 = ${B.fmt(L / 2, 1)} cm.`, { unit: "cm", tol: 0.01 }); },
      T => tf("A triangle's midsegment is parallel to the third side.", true, "The midsegment theorem: it is parallel to the third side and half as long.")] }
  });

  const pf = (m, n) => `${paren("x", m)}${paren("x", n)}`;
  B.add(K("Math", 10, "Quadratics", "Expanding binomials"), {
    a: { name: "Multiplying two binomials", tip: "Multiply every term in the first bracket by every term in the second (FOIL), then collect like terms: (x + 2)(x + 5) = x² + 7x + 10.", g: [
      T => { const a = T.nz(-8, 8), b = T.nz(-8, 8); if (a === -b) return null;
        return mc(`Expand: ${pf(a, b)}`, poly([[1, "x²"], [a + b, "x"], [a * b, ""]]), [poly([[1, "x²"], [a * b, ""]]), poly([[1, "x²"], [a * b, "x"], [a + b, ""]]), poly([[1, "x²"], [a + b, "x"], [-a * b, ""]])],
          `x·x = x², outer + inner = ${show(b)}x + ${p(a)}x = ${show(a + b)}x, last = ${show(a)} × ${p(b)} = ${show(a * b)}.`); },
      T => { const a = T.int(2, 5), b = T.nz(-7, 7), c = T.int(1, 4), d = T.nz(-7, 7);
        return num(`Expand (${lin(a, b)})(${lin(c, d)}). What is the coefficient of x?`, a * d + b * c, `Outer + inner: ${show(a)} × ${p(d)} + ${show(b)} × ${c} = ${show(a * d)} + ${p(b * c)} = ${show(a * d + b * c)}.`, { d: 3 }); }] },
    b: { name: "Squaring a binomial", tip: "(x + a)² = x² + 2ax + a². Don't forget the middle term.", g: [
      T => { const a = T.nz(-9, 9);
        return mc(`Expand: ${paren("x", a)}²`, poly([[1, "x²"], [2 * a, "x"], [a * a, ""]]), [poly([[1, "x²"], [a * a, ""]]), poly([[1, "x²"], [a, "x"], [a * a, ""]]), poly([[1, "x²"], [2 * a, "x"], [2 * a, ""]])],
          `${paren("x", a)}² = ${paren("x", a)}${paren("x", a)} = x² + ${show(2 * a)}x + ${a * a}. Writing x² + ${a * a} misses the middle term.`); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Common factoring"), {
    a: { name: "Greatest common factor", tip: "The GCF is the largest number and the highest power of each variable that divides every term.", g: [
      T => { const g = T.int(2, 9), a = T.int(1, 6), b = T.int(1, 6); if (gcd(a, b) !== 1) return null;
        return mc(`What is the greatest common factor of ${g * a}x² and ${g * b}x?`, `${g}x`, [`${g}`, `${g}x²`, "x"], `The largest number dividing ${g * a} and ${g * b} is ${g}; the highest power of x in both is x¹. GCF = ${g}x.`); },
      T => { const g = T.int(2, 9), a = T.int(1, 6), b = T.nz(-6, 6); if (gcd(a, b) !== 1) return null;
        return mc(`Factor fully: ${poly([[g * a, "x²"], [g * b, "x"]])}`, `${g}x(${lin(a, b)})`, [`${g}(${poly([[a, "x²"], [b, "x"]])})`, `${g}x(${lin(a, g * b)})`, `x(${lin(a, b)})`],
          `Take out the GCF ${g}x: ${g * a}x² ÷ ${g}x = ${a === 1 ? "" : a}x and ${show(g * b)}x ÷ ${g}x = ${show(b)}. The first option is only partly factored.`); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Factoring trinomials"), {
    a: { name: "x² + bx + c", tip: "Find two numbers that multiply to c and add to b: x² + 7x + 12 = (x + 3)(x + 4) because 3 × 4 = 12 and 3 + 4 = 7.", g: [
      T => { let m = T.nz(-8, 8), n = T.nz(-8, 8); if (m === n || m === -n) return null; if (m > n) [m, n] = [n, m];
        return mc(`Factor: ${poly([[1, "x²"], [m + n, "x"], [m * n, ""]])}`, pf(m, n), [pf(-m, -n), pf(m, -n), pf(-m, n)],
          `Find two numbers that multiply to ${show(m * n)} and add to ${show(m + n)}: ${show(m)} and ${show(n)}. So ${pf(m, n)}.`); }] },
    b: { name: "With a common factor first", tip: "Always take out a common factor first: 2x² + 10x + 12 = 2(x² + 5x + 6) = 2(x + 2)(x + 3).", g: [
      T => { const k = T.int(2, 4); let m = T.nz(-6, 6), n = T.nz(-6, 6); if (m === n || m === -n) return null; if (m > n) [m, n] = [n, m];
        return mc(`Factor fully: ${poly([[k, "x²"], [k * (m + n), "x"], [k * m * n, ""]])}`, `${k}${pf(m, n)}`, [pf(m, n), `${k}${pf(-m, -n)}`, `${k}${pf(k * m, n)}`],
          `Take out ${k}: ${k}(${poly([[1, "x²"], [m + n, "x"], [m * n, ""]])}). Then factor the trinomial: ${k}${pf(m, n)}.`, { d: 3 }); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Special products & difference of squares"), {
    a: { name: "Difference of squares", tip: "a² − b² = (a − b)(a + b). A sum of squares like x² + 9 can't be factored over the integers.", g: [
      T => { const a = T.int(1, 12);
        return mc(`Factor: x² ${MINUS} ${a * a}`, `${paren("x", -a)}${paren("x", a)}`, [`${paren("x", -a)}²`, `${paren("x", a)}²`, "It can't be factored"], `x² − ${a * a} = x² − ${a}², a difference of squares: ${paren("x", -a)}${paren("x", a)}.`); },
      T => { const a = T.int(2, 9);
        return mc(`Factor: x² + ${a * a}`, "It can't be factored over the integers", [`${paren("x", a)}²`, `${paren("x", -a)}${paren("x", a)}`], `A sum of squares doesn't factor. (x + ${a})² gives x² + ${2 * a}x + ${a * a}, and (x − ${a})(x + ${a}) gives x² − ${a * a}.`, { d: 3 }); }] },
    b: { name: "Perfect square trinomials", tip: "x² + 2ax + a² = (x + a)². Check: is the first term a square, the last a square, and the middle twice their product?", g: [
      T => { const a = T.nz(-9, 9);
        return mc(`Factor: ${poly([[1, "x²"], [2 * a, "x"], [a * a, ""]])}`, `${paren("x", a)}²`, [`${paren("x", -a)}²`, `${paren("x", a)}${paren("x", -a)}`, `${paren("x", 2 * a)}²`], `${a * a} = ${Math.abs(a)}² and ${show(2 * a)} = 2 × ${show(a)}, so it is ${paren("x", a)}².`); }] }
  });

  const vf = (a, h, k) => `y = ${a === 1 ? "" : a === -1 ? MINUS : show(a)}${paren("x", -h)}²${k ? ` ${k < 0 ? MINUS : "+"} ${Math.abs(k)}` : ""}`;
  B.add(K("Math", 10, "Quadratics", "Graphing quadratics & vertex form"), {
    a: { name: "Vertex & axis of symmetry", tip: "In y = a(x − h)² + k, the vertex is (h, k) and the axis of symmetry is x = h. Watch the sign: (x − 3) means h = 3.", g: [
      T => { const hs = T.shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3), ks = hs.map(() => T.int(-6, 6)), as = hs.map(() => T.pick([1, -1, 2]));
        return match("Match each parabola to its vertex.", hs.map((h, i) => [vf(as[i], h, ks[i]), pt(h, ks[i])]), "In y = a(x − h)² + k the vertex is (h, k). Watch the sign inside the brackets.", { d: 2 }); },
      T => { const a = T.pick([1, -1, 2, -2, 3]), h = T.nz(-6, 6), k = T.int(-8, 8); if (h === k || h === -k) return null;
        return mc(`What is the vertex of ${vf(a, h, k)}?`, pt(h, k), [pt(-h, k), pt(h, -k), pt(k, h)], `Vertex form y = a(x − h)² + k has vertex (h, k). Here ${paren("x", -h)} means h = ${show(h)}, so the vertex is ${pt(h, k)}.`); },
      T => { const a = T.pick([1, -1, 2, -3]), h = T.nz(-6, 6), k = T.int(-8, 8);
        return num(`What is the axis of symmetry of ${vf(a, h, k)}? Enter the x-value.`, h, `The axis of symmetry passes through the vertex: x = ${show(h)}.`); }] },
    b: { name: "Direction & max/min", tip: "a > 0: opens up, so k is the minimum. a < 0: opens down, so k is the maximum.", g: [
      T => { const a = T.pick([1, -1, 2, -2, 3, -3]), h = T.int(-5, 5), k = T.int(-9, 9);
        return mc(`For ${vf(a, h, k)}, which is true?`, a > 0 ? `It opens up with a minimum value of ${show(k)}` : `It opens down with a maximum value of ${show(k)}`,
          [a > 0 ? `It opens down with a maximum value of ${show(k)}` : `It opens up with a minimum value of ${show(k)}`, a > 0 ? `It opens up with a minimum value of ${show(h)}` : `It opens down with a maximum value of ${show(h)}`],
          `a = ${show(a)} is ${a > 0 ? "positive, so the parabola opens up and the vertex is the lowest point" : "negative, so it opens down and the vertex is the highest point"}: the ${a > 0 ? "minimum" : "maximum"} is y = ${show(k)}.`); }] },
    c: { name: "Zeros from factored form", tip: "y = a(x − r)(x − s) has zeros at x = r and x = s. The vertex is halfway between them.", g: [
      T => { const r = T.int(-6, 6), s = r + 2 * T.int(1, 5);
        return num(`y = ${pf(-r, -s)} has zeros at x = ${show(r)} and x = ${show(s)}. What is the x-coordinate of the vertex?`, (r + s) / 2, `The vertex is halfway between the zeros: (${show(r)} + ${p(s)}) ÷ 2 = ${show((r + s) / 2)}.`, { d: 2 }); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Completing the square"), {
    a: { name: "Standard to vertex form", tip: "x² + bx + c: add and subtract (b ÷ 2)², so y = (x + b/2)² + c − (b/2)².", g: [
      T => { const h = T.nz(-6, 6), k = T.int(-10, 10), b = -2 * h, c = h * h + k;
        return mc(`Complete the square: y = ${poly([[1, "x²"], [b, "x"], [c, ""]])}`, vf(1, h, k), [vf(1, -h, k), vf(1, h, c), vf(1, h, k + 2 * h * h)],
          `Half of ${show(b)} is ${show(-h)}; its square is ${h * h}. y = (x² ${b < 0 ? MINUS : "+"} ${Math.abs(b)}x + ${h * h}) + ${show(c)} ${MINUS} ${h * h} = ${vf(1, h, k).slice(4)}.`, { d: 3 }); },
      T => { const h = T.nz(-6, 6), k = T.int(-10, 10);
        return num(`Complete the square for y = ${poly([[1, "x²"], [-2 * h, "x"], [h * h + k, ""]])}. What is the minimum value of y?`, k, `y = ${paren("x", -h)}² ${k < 0 ? MINUS : "+"} ${Math.abs(k)}. The squared part is never negative, so the minimum is ${show(k)}.`); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Solving quadratics & the quadratic formula"), {
    a: { name: "Solving by factoring", tip: "Get 0 on one side, factor, then set each factor to 0: (x − 2)(x + 5) = 0 gives x = 2 or x = −5.", g: [
      T => { let r = T.int(-8, 8), s = T.int(-8, 8); if (r === s || r === -s) return null; if (r > s) [r, s] = [s, r];
        const sol = (u, v) => `x = ${show(u)} or x = ${show(v)}`;
        return mc(`Solve: ${poly([[1, "x²"], [-(r + s), "x"], [r * s, ""]])} = 0`, sol(r, s), [sol(-s, -r), sol(r, -s), sol(-r, s)].filter(x => x !== sol(r, s)),
          `Factor: ${pf(-r, -s)} = 0. Each factor can be 0, so x = ${show(r)} or x = ${show(s)}. The roots have the opposite signs to the numbers in the brackets.`); }] },
    b: { name: "The discriminant", tip: "For ax² + bx + c = 0, the discriminant is b² − 4ac. Positive: 2 roots. Zero: 1 root. Negative: no real roots.", g: [
      T => { const a = T.nz(-3, 3), b = T.int(-8, 8), c = T.int(-8, 8), D = b * b - 4 * a * c, ans = D > 0 ? "2" : D === 0 ? "1" : "0";
        return mc(`How many real roots does ${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0 have?`, ans, ["2", "1", "0"].filter(x => x !== ans), `b² − 4ac = ${p(b)}² − 4(${show(a)})(${show(c)}) = ${show(D)}. That is ${D > 0 ? "positive: 2 real roots" : D === 0 ? "zero: exactly 1 root" : "negative: no real roots"}.`); }] },
    c: { name: "The quadratic formula", tip: "x = (−b ± √(b² − 4ac)) ÷ (2a). Put brackets around negative numbers when you substitute.", g: [
      T => { const a = T.int(1, 3), b = T.int(-9, 9), c = T.int(-9, -1), D = b * b - 4 * a * c, s = Math.sqrt(D); if (Number.isInteger(s)) return null;
        const x = (-b + s) / (2 * a), r = round(x, 2);
        return num(`Solve ${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0. Give the larger root to two decimal places.`, r.a, `x = (−(${show(b)}) + √(${b * b} − 4(${a})(${show(c)}))) ÷ (2 × ${a}) = (${show(-b)} + √${D}) ÷ ${2 * a} ≈ ${r.a}.`, { tol: r.tol, check: `(-(${b})+sqrt((${b})^2-4*${a}*(${c})))/(2*${a})`, d: 3 }); }] }
  });

  B.add(K("Math", 10, "Quadratics", "Quadratic word problems"), {
    a: { name: "Projectiles", tip: "For h = −5t² + vt + h₀, the maximum height is at the vertex, t = v ÷ 10. Height 0 means it has landed.", g: [
      T => { const v = T.int(2, 6) * 5, h0 = T.int(0, 20), t = v / 10, H = -5 * t * t + v * t + h0, r = round(H, 2);
        return num(`A ball's height is h = −5t² + ${v}t + ${h0} (metres, seconds). What is its maximum height?`, r.a, `The vertex is at t = −b ÷ (2a) = ${v} ÷ 10 = ${t} s. h = −5(${t})² + ${v}(${t}) + ${h0} = ${r.a} m.`, { unit: "m", tol: r.tol, check: `-5*${t}^2+${v}*${t}+${h0}`, d: 3 }); },
      T => { const v = T.int(2, 6) * 5; return num(`A ball's height is h = −5t² + ${v}t + 2. When does it reach its maximum height, in seconds?`, v / 10, `t = −b ÷ (2a) = −${v} ÷ (2 × −5) = ${v / 10} s.`, { unit: "s", tol: 0.01 }); }] },
    b: { name: "Area problems", tip: "Write the area as a product, set it equal to the target, rearrange to = 0, and solve. Reject answers that don't make sense (negative lengths).", g: [
      T => { const w = T.int(3, 15), d = T.int(1, 6), A = w * (w + d);
        return num(`A rectangle is ${d} m longer than it is wide, and its area is ${A} m². What is its width?`, w, `w(w + ${d}) = ${A}, so w² + ${d}w − ${A} = 0. This factors as (w − ${w})(w + ${w + d}) = 0. A width can't be negative, so w = ${w} m.`, { unit: "m", d: 3 }); }] }
  });

  const D = x => x * Math.PI / 180, R2D = x => x * 180 / Math.PI;
  B.add(K("Math", 10, "Trigonometry", "Similar triangles"), {
    a: { name: "Scale factor", tip: "Similar triangles have equal angles and proportional sides. Scale factor = a side in the image ÷ the matching side in the original.", g: [
      T => { const a = T.int(2, 12), b = T.int(2, 12), k = T.pick([1.5, 2, 2.5, 3, 4]), r = round(b * k, 1);
        return num(`Two triangles are similar. A ${a} cm side matches a ${B.fmt(a * k, 1)} cm side. A ${b} cm side in the small triangle matches which length in the large one?`, r.a, `Scale factor = ${B.fmt(a * k, 1)} ÷ ${a} = ${k}. ${b} × ${k} = ${r.a} cm.`, { unit: "cm", tol: r.tol }); },
      T => { const h = T.int(1, 3) + T.pick([0, 0.5]), s = T.int(2, 5), S = T.int(6, 30), r = round(h * S / s, 1);
        return num(`A ${h} m post casts a ${s} m shadow. At the same time, a tree casts a ${S} m shadow. How tall is the tree, to one decimal place?`, r.a, `The triangles are similar: tree ÷ ${S} = ${h} ÷ ${s}, so tree = ${h} × ${S} ÷ ${s} ≈ ${r.a} m.`, { unit: "m", tol: r.tol, d: 3 }); }] },
    b: { name: "Similarity facts", tip: "Similar means same shape: equal angles, proportional sides. Congruent means same shape and size.", g: [bank([
      tf("Similar triangles always have equal corresponding angles.", true, "Equal angles are what make the shapes the same; only the size changes."),
      tf("Similar triangles always have equal corresponding sides.", false, "Their sides are proportional, not equal. Equal sides would make them congruent."),
      tf("If two angles of one triangle equal two angles of another, the triangles are similar.", true, "The third angles must also match (angles add to 180°), so AA is enough.")])] }
  });

  B.add(K("Math", 10, "Trigonometry", "Primary trig ratios (SOH CAH TOA)"), {
    a: { name: "Writing the ratios", tip: "SOH CAH TOA: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent. Label the sides from the angle you're using.", g: [
      T => { const [a, b, c] = T.pick(TRIPLES.slice(0, 4)), f = T.pick(["sin", "cos", "tan"]);
        const val = { sin: [a, c], cos: [b, c], tan: [a, b] }[f], opts = [[a, c], [b, c], [a, b], [c, a]].filter(([x, y]) => x * val[1] !== y * val[0]);
        return mc(`In right triangle ABC, ∠C = 90°. The side opposite ∠A is ${a}, the side adjacent to ∠A is ${b}, and the hypotenuse is ${c}. What is ${f} A?`, `${val[0]}/${val[1]}`, opts.map(([x, y]) => `${x}/${y}`),
          `${f} = ${{ sin: "opposite ÷ hypotenuse", cos: "adjacent ÷ hypotenuse", tan: "opposite ÷ adjacent" }[f]} = ${val[0]}/${val[1]}.`, { d: 1 }); }] },
    b: { name: "Finding a side", tip: "Pick the ratio that links the side you know and the side you want, then rearrange: opposite = hypotenuse × sin θ.", g: [
      T => { const th = T.int(20, 70), hyp = T.int(5, 30), f = T.pick(["sin", "cos"]), v = hyp * (f === "sin" ? Math.sin(D(th)) : Math.cos(D(th))), r = round(v, 1), side = f === "sin" ? "opposite" : "adjacent to";
        return num(`A right triangle has hypotenuse ${hyp} cm and an angle of ${th}°. How long is the side ${side} that angle, to one decimal place?`, r.a, `${f} ${th}° = side ÷ ${hyp}, so side = ${hyp} × ${f} ${th}° ≈ ${r.a} cm.`, { unit: "cm", tol: r.tol, check: `${hyp}*${f}(${th})` }); },
      T => { const th = T.int(20, 70), adj = T.int(5, 30), r = round(adj * Math.tan(D(th)), 1);
        return num(`In a right triangle, the side adjacent to a ${th}° angle is ${adj} m. How long is the opposite side, to one decimal place?`, r.a, `tan ${th}° = opposite ÷ ${adj}, so opposite = ${adj} × tan ${th}° ≈ ${r.a} m.`, { unit: "m", tol: r.tol, check: `${adj}*tan(${th})`, d: 3 }); }] }
  });

  B.add(K("Math", 10, "Trigonometry", "Solving right triangles"), {
    a: { name: "Finding an angle", tip: "Use the inverse ratio: θ = tan⁻¹(opposite ÷ adjacent), and similarly sin⁻¹ and cos⁻¹. Make sure your calculator is in degrees.", g: [
      T => { const o = T.int(2, 20), a = T.int(2, 20), r = round(R2D(Math.atan(o / a)), 0);
        return num(`A right triangle has legs ${o} (opposite ∠A) and ${a} (adjacent to ∠A). Find ∠A to the nearest degree.`, r.a, `tan A = ${o}/${a}, so A = tan⁻¹(${o}/${a}) ≈ ${r.a}°.`, { unit: "°", tol: 1, check: `atan(${o}/${a})` }); },
      T => { const h = T.int(6, 30), o = T.int(2, h - 1), r = round(R2D(Math.asin(o / h)), 0);
        return num(`A right triangle has hypotenuse ${h} and the side opposite ∠A is ${o}. Find ∠A to the nearest degree.`, r.a, `sin A = ${o}/${h}, so A = sin⁻¹(${o}/${h}) ≈ ${r.a}°.`, { unit: "°", tol: 1, check: `asin(${o}/${h})`, d: 3 }); }] },
    b: { name: "The other angle", tip: "The two acute angles of a right triangle add to 90°.", g: [
      T => { const a = T.int(10, 80); return num(`In a right triangle, one acute angle is ${a}°. What is the other acute angle?`, 90 - a, `The angles add to 180° and one is 90°, so the acute angles add to 90°: 90 ${MINUS} ${a} = ${90 - a}°.`, { unit: "°", d: 1 }); }] }
  });

  B.add(K("Math", 10, "Trigonometry", "Sine law"), {
    a: { name: "Finding a side", tip: "Sine law: a ÷ sin A = b ÷ sin B = c ÷ sin C. Use it when you know an angle and its opposite side.", g: [
      T => { const A = T.int(35, 80), Bg = T.int(30, 140 - A), a = T.int(5, 25), b = a * Math.sin(D(Bg)) / Math.sin(D(A)), r = round(b, 1);
        return num(`In △ABC, ∠A = ${A}°, ∠B = ${Bg}°, and a = ${a} cm. Find b to one decimal place.`, r.a, `b ÷ sin ${Bg}° = ${a} ÷ sin ${A}°, so b = ${a} × sin ${Bg}° ÷ sin ${A}° ≈ ${r.a} cm.`, { unit: "cm", tol: r.tol, check: `${a}*sin(${Bg})/sin(${A})` }); }] },
    b: { name: "Finding an angle", tip: "Rearrange to sin B = b × sin A ÷ a, then use sin⁻¹. In Grade 10, assume the triangles are acute.", g: [
      T => { const A = T.int(45, 85), a = T.int(10, 25), b = T.int(4, a - 1), Bv = R2D(Math.asin(b * Math.sin(D(A)) / a)), r = round(Bv, 0);
        return num(`In acute △ABC, ∠A = ${A}°, a = ${a} cm and b = ${b} cm. Find ∠B to the nearest degree.`, r.a, `sin B = ${b} × sin ${A}° ÷ ${a} ≈ ${(b * Math.sin(D(A)) / a).toFixed(4)}, so B ≈ ${r.a}°.`, { unit: "°", tol: 1, check: `asin(${b}*sin(${A})/${a})`, d: 3 }); }] }
  });

  B.add(K("Math", 10, "Trigonometry", "Cosine law"), {
    a: { name: "Finding a side", tip: "Cosine law: c² = a² + b² − 2ab cos C. Use it when you know two sides and the angle between them.", g: [
      T => { const a = T.int(4, 20), b = T.int(4, 20), C = T.int(30, 120), c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(D(C))), r = round(c, 1);
        return num(`In △ABC, a = ${a} cm, b = ${b} cm, and ∠C = ${C}°. Find c to one decimal place.`, r.a, `c² = ${a}² + ${b}² − 2(${a})(${b})cos ${C}° ≈ ${(c * c).toFixed(2)}, so c ≈ ${r.a} cm.`, { unit: "cm", tol: r.tol, check: `sqrt(${a}^2+${b}^2-2*${a}*${b}*cos(${C}))` }); }] },
    b: { name: "Finding an angle", tip: "Rearrange: cos C = (a² + b² − c²) ÷ (2ab), then use cos⁻¹.", g: [
      T => { const a = T.int(5, 15), b = T.int(5, 15), c = T.int(Math.abs(a - b) + 2, a + b - 2), v = R2D(Math.acos((a * a + b * b - c * c) / (2 * a * b))), r = round(v, 0);
        return num(`A triangle has sides a = ${a}, b = ${b}, c = ${c}. Find ∠C to the nearest degree.`, r.a, `cos C = (${a * a} + ${b * b} − ${c * c}) ÷ (2 × ${a} × ${b}) = ${((a * a + b * b - c * c) / (2 * a * b)).toFixed(4)}, so C ≈ ${r.a}°.`, { unit: "°", tol: 1, check: `acos((${a}^2+${b}^2-${c}^2)/(2*${a}*${b}))`, d: 3 }); }] },
    c: { name: "Choosing the law", tip: "Know a side and its opposite angle? Sine law. Know two sides and the angle between them, or all three sides? Cosine law.", g: [bank([
      mc("You know two sides and the angle between them. Which law finds the third side?", "Cosine law", ["Sine law", "Pythagorean theorem"], "With the contained angle (SAS), there's no known side–opposite-angle pair, so use the cosine law."),
      mc("You know all three sides of a triangle. Which law finds an angle?", "Cosine law", ["Sine law", "SOH CAH TOA"], "SSS: rearrange the cosine law to find any angle."),
      mc("You know two angles and one side. Which law finds another side?", "Sine law", ["Cosine law", "Pythagorean theorem"], "You can find the third angle, then every side has its opposite angle, so the sine law works.")])] }
  });

  B.add(K("Math", 10, "Trigonometry", "Trigonometry word problems"), {
    a: { name: "Angles of elevation", tip: "The angle of elevation is measured up from the horizontal. Sketch the right triangle and label opposite, adjacent and hypotenuse.", g: [
      T => { const L = T.int(4, 12), th = T.int(55, 80), h = round(L * Math.sin(D(th)), 1), d = round(L * Math.cos(D(th)), 1);
        return multi(`A ${L} m ladder leans against a wall at ${th}° to the ground.`, [{ q: "a) How high up the wall does it reach (one decimal)?", a: h.a, unit: "m", tol: h.tol, check: `${L}*sin(${th})` }, { q: "b) How far is its base from the wall (one decimal)?", a: d.a, unit: "m", tol: d.tol, check: `${L}*cos(${th})` }],
          `a) Height = ${L} × sin ${th}° ≈ ${h.a} m (the opposite side). b) Distance = ${L} × cos ${th}° ≈ ${d.a} m (the adjacent side).`, { d: 3 }); },
      T => { const d = T.int(10, 60), th = T.int(15, 65), r = round(d * Math.tan(D(th)), 1);
        return num(`From ${d} m away, the angle of elevation to the top of a tree is ${th}°. How tall is the tree, to one decimal place?`, r.a, `tan ${th}° = height ÷ ${d}, so height = ${d} × tan ${th}° ≈ ${r.a} m.`, { unit: "m", tol: r.tol, check: `${d}*tan(${th})` }); },
      T => { const L = T.int(3, 12), th = T.int(55, 80), r = round(L * Math.sin(D(th)), 1);
        return num(`A ${L} m ladder makes a ${th}° angle with the ground. How high up the wall does it reach, to one decimal place?`, r.a, `sin ${th}° = height ÷ ${L}, so height = ${L} × sin ${th}° ≈ ${r.a} m.`, { unit: "m", tol: r.tol, check: `${L}*sin(${th})` }); },
      T => { const h = T.int(10, 80), d = T.int(10, 80), r = round(R2D(Math.atan(h / d)), 0);
        return num(`A kite is ${h} m high, directly above a point ${d} m from you. What is the angle of elevation, to the nearest degree?`, r.a, `tan θ = ${h} ÷ ${d}, so θ = tan⁻¹(${h}/${d}) ≈ ${r.a}°.`, { unit: "°", tol: 1, check: `atan(${h}/${d})`, d: 3 }); }] }
  });
})(MentoBank._b);
