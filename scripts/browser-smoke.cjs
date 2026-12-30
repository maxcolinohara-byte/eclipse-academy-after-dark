const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true });
  const testedEndings = new Set();
  try {
    for (let attempt = 1; attempt <= 5; attempt++) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Begin the story" }).click();
      await page.waitForTimeout(900);
      if (errors.length) throw new Error("Run " + attempt + " startup error: " + errors.join(" | "));
      if (!(await page.locator("#continue").isVisible())) throw new Error("Run " + attempt + ": Continue did not appear");
      await page.locator("#continue").click();
      await page.waitForTimeout(1500);
      await page.locator("#continue").click();
      await page.waitForTimeout(1500);
      if (!(await page.locator("#speaker").innerText()).includes("Aurelia")) throw new Error("Run " + attempt + ": opening route did not reach Aurelia");
      await page.locator(".choice").first().click();
      await page.waitForTimeout(1500);
      await page.locator("#continue").click();
      await page.waitForTimeout(1500);
      if (!(await page.locator("#speaker").innerText()).includes("Luna")) throw new Error("Run " + attempt + ": Aurelia branch did not advance to Luna");
      await page.getByRole("button", { name: "Save", exact: true }).click();
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Continue saved game" }).click();
      await page.waitForTimeout(1000);
      if (!(await page.locator("#speaker").innerText()).includes("Luna")) throw new Error("Run " + attempt + ": save did not restore the current scene");
      await page.evaluate(() => localStorage.setItem("eclipse-save-v1", JSON.stringify({ i: 999, aff: null })));
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Continue saved game" }).click();
      if (!(await page.locator("#toast").innerText()).includes("No valid saved story")) throw new Error("Run " + attempt + ": corrupt save was not handled safely");
      await page.evaluate(() => localStorage.setItem("eclipse-save-v1", JSON.stringify({
        i: 0, aff: {}, trust: 0, jealousy: 0,
        memories: ['<img src=x onerror="window.__saveXss=1">'],
        flags: { winner: '<img src=x onerror="window.__saveXss=2">' },
        ending: '<img src=x onerror="window.__saveXss=3">'
      })));
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Continue saved game" }).click();
      await page.getByRole("button", { name: "Memory log" }).click();
      if (await page.locator("#modalContent img").count()) throw new Error("Run " + attempt + ": forged save markup reached the DOM");
      if (await page.evaluate(() => window.__saveXss || false)) throw new Error("Run " + attempt + ": forged save executed script");
      await page.locator("#closeModal").click();
      if (errors.length) throw new Error("Run " + attempt + " browser errors: " + errors.join(" | "));
      await context.close();
    }

    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Begin the story" }).click();
    await page.waitForTimeout(900);
    const count = await page.evaluate(() => scenes.filter(scene => scene.ending).length);
    if (count !== 10) throw new Error("Expected ten ending scenes, found " + count);

    for (let seed = 0; seed < 10; seed++) {
      await page.evaluate(seed => {
        state.i = 38;
        state.aff = { aurelia: seed, luna: 0, seraphina: 0, unknown: 0 };
        state.trust = seed * 2;
        state.jealousy = 0;
        state.flags = {};
        state.ending = null;
        transitionLock = false;
        render();
      }, seed);
      await page.locator(".choice").first().click();
      await page.waitForTimeout(1500);
      const result = await page.evaluate(() => ({ index: state.i, id: scenes[state.i]?.id, ending: scenes[state.i]?.ending }));
      if (!result.ending || result.index < 39 || result.index > 48) throw new Error("Ending resolver produced invalid result for seed " + seed + ": " + JSON.stringify(result));
      testedEndings.add(result.id);
    }
    if (testedEndings.size !== 10) throw new Error("Expected ten distinct ending outcomes; reached " + testedEndings.size);
    if (errors.length) throw new Error("Ending browser errors: " + errors.join(" | "));
    await context.close();
    console.log("Browser tests passed: five independent startup/dialogue/save/corrupt-save runs; all ten distinct ending outcomes reached.");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
