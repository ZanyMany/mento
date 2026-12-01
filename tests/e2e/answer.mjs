// Shared helper for browser tests: answer the current quiz question, correctly or not.
export async function answerCurrent(page, correct = true) {
  const q = await page.evaluate(() => Q.t.qs[Q.cur]);
  const ty = q.ty || "mc";
  if (ty === "match") {
    const sels = await page.$$("#qOpts select");
    for (let i = 0; i < sels.length; i++) {
      const want = correct ? q.pairs[i][1] : q.pairs[(i + 1) % q.pairs.length][1];
      await sels[i].selectOption({ label: want });
    }
    await page.click("#qSubmit");
  } else if (ty === "multi") {
    const ins = await page.$$("#qOpts input");
    for (let i = 0; i < ins.length; i++) await ins[i].fill(correct ? q.parts[i].a : "-99999");
    await page.click("#qSubmit");
  } else if (ty === "num" || ty === "fill") {
    await page.fill("#qIn", correct ? q.a : (ty === "num" ? "-99999" : "zzz"));
    await page.click("#qSubmit");
  } else {
    const opts = await page.$$eval("#qOpts .opt", els => els.map(e => e.dataset.v));
    const pick = correct ? q.a : opts.find(o => o !== q.a);
    await page.click(`#qOpts .opt[data-v="${pick.replace(/"/g, '\\"')}"]`);
  }
  return q;
}
