// ---- Grade 9 & 10 science (SNC1W, SNC2D) ----
(function (B) {
  const { K, mc, num, tf, fill, match, multi, bank, show, sup, sub, round, MINUS, gcd } = B;

  // ---------------- Chemistry data (first 20 elements) ----------------
  // [Z, symbol, name, most common mass number]
  const EL = [[1, "H", "hydrogen", 1], [2, "He", "helium", 4], [3, "Li", "lithium", 7], [4, "Be", "beryllium", 9], [5, "B", "boron", 11], [6, "C", "carbon", 12],
    [7, "N", "nitrogen", 14], [8, "O", "oxygen", 16], [9, "F", "fluorine", 19], [10, "Ne", "neon", 20], [11, "Na", "sodium", 23], [12, "Mg", "magnesium", 24],
    [13, "Al", "aluminum", 27], [14, "Si", "silicon", 28], [15, "P", "phosphorus", 31], [16, "S", "sulfur", 32], [17, "Cl", "chlorine", 35], [18, "Ar", "argon", 40],
    [19, "K", "potassium", 39], [20, "Ca", "calcium", 40]];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const shells = z => z <= 2 ? [z] : z <= 10 ? [2, z - 2] : z <= 18 ? [2, 8, z - 10] : [2, 8, 8, z - 18];
  const FAMILY = { Li: "Alkali metals", Na: "Alkali metals", K: "Alkali metals", Be: "Alkaline earth metals", Mg: "Alkaline earth metals", Ca: "Alkaline earth metals",
    F: "Halogens", Cl: "Halogens", He: "Noble gases", Ne: "Noble gases", Ar: "Noble gases" };
  const METALS = new Set(["Li", "Be", "Na", "Mg", "Al", "K", "Ca"]);
  // Ions: [symbol, ion name, charge]
  const CATIONS = [["Li", "lithium", 1], ["Na", "sodium", 1], ["K", "potassium", 1], ["Mg", "magnesium", 2], ["Ca", "calcium", 2], ["Al", "aluminum", 3]];
  const ANIONS = [["F", "fluoride", 1], ["Cl", "chloride", 1], ["O", "oxide", 2], ["S", "sulfide", 2], ["N", "nitride", 3]];
  const POLY = [["OH", "hydroxide", 1], ["NO3", "nitrate", 1], ["CO3", "carbonate", 2], ["SO4", "sulfate", 2], ["PO4", "phosphate", 3]];
  const zOf = sym => EL.find(e => e[1] === sym)[0];
  const chg = (c, sign) => (c === 1 ? "" : c) + sign;
  // Formula by the crisscross rule, in plain digits ("Al2O3", "Ca(OH)2").
  function ionic(cat, an, poly = false) {
    const g = gcd(cat[2], an[2]), m = an[2] / g, n = cat[2] / g;
    const A = poly && n > 1 ? `(${an[0]})${n}` : an[0] + (n > 1 ? n : "");
    return cat[0] + (m > 1 ? m : "") + A;
  }
  // Count atoms in a formula such as "Ca(OH)2" or "C6H12O6".
  function atoms(f) {
    const stack = [{}];
    const tok = f.match(/[A-Z][a-z]?\d*|\(|\)\d*/g) || [];
    tok.forEach(t => {
      if (t === "(") stack.push({});
      else if (t[0] === ")") { const k = Number(t.slice(1)) || 1, top = stack.pop(); Object.entries(top).forEach(([e, c]) => stack[stack.length - 1][e] = (stack[stack.length - 1][e] || 0) + c * k); }
      else { const e = t.match(/[A-Z][a-z]?/)[0], c = Number(t.slice(e.length)) || 1; stack[stack.length - 1][e] = (stack[stack.length - 1][e] || 0) + c; }
    });
    return stack[0];
  }
  B.atoms = atoms;
  const side = list => { const out = {}; list.forEach(([c, f]) => Object.entries(atoms(f)).forEach(([e, n]) => out[e] = (out[e] || 0) + n * c)); return out; };
  const balanced = (L, R) => { const a = side(L), b = side(R); return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]); };
  B.balanced = balanced;
  const eqText = (L, R, blanks) => `${L.map(([c, f]) => (blanks ? "__" : c === 1 ? "" : c) + sub(f)).join(" + ")} → ${R.map(([c, f]) => (blanks ? "__" : c === 1 ? "" : c) + sub(f)).join(" + ")}`;
  // Balanced equations with their reaction type (each is checked in tests/unit/bank.test.mjs).
  const EQS = [
    { L: [[2, "H2"], [1, "O2"]], R: [[2, "H2O"]], type: "Synthesis" },
    { L: [[1, "N2"], [3, "H2"]], R: [[2, "NH3"]], type: "Synthesis" },
    { L: [[2, "Na"], [1, "Cl2"]], R: [[2, "NaCl"]], type: "Synthesis" },
    { L: [[2, "Mg"], [1, "O2"]], R: [[2, "MgO"]], type: "Synthesis" },
    { L: [[4, "Al"], [3, "O2"]], R: [[2, "Al2O3"]], type: "Synthesis" },
    { L: [[2, "H2O2"]], R: [[2, "H2O"], [1, "O2"]], type: "Decomposition" },
    { L: [[1, "CaCO3"]], R: [[1, "CaO"], [1, "CO2"]], type: "Decomposition" },
    { L: [[2, "KClO3"]], R: [[2, "KCl"], [3, "O2"]], type: "Decomposition" },
    { L: [[1, "Zn"], [2, "HCl"]], R: [[1, "ZnCl2"], [1, "H2"]], type: "Single displacement" },
    { L: [[1, "Fe"], [1, "CuSO4"]], R: [[1, "FeSO4"], [1, "Cu"]], type: "Single displacement" },
    { L: [[2, "K"], [2, "H2O"]], R: [[2, "KOH"], [1, "H2"]], type: "Single displacement" },
    { L: [[1, "AgNO3"], [1, "NaCl"]], R: [[1, "AgCl"], [1, "NaNO3"]], type: "Double displacement" },
    { L: [[1, "NaOH"], [1, "HCl"]], R: [[1, "NaCl"], [1, "H2O"]], type: "Double displacement" },
    { L: [[1, "BaCl2"], [1, "Na2SO4"]], R: [[1, "BaSO4"], [2, "NaCl"]], type: "Double displacement" },
    { L: [[1, "CH4"], [2, "O2"]], R: [[1, "CO2"], [2, "H2O"]], type: "Combustion" },
    { L: [[1, "C3H8"], [5, "O2"]], R: [[3, "CO2"], [4, "H2O"]], type: "Combustion" },
    { L: [[2, "C2H6"], [7, "O2"]], R: [[4, "CO2"], [6, "H2O"]], type: "Combustion" }];
  B.EQS = EQS;

  // ---------------- Grade 9: Chemistry ----------------
  B.add(K("Science", 9, "Chemistry", "Atomic structure"), {
    a: { name: "Protons, neutrons & electrons", tip: "Atomic number = protons. In a neutral atom, electrons = protons. Neutrons = mass number − atomic number.", g: [
      T => { const [z, s, n, A] = T.pick(EL), ask = T.pick(["protons", "neutrons", "electrons"]), v = ask === "neutrons" ? A - z : z;
        return num(`A neutral atom of ${n} (${s}) has atomic number ${z} and mass number ${A}. How many ${ask} does it have?`, v,
          ask === "neutrons" ? `Neutrons = mass number − atomic number = ${A} ${MINUS} ${z} = ${A - z}.` : ask === "protons" ? `Atomic number = number of protons = ${z}.` : `A neutral atom has equal protons and electrons: ${z}.`, { d: ask === "neutrons" ? 2 : 1 }); },
      T => { const [z, s, n, A] = T.pick(EL.slice(2)); const nn = A - z;
        return mc(`An atom has ${z} protons and ${nn} neutrons. What is its mass number?`, String(A), [String(z), String(nn), String(A + z)], `Mass number = protons + neutrons = ${z} + ${nn} = ${A}. (It's ${n}.)`); }] },
    b: { name: "Subatomic particles", tip: "Protons are positive and in the nucleus. Neutrons have no charge and are in the nucleus. Electrons are negative and move around the nucleus.", g: [bank([
      mc("Which particle has a negative charge?", "Electron", ["Proton", "Neutron"], "Electrons are negative, protons are positive, neutrons are neutral."),
      mc("Which particles are found in the nucleus?", "Protons and neutrons", ["Electrons only", "Protons and electrons", "Neutrons and electrons"], "The nucleus holds protons and neutrons. Electrons are outside it."),
      tf("Neutrons have a positive charge.", false, "Neutrons have no charge (they're neutral). Protons are positive."),
      tf("The number of protons identifies the element.", true, "Every atom of an element has the same number of protons, its atomic number."),
      tf("Most of an atom's mass is in its nucleus.", true, "Protons and neutrons are each about 1800 times heavier than an electron.")])] },
    c: { name: "Isotopes", tip: "Isotopes are atoms of the same element (same protons) with different numbers of neutrons, so different mass numbers.", g: [
      T => { const [z, s, n] = T.pick(EL.slice(5)), A = z * 2 + T.int(0, 3);
        return num(`${cap(n)}-${A} is an isotope of ${n} (atomic number ${z}). How many neutrons does it have?`, A - z, `The number after the name is the mass number: ${A} ${MINUS} ${z} = ${A - z} neutrons.`, { d: 3 }); },
      T => tf("Carbon-12 and carbon-14 have different numbers of protons.", false, "Isotopes of the same element always have the same number of protons (6 for carbon). Carbon-14 has 2 more neutrons.")] }
  });

  B.add(K("Science", 9, "Chemistry", "Bohr-Rutherford diagrams"), {
    a: { name: "Electron arrangement", tip: "For the first 20 elements, fill shells with 2, then 8, then 8, then 2 electrons.", g: [
      T => { const [z, s, n] = T.pick(EL.slice(2)), sh = shells(z), wrong = [shells(z).reverse().join(", "), z > 10 ? [2, z - 2].join(", ") : [z].join(", "), [1, z - 1].join(", ")];
        return mc(`What is the electron arrangement of ${n} (atomic number ${z})?`, sh.join(", "), wrong, `Fill the first shell with 2, the second with up to 8, the third with up to 8: ${sh.join(", ")}.`); }] },
    b: { name: "Valence electrons & shells", tip: "Valence electrons are in the outermost shell. The number of occupied shells equals the element's period (row).", g: [
      T => { const [z, s, n] = T.pick(EL), sh = shells(z);
        return num(`How many valence electrons does ${n} have?`, sh[sh.length - 1], `Arrangement: ${sh.join(", ")}. The outer shell has ${sh[sh.length - 1]}.`); },
      T => { const [z, s, n] = T.pick(EL), sh = shells(z);
        return num(`How many electron shells are occupied in a ${n} atom?`, sh.length, `Arrangement: ${sh.join(", ")}, which is ${sh.length} shell${sh.length > 1 ? "s" : ""}. ${cap(n)} is in period ${sh.length}.`, { d: 1 }); }] }
  });

  B.add(K("Science", 9, "Chemistry", "The periodic table & families"), {
    a: { name: "Chemical families", tip: "Group 1: alkali metals (very reactive). Group 2: alkaline earth metals. Group 17: halogens (reactive non-metals). Group 18: noble gases (unreactive).", g: [
      T => { const pick = ["Alkali metals", "Alkaline earth metals", "Halogens", "Noble gases"].map(f => T.pick(Object.keys(FAMILY).filter(sy => FAMILY[sy] === f)));
        return match("Match each element to its family.", pick.map(sy => [cap(EL.find(e => e[1] === sy)[2]), FAMILY[sy]]), "Group 1: alkali metals. Group 2: alkaline earth metals. Group 17: halogens. Group 18: noble gases.", { d: 2 }); },
      T => { const s = T.pick(Object.keys(FAMILY)), n = EL.find(e => e[1] === s)[2], fam = FAMILY[s];
        return mc(`Which family does ${n} (${s}) belong to?`, fam, ["Alkali metals", "Alkaline earth metals", "Halogens", "Noble gases"].filter(x => x !== fam), `${cap(n)} is in the ${fam.toLowerCase()} family.`); },
      T => bank([tf("Noble gases rarely react because their outer shell is full.", true, "A full valence shell is stable, so noble gases don't need to gain, lose or share electrons."),
        tf("Elements in the same group have similar chemical properties.", true, "They have the same number of valence electrons, which controls how they react."),
        tf("Alkali metals become less reactive as you go down the group.", false, "They become more reactive: potassium reacts more violently with water than sodium.")])(T)] },
    b: { name: "Metals & non-metals", tip: "Metals are on the left (shiny, conduct electricity, malleable). Non-metals are on the right. Metalloids sit along the staircase line.", g: [
      T => { const [z, s, n] = T.pick(EL.filter(e => e[1] !== "B" && e[1] !== "Si")), metal = METALS.has(s);
        return mc(`Is ${n} a metal or a non-metal?`, metal ? "Metal" : "Non-metal", [metal ? "Non-metal" : "Metal", "Metalloid"], `${cap(n)} is a ${metal ? "metal (left side of the staircase line)" : "non-metal (right side, plus hydrogen)"}.`, { d: 1 }); }] }
  });

  B.add(K("Science", 9, "Chemistry", "Properties of matter"), {
    a: { name: "Density", tip: "Density = mass ÷ volume. Something denser than water (1 g/mL) sinks; less dense floats.", g: [
      T => { const d = T.pick([0.5, 0.8, 1.2, 2.7, 7.9, 11.3, 19.3]), V = T.int(2, 50), m = Math.round(d * V * 10) / 10;
        return num(`An object has a mass of ${m} g and a volume of ${V} cm³. What is its density, to two decimal places?`, round(m / V, 2).a, `Density = m ÷ V = ${m} ÷ ${V} ≈ ${round(m / V, 2).a} g/cm³.`, { unit: "g/cm³", tol: 0.011 }); },
      T => { const d = T.pick([0.5, 0.7, 0.9, 1.3, 2.7, 7.9]);
        return tf(`An object with a density of ${d} g/mL will float in water.`, d < 1, `Water's density is 1.0 g/mL. ${d} is ${d < 1 ? "less, so it floats" : "more, so it sinks"}.`); }] },
    b: { name: "Classifying matter", tip: "Pure substances are elements (one kind of atom) or compounds (elements chemically joined). Mixtures are solutions (uniform) or mechanical mixtures (you can see the parts).", g: [bank([
      mc("How is salt water classified?", "Solution", ["Element", "Compound", "Mechanical mixture"], "Salt is dissolved evenly through the water, so it's a solution (a uniform mixture)."),
      mc("How is pure water (H₂O) classified?", "Compound", ["Element", "Solution", "Mechanical mixture"], "Hydrogen and oxygen are chemically joined, so water is a compound."),
      mc("How is gold classified?", "Element", ["Compound", "Solution", "Mechanical mixture"], "Gold is made of only one kind of atom."),
      mc("How is a bowl of cereal and milk classified?", "Mechanical mixture", ["Solution", "Compound", "Element"], "You can see the different parts, so it's a mechanical (heterogeneous) mixture."),
      mc("How is air classified?", "Solution", ["Compound", "Element", "Mechanical mixture"], "Air is gases (mostly nitrogen and oxygen) mixed evenly, which is a gaseous solution."),
      tf("A compound can be separated into its elements by filtering.", false, "Compounds are chemically joined; they need a chemical change (like electrolysis) to separate.")])] }
  });

  B.add(K("Science", 9, "Chemistry", "Physical vs chemical changes"), {
    a: { name: "Classifying changes", tip: "Physical change: same substance, new form (melting, dissolving, cutting). Chemical change: a new substance forms (burning, rusting, cooking).", g: [bank([
      ...[["Ice melting", false], ["Iron rusting", true], ["Burning paper", true], ["Dissolving sugar in tea", false], ["Baking a cake", true], ["Tearing paper", false],
        ["Boiling water", false], ["Milk going sour", true], ["Fireworks exploding", true], ["Crushing a can", false], ["Digesting food", true], ["Breaking glass", false]].map(([what, chem]) =>
        mc(`What kind of change is this: ${what.toLowerCase()}?`, chem ? "Chemical change" : "Physical change", [chem ? "Physical change" : "Chemical change", "No change"],
          chem ? `A new substance forms (${what.toLowerCase()} can't simply be reversed), so it's a chemical change.` : "It's still the same substance in a different form, so it's a physical change."))])] },
    b: { name: "Evidence of chemical change", tip: "Signs of a chemical change: a new colour, gas bubbles, a precipitate (solid forms), heat or light given off, or a new smell.", g: [bank([
      mc("Which is evidence of a chemical change?", "Gas bubbles form when two liquids mix", ["A solid melts", "Sugar dissolves", "Water evaporates"], "Gas forming when substances mix suggests a new substance was produced."),
      mc("A solid forms when two clear solutions are mixed. What is the solid called?", "A precipitate", ["A solvent", "A solution", "An element"], "A precipitate is an insoluble solid formed by a chemical reaction."),
      tf("A change of state, like freezing, is a chemical change.", false, "Freezing changes only the state; it's the same substance, so it's physical.")])] }
  });

  B.add(K("Science", 9, "Chemistry", "Elements vs compounds"), {
    a: { name: "Elements and compounds", tip: "An element has one kind of atom (O₂, Fe). A compound has two or more elements chemically combined in a fixed ratio (H₂O, CO₂).", g: [
      T => { const f = T.pick(["O2", "H2O", "Fe", "CO2", "NaCl", "N2", "He", "CH4", "Cl2", "NH3", "Cu", "C6H12O6"]), el = Object.keys(atoms(f)).length === 1;
        return mc(`Is ${sub(f)} an element or a compound?`, el ? "Element" : "Compound", [el ? "Compound" : "Element", "Mixture"], el ? `${sub(f)} contains only one kind of atom${/\d/.test(f) ? " (a molecule of one element)" : ""}, so it's an element.` : `${sub(f)} contains ${Object.keys(atoms(f)).length} different elements chemically joined, so it's a compound.`); },
      T => tf("O₂ is a compound because it has two atoms.", false, "Both atoms are oxygen. A compound needs at least two different elements.")] }
  });

  B.add(K("Science", 9, "Chemistry", "Chemical formulas"), {
    a: { name: "Counting atoms", tip: "A subscript counts the atom just before it. A subscript after brackets multiplies everything inside: Ca(OH)₂ has 1 Ca, 2 O and 2 H.", g: [
      T => { const f = T.pick(["H2O", "CO2", "C6H12O6", "Ca(OH)2", "H2SO4", "NaHCO3", "Mg(NO3)2", "CH4", "NH3", "Al2(SO4)3", "C3H8", "CaCO3"]), a = atoms(f), e = T.pick(Object.keys(a));
        const name = EL.find(x => x[1] === e)[2];
        return num(`How many ${name} atoms are in one unit of ${sub(f)}?`, a[e], `Count ${e}: ${f.includes("(") ? "remember the subscript after the brackets multiplies everything inside. " : ""}There are ${a[e]}.`, { d: f.includes("(") ? 3 : 1 }); },
      T => { const f = T.pick(["H2O", "CO2", "CH4", "NH3", "C6H12O6", "Ca(OH)2", "C3H8"]), tot = Object.values(atoms(f)).reduce((x, y) => x + y, 0);
        return num(`How many atoms in total are in one molecule or unit of ${sub(f)}?`, tot, `${Object.entries(atoms(f)).map(([e, c]) => `${c} ${e}`).join(" + ")} = ${tot} atoms.`); }] },
    b: { name: "Ionic formulas", tip: "Balance the charges. Shortcut (crisscross): the size of each ion's charge becomes the other ion's subscript, then reduce. Al³⁺ and O²⁻ give Al₂O₃.", g: [
      T => { const c = T.pick(CATIONS), a = T.pick(ANIONS), f = ionic(c, a), wrong = [c[0] + a[0], c[0] + (a[2] > 1 ? a[2] : "") + a[0] + (c[2] > 1 ? c[2] : ""), c[0] + c[2] + a[0] + a[2]].map(sub);
        return mc(`What is the formula for the compound of ${c[0]}${sup(chg(c[2], "+"))} and ${a[0]}${sup(chg(a[2], "-"))}?`, sub(f), wrong,
          `Charges must cancel: ${c[2]} × (cations) = ${a[2]} × (anions). Crisscross ${c[2]} and ${a[2]} and reduce: ${sub(f)}.`); }] }
  });

  B.add(K("Science", 9, "Chemistry", "Ionic vs molecular compounds"), {
    a: { name: "Ionic or molecular?", tip: "Ionic compounds: a metal and a non-metal, electrons are transferred. Molecular compounds: only non-metals, electrons are shared.", g: [
      T => { const ionicOnes = ["NaCl", "MgO", "CaCl2", "KBr", "Al2O3", "LiF"], mol = ["H2O", "CO2", "CH4", "NH3", "SO2", "N2O"], isI = T.r() < 0.5, f = T.pick(isI ? ionicOnes : mol);
        return mc(`Is ${sub(f)} ionic or molecular?`, isI ? "Ionic" : "Molecular", [isI ? "Molecular" : "Ionic", "Neither"], isI ? "It's a metal combined with a non-metal, so it's ionic." : "It's made only of non-metals, so it's molecular."); }] },
    b: { name: "Forming ions", tip: "Metals lose electrons to form positive ions (Na⁺). Non-metals gain electrons to form negative ions (Cl⁻). Each ends up with a full outer shell.", g: [
      T => { const ion = T.pick([...CATIONS, ...ANIONS]), isC = CATIONS.includes(ion), z = zOf(ion[0]), e = isC ? z - ion[2] : z + ion[2], name = EL.find(x => x[1] === ion[0])[2];
        return num(`How many electrons does a ${ion[0]}${sup(chg(ion[2], isC ? "+" : "-"))} ion have? (${cap(name)} has atomic number ${z}.)`, e, `${isC ? "It lost" : "It gained"} ${ion[2]} electron${ion[2] > 1 ? "s" : ""}: ${z} ${isC ? MINUS : "+"} ${ion[2]} = ${e}.`, { d: 3 }); },
      T => { const ion = T.pick([...CATIONS, ...ANIONS]), isC = CATIONS.includes(ion), name = EL.find(x => x[1] === ion[0])[2], c = `${isC ? "+" : MINUS}${ion[2]}`;
        return mc(`What charge does a ${name} ion usually have?`, c, ["+1", "+2", "+3", `${MINUS}1`, `${MINUS}2`, `${MINUS}3`].filter(x => x !== c).slice(isC ? 2 : 0, isC ? 5 : 3), `${cap(name)} ${isC ? "loses" : "gains"} ${ion[2]} electron${ion[2] > 1 ? "s" : ""} to get a full outer shell, giving ${c}.`); }] }
  });

  B.add(K("Science", 9, "Chemistry", "Uses & impacts of elements and compounds"), {
    a: { name: "Properties and uses", tip: "How a substance is used depends on its properties, such as conductivity, reactivity, strength and toxicity.", g: [bank([
      mc("Why is copper used for electrical wiring?", "It conducts electricity well and is easy to shape", ["It is the cheapest metal", "It is magnetic", "It doesn't conduct heat"], "Copper is an excellent conductor and is ductile (can be drawn into wires)."),
      mc("Why is helium used in balloons instead of hydrogen?", "Helium is unreactive, so it won't burn", ["Helium is heavier", "Helium is cheaper to make", "Hydrogen is a liquid"], "Both are less dense than air, but hydrogen is flammable. Helium is a noble gas and doesn't react."),
      mc("Why is aluminum used for drink cans?", "It's light and resists corrosion", ["It's the strongest metal", "It's magnetic", "It's a good insulator"], "Aluminum is low-density and forms a protective oxide layer, so it doesn't rust."),
      tf("Mercury and lead are toxic heavy metals that can build up in living things.", true, "That's why their use in products like paint and thermometers has been restricted."),
      tf("Recycling metals reduces the need for mining.", true, "Recycled metal replaces newly mined ore, reducing land disturbance and energy use."),
      mc("Why is graphite (a form of carbon) used in pencils?", "Its layers slide off easily onto paper", ["It is magnetic", "It is very hard", "It dissolves in water"], "Graphite's layers are weakly held together, so they rub off as you write."),
      mc("Why is chlorine added to swimming pools and drinking water?", "It kills harmful microorganisms", ["It makes water blue", "It adds minerals", "It makes water less dense"], "Chlorine compounds disinfect water by killing bacteria."),
      tf("Sodium chloride (table salt) is made from a reactive metal and a toxic gas, but the compound is safe to eat.", true, "A compound's properties can be completely different from the properties of its elements."),
      mc("Why is tungsten used for old-style light bulb filaments?", "It has a very high melting point", ["It is the cheapest metal", "It doesn't conduct electricity", "It is a liquid at room temperature"], "Tungsten stays solid even when glowing white-hot.")])] }
  });

  // ---------------- Grade 9: Physics (electricity) ----------------
  const I_ = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  B.add(K("Science", 9, "Physics", "Ohm's law"), {
    a: { name: "Using V = IR", tip: "Ohm's law: V = I × R (volts = amps × ohms). Rearranged: I = V ÷ R and R = V ÷ I.", g: [
      T => { const V = T.pick([6, 9, 12, 24, 120]), R = V === 120 ? T.pick([12, 15, 20, 24, 30, 40]) : T.pick([2, 3, 4, 6, 8, 12]), r = round(V / R, 2), P = round(V * V / R, 1);
        return multi(`A ${V} V source is connected to a ${R} Ω heating element.`, [{ q: "a) What current flows (two decimals)?", a: r.a, unit: "A", tol: r.tol, check: `${V}/${R}` }, { q: "b) What is the power (one decimal)?", a: P.a, unit: "W", tol: P.tol, check: `${V}*${V}/${R}` }],
          `a) I = V ÷ R = ${V} ÷ ${R} ≈ ${r.a} A. b) P = VI = ${V} × ${(V / R).toFixed(3)} ≈ ${P.a} W.`, { d: 3 }); },
      T => { const I = T.pick(I_), R = T.int(2, 40); return num(`A current of ${I} A flows through a ${R} Ω resistor. What is the voltage?`, B.fmt(I * R, 2), `V = IR = ${I} × ${R} = ${B.fmt(I * R, 2)} V.`, { unit: "V", tol: 0.01, d: 1 }); },
      T => { const I = T.pick(I_), R = T.int(2, 40), V = I * R; return num(`A ${B.fmt(V, 2)} V battery is connected to a ${R} Ω resistor. What current flows?`, I, `I = V ÷ R = ${B.fmt(V, 2)} ÷ ${R} = ${I} A.`, { unit: "A", tol: 0.01 }); },
      T => { const I = T.pick(I_), R = T.int(2, 40), V = I * R; return num(`A device draws ${I} A from a ${B.fmt(V, 2)} V source. What is its resistance?`, R, `R = V ÷ I = ${B.fmt(V, 2)} ÷ ${I} = ${R} Ω.`, { unit: "Ω", tol: 0.01, d: 2 }); }] },
    b: { name: "Relationships", tip: "At a fixed voltage, more resistance means less current. At a fixed resistance, more voltage means more current.", g: [bank([
      tf("If the resistance doubles and the voltage stays the same, the current doubles.", false, "I = V ÷ R, so doubling R halves the current."),
      tf("If the voltage doubles across the same resistor, the current doubles.", true, "I = V ÷ R: R is fixed, so I is proportional to V."),
      mc("What is the unit of resistance?", "Ohm (Ω)", ["Volt (V)", "Ampere (A)", "Watt (W)"], "Resistance is measured in ohms.")])] }
  });

  B.add(K("Science", 9, "Physics", "Current, voltage & resistance"), {
    a: { name: "Quantities & units", tip: "Current (I) is the flow of charge, in amperes (A). Voltage (V) is the energy per charge, in volts (V). Resistance (R) opposes current, in ohms (Ω).", g: [bank([
      mc("What does current measure?", "The rate that electric charge flows", ["The energy given to each charge", "How much a material opposes flow", "The power used"], "Current is the flow of charge per second, measured in amperes."),
      mc("What is voltage?", "The electric potential energy per unit of charge", ["The number of electrons in a wire", "The speed of electrons", "The opposition to current"], "Voltage (potential difference) is the energy each coulomb of charge gains or loses."),
      mc("What is the unit of current?", "Ampere (A)", ["Volt (V)", "Ohm (Ω)", "Joule (J)"], "Current is measured in amperes (amps)."),
      tf("Longer, thinner wires have more resistance than shorter, thicker ones.", true, "Electrons collide more over a longer path and have less room in a thin wire."),
      tf("Insulators have very low resistance.", false, "Insulators have very high resistance, which is why they stop current."),
      tf("In a wire, the current is carried by moving electrons.", true, "Electrons drift through the metal; protons stay in place in the nuclei."),
      mc("Which is the best electrical conductor?", "Copper", ["Rubber", "Glass", "Dry wood"], "Metals like copper let electrons move freely. The others are insulators.")])] },
    b: { name: "Measuring circuits", tip: "An ammeter goes in series (in line with the current). A voltmeter goes in parallel (across the part you're measuring).", g: [bank([
      mc("How is an ammeter connected?", "In series", ["In parallel", "Across the battery only", "It isn't connected"], "An ammeter measures the current flowing through it, so it goes in line (series)."),
      mc("How is a voltmeter connected?", "In parallel, across the component", ["In series", "Only to the negative terminal", "Between two batteries"], "A voltmeter compares two points, so it connects across (parallel to) the component.")])] }
  });

  const PAR = [[6, 3, 2], [12, 6, 4], [4, 4, 2], [10, 10, 5], [20, 5, 4], [12, 4, 3], [30, 15, 10], [8, 8, 4], [6, 12, 4], [18, 9, 6]];
  B.add(K("Science", 9, "Physics", "Series & parallel circuits"), {
    a: { name: "Series circuits", tip: "Series: one path. Current is the same everywhere; voltages add up to the source; resistances add: R = R₁ + R₂ + …", g: [
      T => { const rs = Array.from({ length: T.int(2, 4) }, () => T.int(2, 30)), s = rs.reduce((a, b) => a + b, 0);
        return num(`Resistors of ${rs.join(" Ω, ")} Ω are in series. What is the total resistance?`, s, `In series, resistances add: ${rs.join(" + ")} = ${s} Ω.`, { unit: "Ω", d: 1 }); },
      T => { const V = T.int(6, 24), v1 = T.int(1, V - 2); return num(`A ${V} V battery powers two bulbs in series. One bulb has ${v1} V across it. What is the voltage across the other?`, V - v1, `In series, the voltages add to the source: ${V} ${MINUS} ${v1} = ${V - v1} V.`, { unit: "V" }); }] },
    b: { name: "Parallel circuits", tip: "Parallel: several paths. Each branch gets the full voltage; branch currents add to the total; total resistance is less than the smallest branch.", g: [
      T => { const [a, b, r] = T.pick(PAR); return num(`A ${a} Ω and a ${b} Ω resistor are in parallel. What is the total resistance?`, r, `1/R = 1/${a} + 1/${b}, so R = (${a} × ${b}) ÷ (${a} + ${b}) = ${r} Ω. It's less than either resistor.`, { unit: "Ω", d: 3 }); },
      T => { const is = Array.from({ length: T.int(2, 3) }, () => T.pick(I_)), s = is.reduce((a, b) => a + b, 0);
        return num(`A parallel circuit has branch currents of ${is.join(" A, ")} A. What is the total current from the source?`, B.fmt(s, 2), `In parallel, branch currents add: ${is.join(" + ")} = ${B.fmt(s, 2)} A.`, { unit: "A", tol: 0.01 }); },
      T => bank([tf("If one bulb in a series circuit burns out, the others go out too.", true, "There is only one path, so breaking it stops current everywhere."),
        tf("Homes are wired in parallel so each device gets the full voltage and works independently.", true, "Each branch gets 120 V and switching one off doesn't affect the others."),
        tf("Adding another resistor in parallel increases the total resistance.", false, "It adds another path, so total resistance goes down and total current goes up.")])(T)] }
  });

  B.add(K("Science", 9, "Physics", "Electrical power & energy"), {
    a: { name: "Power", tip: "Power P = V × I, in watts (W). It's the rate energy is used.", g: [
      T => { const V = T.pick([3, 6, 9, 12, 120]), I = T.pick(I_); return num(`A device runs on ${V} V and draws ${I} A. What is its power?`, B.fmt(V * I, 2), `P = VI = ${V} × ${I} = ${B.fmt(V * I, 2)} W.`, { unit: "W", tol: 0.01, d: 1 }); }] },
    b: { name: "Energy & cost", tip: "Energy (kWh) = power (kW) × time (h). Cost = energy × price per kWh. 1000 W = 1 kW.", g: [
      T => { const P = T.pick([500, 1000, 1200, 1500, 2000]), h = T.int(1, 8), c = T.pick([8, 10, 12, 15]), E = P / 1000 * h;
        return multi(`A ${P} W space heater runs for ${h} h. Electricity costs ${c}¢ per kWh.`, [{ q: "a) How much energy does it use?", a: B.fmt(E, 3), unit: "kWh", tol: 0.001 }, { q: "b) What does that cost, in cents?", a: B.fmt(E * c, 2), unit: "¢", tol: 0.01 }],
          `a) ${P} W = ${P / 1000} kW, and ${P / 1000} × ${h} = ${B.fmt(E, 3)} kWh. b) ${B.fmt(E, 3)} × ${c}¢ = ${B.fmt(E * c, 2)}¢.`, { d: 3 }); },
      T => { const P = T.pick([60, 100, 500, 1000, 1200, 1500, 2000]), h = T.int(1, 10), E = P / 1000 * h;
        return num(`A ${P} W appliance runs for ${h} h. How much energy does it use, in kWh?`, B.fmt(E, 3), `${P} W = ${P / 1000} kW. E = ${P / 1000} × ${h} = ${B.fmt(E, 3)} kWh.`, { unit: "kWh", tol: 0.001 }); },
      T => { const P = T.pick([500, 1000, 1200, 1500, 2000]), h = T.int(1, 8), c = T.pick([8, 10, 12, 15]), E = P / 1000 * h, cost = E * c;
        return num(`A ${P} W heater runs for ${h} h. Electricity costs ${c}¢ per kWh. What does it cost, in cents?`, B.fmt(cost, 2), `Energy = ${P / 1000} kW × ${h} h = ${B.fmt(E, 2)} kWh. Cost = ${B.fmt(E, 2)} × ${c}¢ = ${B.fmt(cost, 2)}¢.`, { unit: "¢", tol: 0.01, d: 3 }); }] },
    c: { name: "Efficiency", tip: "Efficiency = useful energy out ÷ total energy in × 100%. No device is 100% efficient; some energy becomes heat.", g: [
      T => { const tot = T.int(2, 20) * 100, eff = T.pick([10, 15, 20, 25, 40, 60, 80, 90]), use = tot * eff / 100;
        return num(`A device uses ${tot} J of electrical energy and produces ${use} J of useful energy. What is its efficiency?`, eff, `${use} ÷ ${tot} × 100% = ${eff}%.`, { unit: "%" }); },
      T => tf("An LED bulb is more efficient than an incandescent bulb because it wastes less energy as heat.", true, "LEDs turn a much larger share of their energy into light.")] }
  });

  B.add(K("Science", 9, "Physics", "Static electricity & charging"), {
    a: { name: "Charges & forces", tip: "Like charges repel; opposite charges attract. Charged objects also attract neutral ones. Only electrons move between objects.", g: [bank([
      tf("Two negatively charged balloons will repel each other.", true, "Like charges repel."),
      tf("When you rub a balloon on your hair, protons move from your hair to the balloon.", false, "Only electrons move in charging by friction. Protons stay in the nuclei."),
      tf("A charged object can attract a neutral object.", true, "It pulls the neutral object's charges slightly apart (induced separation), so the near side is attracted."),
      mc("An object becomes positively charged when it…", "Loses electrons", ["Gains electrons", "Gains protons", "Loses protons"], "Losing negative electrons leaves more protons than electrons, so a net positive charge."),
      tf("A positively charged rod and a negatively charged rod will attract each other.", true, "Opposite charges attract."),
      mc("Why do you sometimes get a shock touching a doorknob after walking on carpet?", "Extra electrons you picked up jump to the metal", ["The doorknob is plugged in", "Protons move from your hand", "The carpet stores electricity like a battery"], "Walking on carpet charges you by friction; the charge discharges as a spark to the conductor.")])] },
    b: { name: "Methods of charging", tip: "Friction: electrons transfer between different materials. Contact: the neutral object gets the same charge. Induction: a nearby charge causes the opposite charge (with grounding).", g: [bank([
      mc("A negatively charged rod touches a neutral electroscope. What charge does the electroscope get?", "Negative", ["Positive", "Neutral", "It depends on the colour"], "Charging by contact gives the same charge as the charging object."),
      mc("What is grounding?", "Letting charge flow to or from the Earth to neutralize an object", ["Adding protons to an object", "Rubbing an object on the ground", "Storing charge in a battery"], "The Earth is so large it can give or take electrons, which removes the object's excess charge."),
      mc("In charging by induction, the object ends up with…", "The opposite charge to the charging object", ["The same charge as the charging object", "No charge", "Twice the charge"], "Nearby charge pushes away like electrons; grounding lets them leave (or arrive), leaving the opposite charge.")])] }
  });

  B.add(K("Science", 9, "Physics", "Renewable & non-renewable energy"), {
    a: { name: "Classifying sources", tip: "Renewable sources are replaced naturally as we use them (solar, wind, hydro, geothermal, biomass). Non-renewable sources run out (coal, oil, natural gas, uranium).", g: [
      T => { const src = T.pick([["Solar", true], ["Wind", true], ["Hydroelectric", true], ["Geothermal", true], ["Coal", false], ["Natural gas", false], ["Oil", false], ["Uranium (nuclear)", false]]);
        return mc(`Is ${src[0].toLowerCase()} a renewable or non-renewable energy source?`, src[1] ? "Renewable" : "Non-renewable", [src[1] ? "Non-renewable" : "Renewable", "Neither"], src[1] ? "It's naturally replenished on a human timescale." : "There is a limited supply that took millions of years to form, so it is non-renewable."); }] },
    b: { name: "Impacts", tip: "Burning fossil fuels releases CO₂, a greenhouse gas. Every source has trade-offs: cost, reliability, land use, waste.", g: [bank([
      tf("Burning fossil fuels to make electricity releases carbon dioxide.", true, "Combustion of coal, oil and gas produces CO₂, which contributes to climate change."),
      tf("Nuclear power plants release large amounts of carbon dioxide while operating.", false, "They don't burn fuel, so operating emissions are very low; the main concern is radioactive waste."),
      tf("Solar and wind power produce electricity only some of the time.", true, "They depend on sunshine and wind, so storage or other sources are needed for steady supply.")])] }
  });

  B.add(K("Science", 9, "Physics", "Electrical safety"), {
    a: { name: "Safety devices", tip: "Fuses and circuit breakers cut the circuit if current gets too high. A GFCI cuts power if current leaks (for example through water). The third prong on a plug is the ground.", g: [bank([
      mc("What does a circuit breaker do?", "Stops the current when it gets too high", ["Increases the voltage", "Stores extra electricity", "Makes appliances more efficient"], "Too much current can overheat wires; the breaker opens the circuit to prevent fires."),
      mc("Why are GFCI outlets used in bathrooms and kitchens?", "They cut power quickly if current leaks, for example through water", ["They provide more power", "They are cheaper", "They make the outlet waterproof"], "A ground fault circuit interrupter detects leaking current and shuts off in a fraction of a second."),
      mc("What is the third (round) prong on a plug for?", "Grounding: a safe path for current if there's a fault", ["Extra power", "Holding the plug in", "Making it work faster"], "If a live wire touches the metal case, current flows safely to ground instead of through you."),
      tf("It's safe to remove the third prong of a plug so it fits a two-hole outlet.", false, "That removes the ground, the protection against shocks from a faulty appliance."),
      tf("You should never use electrical devices with wet hands.", true, "Water lowers your skin's resistance, so a much larger current could flow through you."),
      mc("Why shouldn't you overload a power bar with many high-power devices?", "The total current can overheat the wires and start a fire", ["It lowers the voltage to zero", "It wastes batteries", "It makes the devices run faster"], "More devices in parallel draw more total current through the same cord."),
      mc("What should you do if you see a downed power line?", "Stay far away and call for help", ["Move it with a dry stick", "Touch it to check if it's live", "Drive over it carefully"], "Downed lines can still be live and the ground near them can be energized."),
      tf("A fuse that keeps blowing should be replaced with a higher-rated fuse.", false, "That removes the protection. A fuse that keeps blowing means there's a fault or overload to fix.")])] }
  });

  // ---------------- Grade 9: Biology ----------------
  const BIOTIC = ["Grass", "Bacteria", "Mushrooms", "Deer", "Algae", "Earthworms", "Oak trees"], ABIOTIC = ["Sunlight", "Temperature", "Water", "Soil pH", "Rocks", "Wind", "Oxygen in the air"];
  B.add(K("Science", 9, "Biology", "Ecosystems: biotic & abiotic factors"), {
    a: { name: "Biotic & abiotic", tip: "Biotic factors are living things (plants, animals, fungi, bacteria). Abiotic factors are non-living (light, temperature, water, soil, air).", g: [
      T => { const isB = T.r() < 0.5, x = T.pick(isB ? BIOTIC : ABIOTIC);
        return mc(`Is "${x.toLowerCase()}" a biotic or an abiotic factor?`, isB ? "Biotic" : "Abiotic", [isB ? "Abiotic" : "Biotic", "Neither"], isB ? "It's a living organism, so it's biotic." : "It's a non-living part of the environment, so it's abiotic."); },
      T => { const a = T.pick(ABIOTIC), bs = T.shuffle(BIOTIC).slice(0, 3);
        return mc("Which of these is an abiotic factor?", a, bs, `${a} is non-living. The others are living organisms.`); }] },
    b: { name: "Roles in an ecosystem", tip: "Producers make food by photosynthesis. Consumers eat other organisms. Decomposers (bacteria, fungi) break down dead matter and recycle nutrients.", g: [bank([
      mc("What is the role of decomposers?", "They break down dead matter and return nutrients to the soil", ["They make food from sunlight", "They eat only plants", "They hunt other animals"], "Without decomposers, nutrients would stay locked in dead organisms."),
      mc("Which organism is a producer?", "Algae", ["Mushroom", "Rabbit", "Hawk"], "Algae photosynthesize, making their own food. Mushrooms are decomposers."),
      tf("Fungi are producers because they grow in soil.", false, "Fungi can't photosynthesize; most are decomposers that feed on dead material.")])] }
  });

  const CHAINS = [["grass", "grasshopper", "frog", "snake", "hawk"], ["algae", "zooplankton", "small fish", "pike", "osprey"], ["clover", "rabbit", "fox"], ["phytoplankton", "krill", "cod", "seal", "orca"]];
  const LEVELS = ["producer", "primary consumer", "secondary consumer", "tertiary consumer", "quaternary consumer"];
  B.add(K("Science", 9, "Biology", "Food chains & food webs"), {
    a: { name: "Trophic levels", tip: "A food chain starts with a producer. The organism that eats it is the primary consumer, then secondary, then tertiary. Arrows point the way energy flows.", g: [
      T => { const ch = T.pick(CHAINS), i = T.int(0, ch.length - 1), ans = cap(LEVELS[i]);
        return mc(`In the food chain ${ch.join(" → ")}, what is the ${ch[i]}?`, ans, LEVELS.slice(0, ch.length).map(cap).filter(x => x !== ans), `Count from the producer: ${ch.map((o, j) => `${o} = ${LEVELS[j]}`).join(", ")}.`); },
      T => tf("In a food chain, the arrows point from the eater to the thing being eaten.", false, "Arrows show the direction energy flows: from the food to the eater (grass → rabbit).")] },
    b: { name: "Food webs", tip: "A food web links many food chains. Removing one species affects everything connected to it.", g: [bank([
      mc("Why are food webs more stable than single food chains?", "Consumers have other food sources if one species declines", ["They have fewer species", "They contain no producers", "Energy is never lost"], "With several connections, losing one species doesn't remove every predator's food."),
      tf("If a predator is removed from a food web, its prey population usually increases at first.", true, "Fewer predators means less of the prey is eaten, until food or other limits catch up.")])] }
  });

  B.add(K("Science", 9, "Biology", "Energy flow & trophic levels"), {
    a: { name: "The 10% rule", tip: "Only about 10% of the energy at one trophic level is passed to the next; the rest is used for life processes or lost as heat.", g: [
      T => { const E = T.pick([1000, 10000, 20000, 50000, 100000]), n = T.int(2, 4), v = E * Math.pow(0.1, n - 1);
        return num(`Producers in an ecosystem store ${E} kJ of energy. About how much reaches the ${LEVELS[n - 1]}s (10% rule)?`, B.fmt(v, 3), `Each step keeps about 10%: ${E}${Array(n - 1).fill(" × 0.1").join("")} = ${B.fmt(v, 3)} kJ.`, { unit: "kJ", tol: v * 0.001 + 1e-6 }); },
      T => mc("Why are there usually fewer top predators than herbivores?", "Less energy is available at higher trophic levels", ["Top predators reproduce faster", "Herbivores eat more meat", "Energy increases up the chain"], "About 90% of energy is lost at each step, so higher levels can support fewer organisms."),
      T => tf("Most of the energy an animal eats is stored in its body for the next trophic level.", false, "Most is used for movement, growth and keeping warm, and lost as heat; only about 10% is passed on.")] }
  });

  B.add(K("Science", 9, "Biology", "Photosynthesis & cellular respiration"), {
    a: { name: "Photosynthesis", tip: "Photosynthesis: carbon dioxide + water + light energy → glucose + oxygen. It happens in chloroplasts.", g: [bank([
      mc("What are the reactants of photosynthesis?", "Carbon dioxide and water", ["Glucose and oxygen", "Oxygen and water", "Carbon dioxide and glucose"], "Plants take in CO₂ and water and use light energy to make glucose and oxygen."),
      mc("Where does photosynthesis happen?", "In chloroplasts", ["In mitochondria", "In the nucleus", "In the cell wall"], "Chloroplasts contain chlorophyll, which captures light energy."),
      tf("Photosynthesis releases oxygen.", true, "Oxygen is a product of photosynthesis."),
      mc("What is the green pigment that absorbs light for photosynthesis?", "Chlorophyll", ["Glucose", "Hemoglobin", "Keratin"], "Chlorophyll in the chloroplasts absorbs mainly red and blue light."),
      mc("What form of energy does photosynthesis capture?", "Light energy from the Sun", ["Heat from the soil", "Sound energy", "Electrical energy"], "Photosynthesis stores light energy as chemical energy in glucose.")])] },
    b: { name: "Cellular respiration", tip: "Cellular respiration: glucose + oxygen → carbon dioxide + water + energy. It happens in mitochondria, in plants and animals.", g: [bank([
      mc("What are the products of cellular respiration?", "Carbon dioxide, water and energy", ["Glucose and oxygen", "Oxygen and water", "Chlorophyll and glucose"], "Respiration is roughly the reverse of photosynthesis: it releases the energy stored in glucose."),
      tf("Plants carry out cellular respiration, not just photosynthesis.", true, "Plant cells have mitochondria and need energy all the time, day and night."),
      mc("Where does cellular respiration happen?", "In mitochondria", ["In chloroplasts", "In the cell membrane", "In ribosomes"], "Mitochondria release energy from glucose."),
      mc("How are photosynthesis and cellular respiration related?", "The products of one are the reactants of the other", ["They are the same process", "Both happen only in animals", "Both produce oxygen"], "Photosynthesis makes glucose and O₂; respiration uses them and returns CO₂ and water.")])] }
  });

  B.add(K("Science", 9, "Biology", "Water, carbon & nitrogen cycles"), {
    a: { name: "The water cycle", tip: "Evaporation (liquid → vapour), condensation (vapour → droplets, forming clouds), precipitation (rain, snow), and transpiration (water vapour from plant leaves).", g: [bank([
      mc("What is transpiration?", "Water vapour released from plant leaves", ["Water soaking into the ground", "Rain falling from clouds", "Water vapour turning into liquid"], "Plants move water from roots to leaves, where it evaporates."),
      mc("Clouds form mainly by…", "Condensation", ["Evaporation", "Precipitation", "Runoff"], "Rising water vapour cools and condenses into tiny droplets."),
      mc("What is precipitation?", "Water falling from clouds as rain, snow, sleet or hail", ["Water evaporating from oceans", "Water moving through soil", "Water vapour leaving leaves"], "When droplets in clouds get heavy enough, they fall as precipitation."),
      mc("What drives the water cycle?", "Energy from the Sun", ["Earth's magnetic field", "The Moon's light", "Volcanoes"], "Solar energy evaporates water, and gravity brings it back down.")])] },
    b: { name: "Carbon & nitrogen cycles", tip: "Photosynthesis removes CO₂ from the air; respiration, decomposition and burning return it. Bacteria fix nitrogen gas into forms plants can use.", g: [bank([
      mc("Which process removes carbon dioxide from the atmosphere?", "Photosynthesis", ["Cellular respiration", "Burning fossil fuels", "Decomposition"], "Plants take in CO₂ and store the carbon in sugars."),
      tf("Burning fossil fuels adds carbon to the atmosphere that was stored underground for millions of years.", true, "That extra CO₂ is the main driver of recent climate change."),
      mc("How does most nitrogen get from the air into a form plants can use?", "Nitrogen-fixing bacteria convert it", ["Plants absorb N₂ gas through leaves", "Animals breathe it out", "It dissolves in rain only"], "Plants can't use N₂ directly; bacteria (some in root nodules) convert it to compounds like ammonium and nitrates."),
      mc("Which process returns carbon dioxide to the air?", "Cellular respiration", ["Photosynthesis", "Nitrogen fixation", "Condensation"], "Living things release CO₂ when they break down glucose for energy.")])] }
  });

  // ---------------- Grade 9: Earth & Space ----------------
  B.add(K("Science", 9, "Earth & Space", "Earth, Moon & Sun: seasons, phases, eclipses"), {
    a: { name: "Seasons", tip: "Seasons are caused by Earth's tilt (about 23.5°), not its distance from the Sun. The hemisphere tilted toward the Sun gets more direct light and longer days.", g: [bank([
      mc("What causes the seasons?", "The tilt of Earth's axis", ["Earth's distance from the Sun", "The Moon's orbit", "Changes in the Sun's brightness"], "Tilt changes how directly sunlight hits each hemisphere and how long days are."),
      tf("Canada has summer when Earth is closest to the Sun.", false, "Earth is actually closest to the Sun in early January. Seasons come from tilt, not distance."),
      tf("When it's summer in Canada, it's winter in Australia.", true, "The two hemispheres are tilted in opposite directions relative to the Sun.")])] },
    b: { name: "Moon phases", tip: "The Moon reflects sunlight. As it orbits Earth (about 29.5 days for a full cycle of phases), we see different amounts of its lit half.", g: [bank([
      mc("About how long does the Moon take to go through all its phases?", "About 29.5 days", ["About 7 days", "About 365 days", "About 24 hours"], "A full cycle from new moon to new moon takes about 29.5 days."),
      mc("What causes the phases of the Moon?", "We see different amounts of its sunlit half as it orbits Earth", ["Earth's shadow covers part of it", "Clouds block it", "The Moon makes its own light"], "Earth's shadow causes eclipses, not phases."),
      tf("The Moon produces its own light.", false, "It reflects sunlight.")])] },
    c: { name: "Eclipses", tip: "Solar eclipse: the Moon passes between the Sun and Earth (at new moon). Lunar eclipse: Earth's shadow falls on the Moon (at full moon).", g: [bank([
      mc("During a lunar eclipse, what is between the Sun and the Moon?", "Earth", ["The Moon", "The Sun", "Nothing"], "Earth blocks sunlight from reaching the Moon."),
      mc("At which phase can a solar eclipse happen?", "New moon", ["Full moon", "First quarter", "Waning gibbous"], "The Moon must be between the Sun and Earth, which is the new moon position."),
      tf("It's safe to look directly at a partial solar eclipse without eye protection.", false, "Even a small part of the Sun can damage your eyes. Use certified eclipse glasses.")])] }
  });

  B.add(K("Science", 9, "Earth & Space", "The solar system"), {
    a: { name: "Planets", tip: "Order from the Sun: Mercury, Venus, Earth, Mars (rocky), then Jupiter, Saturn, Uranus, Neptune (giants).", g: [
      T => { const P = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"], i = T.int(0, 7), ord = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][i];
        return mc(`Which planet is ${ord} from the Sun?`, P[i], P.filter((x, j) => j !== i && Math.abs(j - i) <= 2), `In order: ${P.join(", ")}.`); },
      T => bank([mc("Which is the largest planet?", "Jupiter", ["Saturn", "Neptune", "Earth"], "Jupiter is more than twice the mass of all the other planets combined."),
        mc("Which planets are the rocky (terrestrial) planets?", "Mercury, Venus, Earth and Mars", ["Jupiter, Saturn, Uranus and Neptune", "Only Earth and Mars", "Venus, Earth, Jupiter and Saturn"], "The four inner planets are small and rocky."),
        mc("What is an astronomical unit (AU)?", "The average Earth–Sun distance, about 150 million km", ["The distance light travels in a year", "The diameter of Earth", "The distance to the Moon"], "1 AU ≈ 1.5 × 10⁸ km, handy for distances within the solar system.")])(T)] }
  });

  B.add(K("Science", 9, "Earth & Space", "Galaxies & distances (light-years)"), {
    a: { name: "Light-years", tip: "A light-year is a distance: how far light travels in a year, about 9.46 trillion km. Looking at an object 100 light-years away, you see light that left it 100 years ago.", g: [
      T => { const d = T.int(4, 2000); return num(`A star is ${d} light-years away. How many years ago did the light we see today leave it?`, d, `Light travels one light-year per year, so it left ${d} years ago.`, { unit: "years", d: 1 }); },
      T => { const d = T.int(2, 50), r = round(d * 9.46, 1); return num(`1 light-year ≈ 9.46 trillion km. How far is ${d} light-years, in trillions of km (one decimal)?`, r.a, `${d} × 9.46 = ${r.a} trillion km.`, { unit: "trillion km", tol: r.tol }); },
      T => tf("A light-year is a unit of time.", false, "Despite the name, a light-year measures distance: how far light goes in one year.")] },
    b: { name: "Galaxies", tip: "We live in the Milky Way, a spiral galaxy of hundreds of billions of stars. The universe contains billions of galaxies.", g: [bank([
      mc("What type of galaxy is the Milky Way?", "Spiral", ["Elliptical", "Irregular", "Ring"], "The Milky Way has spiral arms around a central bulge."),
      tf("The Sun is one of hundreds of billions of stars in the Milky Way.", true, "Estimates are around 100–400 billion stars."),
      mc("Which is the order from smallest to largest?", "Planet, solar system, galaxy, universe", ["Solar system, planet, galaxy, universe", "Galaxy, solar system, planet, universe", "Planet, galaxy, solar system, universe"], "A solar system is inside a galaxy, and galaxies are within the universe.")])] }
  });

  B.add(K("Science", 9, "Earth & Space", "Stars & the star life cycle"), {
    a: { name: "Star life cycles", tip: "Stars form in nebulae and shine by nuclear fusion. Average stars like the Sun become red giants, then white dwarfs. Massive stars become supergiants, explode as supernovae, then leave neutron stars or black holes.", g: [bank([
      mc("Where do stars form?", "In nebulae (clouds of gas and dust)", ["In black holes", "On planets", "In supernovae only"], "Gravity pulls gas and dust together until fusion starts."),
      mc("What will the Sun eventually become after its red giant stage?", "A white dwarf", ["A black hole", "A neutron star", "A supernova"], "The Sun isn't massive enough to explode; it will shed its outer layers and leave a white dwarf."),
      mc("What powers a star?", "Nuclear fusion of hydrogen into helium", ["Burning like a fire", "Nuclear fission of uranium", "Chemical reactions with oxygen"], "In the core, hydrogen nuclei fuse into helium, releasing enormous energy."),
      tf("Only very massive stars end in a supernova.", true, "Stars many times the Sun's mass collapse and explode; smaller stars end as white dwarfs."),
      tf("A star's colour tells us about its surface temperature.", true, "Blue stars are hottest, then white, yellow, orange, and red stars are coolest."),
      mc("What is a light-year a measure of?", "Distance", ["Time", "Brightness", "Mass"], "It's how far light travels in a year, about 9.46 trillion km."),
      mc("What is the Sun?", "A medium-sized star", ["A planet", "A galaxy", "A nebula"], "The Sun is an ordinary main-sequence star, which looks bright only because it's so close."),
      tf("A black hole's gravity is so strong that not even light can escape.", true, "That's why it appears black.")])] }
  });

  // ---------------- Grade 10: Chemistry ----------------
  const MOLEC = [["CO2", "carbon dioxide"], ["CO", "carbon monoxide"], ["N2O4", "dinitrogen tetroxide"], ["PCl5", "phosphorus pentachloride"], ["SO3", "sulfur trioxide"],
    ["CCl4", "carbon tetrachloride"], ["N2O", "dinitrogen monoxide"], ["SF6", "sulfur hexafluoride"], ["P2O5", "diphosphorus pentoxide"], ["NO2", "nitrogen dioxide"]];
  B.add(K("Science", 10, "Chemistry", "Naming ionic & molecular compounds"), {
    a: { name: "Naming ionic compounds", tip: "Name the metal, then the non-metal with -ide (sodium chloride). Polyatomic ions keep their names (calcium carbonate). Don't use prefixes for ionic compounds.", g: [
      T => { const c = T.pick(CATIONS), a = T.pick(ANIONS), f = ionic(c, a), nm = `${c[1]} ${a[1]}`, base = a[1].replace(/ide$/, "");
        return mc(`What is the name of ${sub(f)}?`, nm, [`${c[1]} ${base}`, `${c[1]} ${base}ate`, `${["", "mono", "di", "tri"][f.match(/\d/) ? Number(f.match(/\d/)[0]) : 1] || ""}${c[1]} ${a[1]}`.trim()],
          `Metal first, then the non-metal with -ide: ${nm}. Ionic names don't use prefixes like di- or tri-.`); },
      T => { const c = T.pick(CATIONS.concat([["NH4", "ammonium", 1]])), a = T.pick(POLY), f = ionic(c, a, true);
        return mc(`What is the name of ${sub(f)}?`, `${c[1]} ${a[1]}`, [`${c[1]} ${a[1].replace(/(ate|ide)$/, "ide")}`.replace("hydroxide ide", "hydride"), `${c[1]} ${a[1].replace(/ate$/, "ite")}`, `${c[1]} ${({ OH: "oxide", NO3: "nitride", CO3: "carbide", SO4: "sulfide", PO4: "phosphide" })[a[0]]}`],
          `${a[0]} is the polyatomic ion ${a[1]}, which keeps its name: ${c[1]} ${a[1]}.`, { d: 3 }); }] },
    b: { name: "Naming molecular compounds", tip: "Molecular compounds use prefixes: mono-, di-, tri-, tetra-, penta-, hexa-. Don't use mono- on the first element (carbon dioxide, not monocarbon dioxide).", g: [
      T => { const [f, nm] = T.pick(MOLEC), others = T.shuffle(MOLEC.filter(m => m[1] !== nm)).slice(0, 3).map(m => m[1]);
        return mc(`What is the name of ${sub(f)}?`, nm, others, `Use a prefix for each element's count: ${sub(f)} is ${nm}.`); },
      T => { const [f, nm] = T.pick(MOLEC); return mc(`What is the formula for ${nm}?`, sub(f), T.shuffle(MOLEC.filter(m => m[0] !== f)).slice(0, 3).map(m => sub(m[0])), `The prefixes give the subscripts: ${nm} is ${sub(f)}.`); }] }
  });

  B.add(K("Science", 10, "Chemistry", "Writing chemical formulas"), {
    a: { name: "Ionic formulas", tip: "Balance the charges so the total is zero. Crisscross the charge sizes as subscripts and reduce. Put brackets around a polyatomic ion if you need more than one.", g: [
      T => { const c = T.pick(CATIONS), a = T.pick(ANIONS), f = ionic(c, a);
        return mc(`What is the formula for ${c[1]} ${a[1]}?`, sub(f), [sub(c[0] + a[0]), sub(c[0] + c[2] + a[0] + a[2]), sub(c[0] + (a[2] > 1 ? a[2] : "") + a[0] + (c[2] > 1 ? c[2] : ""))],
          `${c[0]}${sup(chg(c[2], "+"))} and ${a[0]}${sup(chg(a[2], "-"))}: the charges must cancel, giving ${sub(f)}.`); },
      T => { const c = T.pick(CATIONS.filter(x => x[2] > 1)), a = T.pick(POLY.filter(x => x[2] === 1)), f = ionic(c, a, true);
        return mc(`What is the formula for ${c[1]} ${a[1]}?`, sub(f), [sub(c[0] + a[0] + c[2]), sub(c[0] + a[0]), sub(`${c[0]}(${a[0]})${c[2] + 1}`)],
          `${c[0]}${sup(chg(c[2], "+"))} needs ${c[2]} ${a[1]} ions (${a[0]}${sup("-")}). Brackets show the whole ion is repeated: ${sub(f)}.`, { d: 3 }); }] }
  });

  B.add(K("Science", 10, "Chemistry", "Conservation of mass"), {
    a: { name: "Law of conservation of mass", tip: "In a chemical reaction, atoms are rearranged, not created or destroyed, so the total mass of the reactants equals the total mass of the products (in a closed system).", g: [
      T => { const a = T.int(5, 80), b = T.int(5, 80); return num(`${a} g of one reactant reacts completely with ${b} g of another in a sealed container. What is the total mass of the products?`, a + b, `Mass is conserved: ${a} + ${b} = ${a + b} g.`, { unit: "g", d: 1 }); },
      T => { const a = T.int(20, 100), pr = T.int(5, a - 5); return num(`${a} g of calcium carbonate decomposes into calcium oxide and carbon dioxide. If ${pr} g of calcium oxide forms, what mass of carbon dioxide forms?`, a - pr, `Total product mass = ${a} g, so CO₂ = ${a} ${MINUS} ${pr} = ${a - pr} g.`, { unit: "g" }); },
      T => tf("When wood burns in an open fire, the ash weighs less than the wood. This breaks the law of conservation of mass.", false, "Gases (CO₂ and water vapour) escape into the air. If you captured them, the total mass would be the same.")] }
  });

  B.add(K("Science", 10, "Chemistry", "Balancing chemical equations"), {
    a: { name: "Coefficients", tip: "Balance by changing coefficients (the big numbers in front), never subscripts. Count each element on both sides until they match.", g: [
      T => { const e = T.pick(EQS), all = [...e.L.map(x => ["L", x]), ...e.R.map(x => ["R", x])], [, [c, f]] = T.pick(all);
        return num(`Balance: ${eqText(e.L, e.R, true)}. What is the coefficient of ${sub(f)}? (Use the smallest whole numbers.)`, c, `Balanced: ${eqText(e.L, e.R)}. ${c === 1 ? "A coefficient of 1 isn't written." : ""}`, { d: e.L.length + e.R.length > 3 ? 3 : 2 }); }] },
    b: { name: "Checking balance", tip: "An equation is balanced when every element has the same number of atoms on both sides.", g: [
      T => { const e = T.pick(EQS), good = T.r() < 0.5; let L = e.L, R = e.R;
        if (!good) { const side = T.pick(["L", "R"]), arr = (side === "L" ? L : R).map(x => x.slice()), i = T.int(0, arr.length - 1); arr[i][0] += T.pick([1, 2]); if (side === "L") L = arr; else R = arr; if (balanced(L, R)) return null; }
        return tf(`This equation is balanced: ${eqText(L, R)}`, good, good ? "Counting each element, both sides match." : `Not balanced. The balanced version is ${eqText(e.L, e.R)}.`); },
      T => tf("You can balance H₂ + O₂ → H₂O by changing it to H₂ + O₂ → H₂O₂.", false, "Changing a subscript changes the substance (H₂O₂ is hydrogen peroxide). Change coefficients instead: 2H₂ + O₂ → 2H₂O.")] }
  });

  B.add(K("Science", 10, "Chemistry", "Types of chemical reactions"), {
    a: { name: "Classifying reactions", tip: "Synthesis: A + B → AB. Decomposition: AB → A + B. Single displacement: A + BC → AC + B. Double displacement: AB + CD → AD + CB. Combustion: a fuel + O₂ → CO₂ + H₂O.", g: [
      T => { const types = T.shuffle(["Synthesis", "Decomposition", "Single displacement", "Double displacement", "Combustion"]).slice(0, 4), es = types.map(ty => T.pick(EQS.filter(e => e.type === ty)));
        return match("Match each reaction to its type.", es.map(e => [eqText(e.L, e.R), e.type]), "Synthesis: A + B → AB. Decomposition: AB → A + B. Single displacement: A + BC → AC + B. Double displacement: AB + CD → AD + CB. Combustion: fuel + O₂ → CO₂ + H₂O.", { d: 3 }); },
      T => { const e = T.pick(EQS), types = ["Synthesis", "Decomposition", "Single displacement", "Double displacement", "Combustion"];
        return mc(`What type of reaction is this? ${eqText(e.L, e.R)}`, e.type, types.filter(x => x !== e.type), {
          Synthesis: "Two reactants combine into one product.", Decomposition: "One reactant breaks into two or more products.", "Single displacement": "An element replaces another element in a compound.",
          "Double displacement": "Two compounds swap partners.", Combustion: "A hydrocarbon reacts with oxygen to make carbon dioxide and water." }[e.type]); }] }
  });

  B.add(K("Science", 10, "Chemistry", "Acids & bases"), {
    a: { name: "Properties & indicators", tip: "Acids taste sour, turn blue litmus red and have pH below 7. Bases taste bitter, feel slippery, turn red litmus blue and have pH above 7.", g: [bank([
      mc("What colour does blue litmus paper turn in an acid?", "Red", ["Blue (no change)", "Green", "Pink"], "Acids turn blue litmus red."),
      mc("What colour does red litmus paper turn in a base?", "Blue", ["Red (no change)", "Yellow", "Colourless"], "Bases turn red litmus blue."),
      mc("Phenolphthalein turns pink in…", "A base", ["An acid", "Pure water", "Any solution"], "Phenolphthalein is colourless in acids and neutral solutions and pink in bases."),
      tf("Acids produce hydrogen ions (H⁺) in water.", true, "That's the defining property of an Arrhenius acid. Bases produce hydroxide ions (OH⁻)."),
      mc("Which is a base?", "NaOH (sodium hydroxide)", ["HCl (hydrochloric acid)", "H₂SO₄ (sulfuric acid)", "CH₃COOH (acetic acid)"], "Hydroxides of metals are bases.")])] },
    b: { name: "Naming acids", tip: "Hydrogen + -ide ion → hydro…ic acid (HCl is hydrochloric acid). Hydrogen + -ate ion → …ic acid (H₂SO₄ is sulfuric acid, HNO₃ is nitric acid).", g: [bank([
      mc("What is the name of HCl dissolved in water?", "Hydrochloric acid", ["Chloric acid", "Hydrogen chlorate", "Chlorous acid"], "Chloride → hydro…ic acid: hydrochloric acid."),
      mc("What is the formula of nitric acid?", "HNO₃", ["HNO₂", "HN", "H₃N"], "Nitrate (NO₃⁻) → nitric acid, HNO₃."),
      mc("What is the name of H₂SO₄?", "Sulfuric acid", ["Hydrosulfuric acid", "Sulfurous acid", "Hydrogen sulfide"], "Sulfate (SO₄²⁻) → sulfuric acid.")])] }
  });

  B.add(K("Science", 10, "Chemistry", "pH & neutralization"), {
    a: { name: "The pH scale", tip: "pH 0–14: below 7 is acidic, 7 is neutral, above 7 is basic. Each step of 1 is a 10× change: pH 3 is 10 times more acidic than pH 4.", g: [
      T => { const v = T.int(0, 14), ans = v < 7 ? "Acidic" : v === 7 ? "Neutral" : "Basic"; return mc(`A solution has a pH of ${v}. It is:`, ans, ["Acidic", "Neutral", "Basic"].filter(x => x !== ans), `Below 7 is acidic, 7 is neutral, above 7 is basic.`, { d: 1 }); },
      T => { const a = T.int(1, 5), b = a + T.int(1, 3); return num(`How many times more acidic is a solution with pH ${a} than one with pH ${b}?`, Math.pow(10, b - a), `Each pH unit is a factor of 10: 10${sup(b - a)} = ${Math.pow(10, b - a)}. Saying ${b - a} times is a common mistake.`, { d: 3 }); }] },
    b: { name: "Neutralization", tip: "Acid + base → salt + water. For example, HCl + NaOH → NaCl + H₂O.", g: [bank([
      mc("What are the products when an acid neutralizes a base?", "A salt and water", ["Hydrogen gas only", "Carbon dioxide and oxygen", "Another acid"], "Neutralization: acid + base → salt + water."),
      mc("Why do people take antacid tablets for heartburn?", "The base in them neutralizes excess stomach acid", ["They add more acid", "They are salts with pH 7", "They kill bacteria"], "Antacids contain weak bases such as calcium carbonate."),
      tf("Adding a base to an acid raises the pH toward 7.", true, "The base neutralizes H⁺ ions, so the solution becomes less acidic.")])] }
  });

  // ---------------- Grade 10: Biology ----------------
  const ORG = [["Nucleus", "Contains DNA and controls the cell's activities"], ["Mitochondria", "Release energy from glucose (cellular respiration)"], ["Chloroplast", "Carry out photosynthesis"],
    ["Ribosome", "Make proteins"], ["Cell membrane", "Controls what enters and leaves the cell"], ["Cell wall", "Supports and protects plant cells"], ["Vacuole", "Stores water and nutrients"]];
  B.add(K("Science", 10, "Biology", "Cell structure & organelles"), {
    a: { name: "Organelle functions", tip: "Nucleus: DNA and control. Mitochondria: energy. Chloroplasts: photosynthesis. Ribosomes: proteins. Membrane: controls entry and exit. Cell wall: support (plants).", g: [
      T => { const pick = T.shuffle(ORG).slice(0, 4); return match("Match each organelle to its job.", pick.map(([o, f]) => [o, f]), pick.map(([o, f]) => `${o}: ${f.toLowerCase()}`).join(". ") + ".", { d: 2 }); },
      T => { const [o, f] = T.pick(ORG); return mc(`What is the main job of the ${o.toLowerCase()}?`, f, T.shuffle(ORG.filter(x => x[0] !== o)).slice(0, 3).map(x => x[1]), `${o}: ${f.toLowerCase()}.`); },
      T => { const [o, f] = T.pick(ORG); return mc(`Which organelle does this: ${f.toLowerCase()}?`, o, T.shuffle(ORG.filter(x => x[0] !== o)).slice(0, 3).map(x => x[0]), `That's the ${o.toLowerCase()}.`); }] },
    b: { name: "Plant vs animal cells", tip: "Plant cells have a cell wall, chloroplasts and one large central vacuole. Animal cells have none of these, but both have a nucleus, membrane, mitochondria and ribosomes.", g: [bank([
      tf("Animal cells have a cell wall.", false, "Only plant (and fungal and bacterial) cells have a cell wall. Animal cells have just a membrane."),
      tf("Plant cells have mitochondria.", true, "Plants need cellular respiration too, so their cells have mitochondria as well as chloroplasts."),
      mc("Which structure is found in plant cells but not animal cells?", "Chloroplast", ["Nucleus", "Mitochondrion", "Cell membrane"], "Chloroplasts let plant cells photosynthesize.")])] }
  });

  B.add(K("Science", 10, "Biology", "Specialized cells & tissues"), {
    a: { name: "Animal tissues", tip: "Four main animal tissues: epithelial (covers and lines), connective (supports and connects: bone, blood, fat), muscle (moves) and nervous (sends signals).", g: [bank([
      mc("Which type of tissue is blood?", "Connective tissue", ["Epithelial tissue", "Muscle tissue", "Nervous tissue"], "Blood, bone and fat are all connective tissues."),
      mc("Which tissue covers the body and lines organs?", "Epithelial tissue", ["Connective tissue", "Muscle tissue", "Nervous tissue"], "Epithelial tissue forms the skin and organ linings."),
      mc("Which tissue carries electrical signals?", "Nervous tissue", ["Muscle tissue", "Connective tissue", "Epithelial tissue"], "Neurons send electrical signals around the body.")])] },
    b: { name: "Plant tissues", tip: "Dermal tissue covers the plant. Vascular tissue transports: xylem carries water up from the roots, phloem carries sugars. Ground tissue does photosynthesis and storage.", g: [bank([
      mc("What does xylem carry?", "Water and minerals up from the roots", ["Sugars from the leaves", "Oxygen to the roots", "Chlorophyll"], "Xylem moves water upward; phloem moves sugars."),
      mc("What does phloem carry?", "Sugars made in the leaves", ["Water from the roots only", "Carbon dioxide", "Soil"], "Phloem distributes the food made by photosynthesis."),
      tf("Specialized cells develop from stem cells.", true, "Stem cells can divide and differentiate into specialized cells such as nerve or muscle cells.")])] },
    c: { name: "Levels of organization", tip: "Cells → tissues → organs → organ systems → organism.", g: [bank([
      mc("Which is the correct order from smallest to largest?", "Cell, tissue, organ, organ system", ["Tissue, cell, organ, organ system", "Cell, organ, tissue, organ system", "Organ, tissue, cell, organ system"], "Cells form tissues; tissues form organs; organs work together in organ systems."),
      mc("The stomach is an example of a(n)…", "Organ", ["Tissue", "Cell", "Organ system"], "The stomach is made of several tissues working together, so it's an organ.")])] }
  });

  B.add(K("Science", 10, "Biology", "Digestive system"), {
    a: { name: "The digestive tract", tip: "Food travels: mouth → esophagus → stomach → small intestine → large intestine. Most digestion and absorption happens in the small intestine.", g: [bank([
      mc("Where are most nutrients absorbed?", "Small intestine", ["Stomach", "Large intestine", "Esophagus"], "The small intestine's villi give a huge surface area for absorption."),
      mc("What is the main job of the large intestine?", "Absorbing water", ["Breaking down protein", "Making bile", "Chewing food"], "The large intestine absorbs water and forms feces."),
      mc("Which order does food follow?", "Mouth, esophagus, stomach, small intestine, large intestine", ["Mouth, stomach, esophagus, small intestine, large intestine", "Mouth, esophagus, small intestine, stomach, large intestine", "Mouth, esophagus, stomach, large intestine, small intestine"], "The small intestine comes before the large intestine."),
      tf("Villi increase the surface area of the small intestine.", true, "More surface area means faster absorption of nutrients into the blood."),
      mc("Where does protein digestion begin?", "In the stomach", ["In the mouth", "In the large intestine", "In the esophagus"], "Stomach acid and the enzyme pepsin start breaking down proteins."),
      mc("Where does chemical digestion of starch begin?", "In the mouth", ["In the stomach", "In the large intestine", "In the liver"], "Saliva contains amylase, an enzyme that starts breaking starch into sugars."),
      mc("What moves food down the esophagus?", "Peristalsis (waves of muscle contractions)", ["Gravity only", "Villi", "Stomach acid"], "Smooth muscle squeezes food along; you can even swallow upside down."),
      mc("What does the liver make that helps digest fats?", "Bile", ["Saliva", "Insulin", "Stomach acid"], "Bile (stored in the gallbladder) breaks fat into small droplets in the small intestine.")])] }
  });

  B.add(K("Science", 10, "Biology", "Circulatory & respiratory systems"), {
    a: { name: "Blood vessels & the heart", tip: "Arteries carry blood away from the heart; veins carry it back. Capillaries are where exchange happens. The right side of the heart pumps blood to the lungs.", g: [bank([
      mc("Which vessels carry blood away from the heart?", "Arteries", ["Veins", "Capillaries", "Villi"], "Arteries = away. Veins return blood to the heart."),
      mc("Where are gases and nutrients exchanged with body cells?", "Capillaries", ["Arteries", "Veins", "Heart valves"], "Capillary walls are one cell thick, so substances pass through easily."),
      mc("Where does the right side of the heart pump blood?", "To the lungs", ["To the rest of the body", "To the brain only", "To the liver"], "The right side sends oxygen-poor blood to the lungs; the left side pumps oxygen-rich blood to the body."),
      mc("How many chambers does the human heart have?", "Four", ["Two", "Three", "Six"], "Two atria (top) and two ventricles (bottom)."),
      mc("Which blood cells carry oxygen?", "Red blood cells", ["White blood cells", "Platelets", "Plasma"], "Red blood cells contain hemoglobin, which binds oxygen."),
      tf("Veins have valves that stop blood from flowing backward.", true, "Blood pressure in veins is low, so valves keep blood moving toward the heart.")])] },
    b: { name: "Breathing & gas exchange", tip: "Air moves through the trachea and bronchi to the alveoli, tiny air sacs where oxygen enters the blood and carbon dioxide leaves.", g: [bank([
      mc("Where does gas exchange happen in the lungs?", "Alveoli", ["Trachea", "Bronchi", "Diaphragm"], "The alveoli are surrounded by capillaries with very thin walls."),
      mc("What happens when the diaphragm contracts?", "It moves down and air is drawn into the lungs", ["Air is pushed out of the lungs", "The heart beats faster", "The trachea closes"], "The chest cavity gets bigger, pressure drops, and air flows in."),
      tf("The respiratory and circulatory systems work together to deliver oxygen to cells.", true, "The lungs load oxygen into the blood and the heart pumps it to every cell.")])] }
  });

  // ---------------- Grade 10: Earth & Space (climate) ----------------
  B.add(K("Science", 10, "Earth & Space", "Weather vs climate"), {
    a: { name: "Weather or climate?", tip: "Weather is short-term conditions (today, this week). Climate is the average pattern over a long time, usually 30 years or more.", g: [
      T => { const x = T.pick([["It is raining in Toronto today.", "Weather"], ["Ottawa's average January temperature is about −10 °C.", "Climate"], ["A thunderstorm is forecast for tomorrow.", "Weather"],
        ["Vancouver has mild, wet winters.", "Climate"], ["It snowed 20 cm last night.", "Weather"], ["The Arctic has long, cold winters.", "Climate"],
        ["The wind is gusting to 60 km/h this afternoon.", "Weather"], ["Southern Ontario usually gets warm, humid summers.", "Climate"], ["There is a heat warning for Windsor this weekend.", "Weather"], ["Deserts receive very little rain year after year.", "Climate"]]);
        return mc(`Weather or climate? "${x[0]}"`, x[1], [x[1] === "Weather" ? "Climate" : "Weather", "Neither"], x[1] === "Weather" ? "It describes conditions at a specific, short time." : "It describes a long-term average pattern."); },
      T => tf("One unusually cold winter proves that the climate is not warming.", false, "A single season is weather. Climate change is about long-term trends over decades.")] }
  });

  B.add(K("Science", 10, "Earth & Space", "The greenhouse effect"), {
    a: { name: "How it works", tip: "Sunlight warms Earth's surface, which gives off infrared radiation. Greenhouse gases (CO₂, methane, water vapour, nitrous oxide) absorb and re-emit some of it, keeping Earth warm.", g: [bank([
      mc("Which is a greenhouse gas?", "Methane (CH₄)", ["Nitrogen (N₂)", "Oxygen (O₂)", "Argon (Ar)"], "Methane traps heat strongly. N₂ and O₂ make up most of the air but are not greenhouse gases."),
      tf("Without any greenhouse effect, Earth would be much colder.", true, "The natural greenhouse effect keeps the average temperature around 15 °C instead of about −18 °C."),
      mc("What kind of radiation do greenhouse gases absorb?", "Infrared radiation given off by Earth", ["Visible light from the Moon", "Radio waves", "X-rays from the core"], "The warm surface gives off infrared, which these gases absorb and re-emit."),
      tf("The enhanced greenhouse effect is caused mainly by human activities that add greenhouse gases.", true, "Burning fossil fuels, deforestation and agriculture have raised CO₂ and methane levels."),
      mc("Which greenhouse gas has increased the most because of burning fossil fuels?", "Carbon dioxide", ["Oxygen", "Nitrogen", "Helium"], "Burning coal, oil and gas releases CO₂ that was stored underground."),
      mc("Which human activity releases large amounts of methane?", "Raising cattle and landfills", ["Planting trees", "Using solar panels", "Riding a bicycle"], "Cattle digestion and decomposing waste in landfills produce methane."),
      tf("Cutting down forests can increase atmospheric carbon dioxide.", true, "Trees store carbon; clearing and burning them releases it, and fewer trees remove less CO₂."),
      mc("About how much has atmospheric CO₂ risen since before the industrial era?", "By roughly half (from about 280 ppm to over 400 ppm)", ["It has not changed", "It has doubled every decade", "It has fallen slightly"], "Measurements show CO₂ rose from about 280 ppm to over 420 ppm.")])] }
  });

  B.add(K("Science", 10, "Earth & Space", "Effects & feedback loops"), {
    a: { name: "Feedback loops", tip: "A positive feedback loop amplifies a change. Example: warming melts ice → darker surfaces absorb more sunlight → more warming.", g: [bank([
      mc("Melting sea ice leads to more warming because…", "Dark ocean water absorbs more sunlight than white ice", ["Ice releases carbon dioxide", "Water reflects more sunlight", "Melting ice cools the air"], "Ice has a high albedo (reflects sunlight); open water absorbs more, causing more warming."),
      mc("What is albedo?", "How much sunlight a surface reflects", ["The amount of CO₂ in the air", "The temperature of the ocean", "The thickness of the ozone layer"], "Snow and ice have high albedo; forests and oceans have low albedo."),
      tf("Thawing permafrost can release methane, which causes more warming.", true, "That's a positive feedback loop: warming → thaw → methane → more warming."),
      mc("Which is an example of a negative (balancing) feedback?", "More plant growth from extra CO₂ absorbs some of that CO₂", ["Melting ice exposes darker water", "Thawing permafrost releases methane", "Warmer air holds more water vapour, which traps more heat"], "A negative feedback reduces the original change; the others amplify warming."),
      tf("Warmer air can hold more water vapour, a greenhouse gas, which adds to warming.", true, "That's a positive feedback loop."),
      mc("Which surface has the highest albedo?", "Fresh snow", ["Ocean water", "Asphalt", "Forest"], "Fresh snow reflects most of the sunlight that hits it."),
      tf("Rising sea levels are caused partly by water expanding as it warms.", true, "Thermal expansion and melting land ice both raise sea level."),
      mc("How can climate change affect Canadian ecosystems?", "Species ranges shift north as temperatures rise", ["All species become more common", "Winters get longer", "Ice cover increases"], "Warmer conditions let southern species move north and stress cold-adapted ones.")])] }
  });

  // ---------------- Grade 10: Physics (light) ----------------
  const N = [["water", 1.33], ["glass", 1.50], ["diamond", 2.42], ["ethanol", 1.36], ["acrylic", 1.49]];
  B.add(K("Science", 10, "Physics", "Refraction & Snell's law"), {
    a: { name: "Index of refraction", tip: "n = c ÷ v, where c = 3.00 × 10⁸ m/s is the speed of light in a vacuum. A larger n means light travels slower in that material.", g: [
      T => { const [m, n] = T.pick(N), r = round(3.00 / n, 2); return num(`Light enters ${m} (n = ${n.toFixed(2)}). What is its speed there, in units of 10⁸ m/s (two decimals)?`, r.a, `v = c ÷ n = 3.00 ÷ ${n.toFixed(2)} ≈ ${r.a} × 10⁸ m/s.`, { unit: "× 10⁸ m/s", tol: 0.011, check: `3/${n}` }); },
      T => { const v = T.pick([2.00, 2.25, 1.24, 2.20, 1.95]), r = round(3.00 / v, 2); return num(`Light travels at ${v.toFixed(2)} × 10⁸ m/s in a material. What is its index of refraction (two decimals)?`, r.a, `n = c ÷ v = 3.00 ÷ ${v.toFixed(2)} ≈ ${r.a}.`, { tol: 0.011, check: `3/${v}` }); }] },
    b: { name: "Snell's law", tip: "n₁ sin θ₁ = n₂ sin θ₂. Angles are measured from the normal. Light entering a slower (higher n) material bends toward the normal.", g: [
      T => { const [m, n] = T.pick(N), a = T.int(15, 70), r = round(Math.asin(Math.sin(a * Math.PI / 180) / n) * 180 / Math.PI, 1);
        return num(`Light goes from air (n = 1.00) into ${m} (n = ${n.toFixed(2)}) at ${a}° to the normal. What is the angle of refraction, to one decimal?`, r.a, `sin θ₂ = 1.00 × sin ${a}° ÷ ${n.toFixed(2)}, so θ₂ ≈ ${r.a}°. It bends toward the normal.`, { unit: "°", tol: 0.15, check: `asin(sin(${a})/${n})`, d: 3 }); },
      T => tf("When light passes from air into water, it bends away from the normal.", false, "Light slows down in water, so it bends toward the normal.")] }
  });

  B.add(K("Science", 10, "Physics", "Total internal reflection"), {
    a: { name: "Critical angle", tip: "Going from a higher n to a lower n, beyond the critical angle all light reflects. Into air: sin θc = 1.00 ÷ n.", g: [
      T => { const [m, n] = T.pick(N), r = round(Math.asin(1 / n) * 180 / Math.PI, 1);
        return num(`What is the critical angle for light going from ${m} (n = ${n.toFixed(2)}) into air, to one decimal?`, r.a, `sin θc = 1.00 ÷ ${n.toFixed(2)}, so θc ≈ ${r.a}°.`, { unit: "°", tol: 0.15, check: `asin(1/${n})` }); }] },
    b: { name: "Conditions & uses", tip: "Total internal reflection needs: light going into a medium with lower n, and an angle of incidence bigger than the critical angle. Used in optical fibres and why diamonds sparkle.", g: [bank([
      tf("Total internal reflection can happen when light goes from air into glass.", false, "It only happens going from a higher index to a lower index, such as glass into air."),
      mc("What everyday technology relies on total internal reflection?", "Optical fibres for internet cables", ["Plane mirrors", "Radio antennas", "Solar panels"], "Light bounces along inside the fibre without escaping."),
      mc("Why do diamonds sparkle so much?", "Their high index gives a small critical angle, so light reflects inside many times", ["They glow on their own", "They absorb all light", "They have a low index of refraction"], "Diamond's n ≈ 2.42 gives a critical angle of about 24°.")])] }
  });

  B.add(K("Science", 10, "Physics", "Reflection & plane mirrors"), {
    a: { name: "Law of reflection", tip: "The angle of incidence equals the angle of reflection, both measured from the normal (the line at 90° to the mirror).", g: [
      T => { const a = T.int(10, 80); return num(`A ray hits a mirror at an angle of incidence of ${a}°. What is the angle of reflection?`, a, `The law of reflection: angle of reflection = angle of incidence = ${a}°.`, { unit: "°", d: 1 }); },
      T => { const a = T.int(10, 80); return num(`A ray makes a ${a}° angle with the surface of a mirror. What is the angle of reflection (from the normal)?`, 90 - a, `Angles are measured from the normal: 90 ${MINUS} ${a} = ${90 - a}°. Using the angle to the mirror is a common mistake.`, { unit: "°", d: 3 }); }] },
    b: { name: "Plane mirror images", tip: "Plane mirror images (SALT): same Size, upright Attitude, same distance behind the mirror (Location), virtual Type.", g: [
      T => { const d = T.int(1, 10); return num(`You stand ${d} m in front of a plane mirror. How far is your image from you?`, 2 * d, `The image is ${d} m behind the mirror, so it's ${d} + ${d} = ${2 * d} m from you.`, { unit: "m", d: 2 }); },
      T => bank([mc("What type of image does a plane mirror make?", "Virtual, upright, same size", ["Real, inverted, smaller", "Real, upright, larger", "Virtual, inverted, same size"], "Light doesn't actually come from behind the mirror, so the image is virtual."),
        tf("A plane mirror image is laterally inverted (left and right appear swapped).", true, "That's why text looks backwards in a mirror.")])(T)] }
  });

  B.add(K("Science", 10, "Physics", "Curved mirrors"), {
    a: { name: "Concave & convex mirrors", tip: "Concave (converging) mirrors can make real or virtual images. Convex (diverging) mirrors always make virtual, upright, smaller images and give a wide view.", g: [bank([
      mc("Why are convex mirrors used for store security and car side mirrors?", "They give a wide field of view", ["They make objects look larger", "They make real images", "They focus light to a point"], "Convex mirrors spread reflected light out, showing a larger area."),
      mc("Which mirror can focus sunlight to a point?", "Concave mirror", ["Convex mirror", "Plane mirror"], "A concave mirror converges parallel rays to its focal point."),
      tf("A convex mirror always forms a virtual, upright, smaller image.", true, "Reflected rays spread out, so the image is always behind the mirror and reduced.")])] },
    b: { name: "The mirror equation", tip: "1/f = 1/dₒ + 1/dᵢ, and magnification m = hᵢ/hₒ = −dᵢ/dₒ. For a concave mirror with the object beyond F, the image is real (positive dᵢ).", g: [
      T => { const f = T.int(5, 20), dO = f + T.int(3, 30), di = 1 / (1 / f - 1 / dO), r = round(di, 1);
        return num(`An object is ${dO} cm from a concave mirror with focal length ${f} cm. Where is the image, to one decimal?`, r.a, `1/dᵢ = 1/${f} − 1/${dO}, so dᵢ ≈ ${r.a} cm (real, in front of the mirror).`, { unit: "cm", tol: r.tol, check: `1/(1/${f}-1/${dO})`, d: 3 }); }] }
  });

  B.add(K("Science", 10, "Physics", "Lenses & the human eye"), {
    a: { name: "The thin lens equation", tip: "1/f = 1/dₒ + 1/dᵢ. Magnification m = hᵢ/hₒ = −dᵢ/dₒ. A converging lens with the object beyond F makes a real, inverted image.", g: [
      T => { const f = T.int(5, 20), dO = f + T.int(3, 30), di = 1 / (1 / f - 1 / dO), r = round(di, 1), m = round(di / dO, 2);
        return multi(`An object is ${dO} cm from a converging lens with a focal length of ${f} cm.`, [{ q: "a) How far from the lens is the image (one decimal)?", a: r.a, unit: "cm", tol: r.tol, check: `1/(1/${f}-1/${dO})` }, { q: "b) What is the size of the magnification, dᵢ ÷ dₒ (two decimals)?", a: m.a, tol: 0.011, check: `(1/(1/${f}-1/${dO}))/${dO}` }],
          `a) 1/dᵢ = 1/${f} − 1/${dO}, so dᵢ ≈ ${r.a} cm. b) m = dᵢ ÷ dₒ = ${r.a} ÷ ${dO} ≈ ${m.a}.`, { d: 3 }); },
      T => { const f = T.int(5, 20), dO = f + T.int(3, 30), di = 1 / (1 / f - 1 / dO), r = round(di, 1);
        return num(`An object is ${dO} cm from a converging lens with focal length ${f} cm. How far from the lens is the image, to one decimal?`, r.a, `1/dᵢ = 1/${f} − 1/${dO}, so dᵢ ≈ ${r.a} cm.`, { unit: "cm", tol: r.tol, check: `1/(1/${f}-1/${dO})`, d: 3 }); },
      T => { const ho = T.int(2, 10), m = T.pick([0.5, 1.5, 2, 2.5, 3]), hi = ho * m; return num(`An object ${ho} cm tall forms an image ${B.fmt(hi, 2)} cm tall. What is the size of the magnification?`, B.fmt(m, 2), `m = hᵢ ÷ hₒ = ${B.fmt(hi, 2)} ÷ ${ho} = ${m}.`, { tol: 0.01 }); }] },
    b: { name: "The eye & vision correction", tip: "The cornea and lens focus light on the retina. Nearsighted (myopia): image forms in front of the retina, corrected with a diverging lens. Farsighted (hyperopia): behind it, corrected with a converging lens.", g: [bank([
      mc("Which lens corrects nearsightedness?", "Diverging (concave) lens", ["Converging (convex) lens", "Plane glass", "No lens can"], "The eye focuses too strongly; a diverging lens spreads light so the image moves back onto the retina."),
      mc("Where does the eye form an image?", "On the retina", ["On the cornea", "On the iris", "On the pupil"], "The retina's light-sensitive cells detect the image."),
      tf("The image formed on the retina is upside down.", true, "The eye's lens makes a real, inverted image; the brain interprets it as upright.")])] }
  });

  B.add(K("Science", 10, "Physics", "The electromagnetic spectrum"), {
    a: { name: "Order of the spectrum", tip: "From longest wavelength (lowest frequency, lowest energy) to shortest: radio, microwave, infrared, visible, ultraviolet, X-ray, gamma.", g: [
      T => { const U = T.shuffle([["Radio waves", "Broadcasting radio and TV"], ["Microwaves", "Heating food and cell signals"], ["Infrared", "TV remotes and thermal cameras"], ["Ultraviolet", "Sterilizing equipment"], ["X-rays", "Imaging bones"], ["Gamma rays", "Treating cancer"]]).slice(0, 4);
        return match("Match each type of EM radiation to a common use.", U, U.map(([a, b]) => `${a}: ${b.toLowerCase()}`).join(". ") + ".", { d: 2 }); },
      T => { const S = ["radio waves", "microwaves", "infrared", "visible light", "ultraviolet", "X-rays", "gamma rays"], i = T.int(0, 5), j = T.int(i + 1, 6), hi = T.r() < 0.5;
        const ans = hi ? S[j] : S[i];
        return mc(`Which has ${hi ? "higher" : "lower"} frequency: ${S[i]} or ${S[j]}?`, cap(ans), [cap(hi ? S[i] : S[j]), "They have the same frequency"], `Order from low to high frequency: ${S.join(", ")}.`); },
      T => bank([tf("All electromagnetic waves travel at the same speed in a vacuum.", true, "They all travel at the speed of light, 3.00 × 10⁸ m/s."),
        mc("Which colour of visible light has the longest wavelength?", "Red", ["Violet", "Green", "Blue"], "ROYGBIV goes from longest (red) to shortest (violet) wavelength."),
        mc("Which type of EM radiation causes sunburn?", "Ultraviolet", ["Infrared", "Radio waves", "Microwaves"], "UV has enough energy to damage skin cells.")])(T)] }
  });

  B.add(K("Science", 10, "Physics", "Properties & sources of light"), {
    a: { name: "Light sources", tip: "Incandescent: light from heat. Fluorescent: UV makes a coating glow. LED: electricity directly produces light. Bioluminescence: light from living things.", g: [bank([
      mc("How does an incandescent bulb produce light?", "A filament gets hot enough to glow", ["A chemical reaction in living cells", "Electricity passes through a semiconductor", "UV light hits a coating"], "Incandescence is light from heat, which wastes a lot of energy."),
      mc("Fireflies produce light by…", "Bioluminescence", ["Incandescence", "Fluorescence", "Reflection"], "A chemical reaction in the firefly's body produces light."),
      tf("Light can travel through a vacuum.", true, "Unlike sound, light doesn't need a medium; that's how sunlight reaches Earth."),
      mc("How does an LED produce light?", "Electricity passes through a semiconductor", ["A filament gets very hot", "A gas is burned", "UV light hits a coating"], "Light-emitting diodes convert electricity directly into light, wasting little as heat."),
      mc("How does a fluorescent tube produce light?", "UV light from mercury vapour makes a coating glow", ["A filament burns", "A chemical reaction in cells", "Sunlight is stored and released"], "Electricity excites mercury vapour; the UV makes the phosphor coating fluoresce."),
      mc("Which is a luminous object?", "The Sun", ["The Moon", "A mirror", "A white wall"], "Luminous objects produce their own light; the others only reflect light."),
      tf("Light travels in straight lines until something changes its path.", true, "That's the ray model of light; shadows form because light can't bend around objects."),
      mc("How fast does light travel in a vacuum?", "About 3.00 × 10⁸ m/s", ["About 340 m/s", "About 3.00 × 10³ m/s", "It is instantaneous"], "Light is about a million times faster than sound in air (about 340 m/s).")])] }
  });
})(MentoBank._b);
