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
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Begin the story" }).click();
    await page.waitForTimeout(900);
    if (errors.length) throw new Error("Startup JavaScript error: " + errors.join(" | "));
    if (!(await page.locator("#continue").isVisible())) throw new Error("Continue control did not appear after starting the story");
    await page.locator("#continue").click();
    await page.waitForTimeout(1500);
    await page.locator("#continue").click();
    await page.waitForTimeout(1500);
    if (!(await page.locator("#speaker").innerText()).includes("Aurelia")) throw new Error("Opening route did not reach Aurelia");
    await page.locator(".choice").first().click();
    await page.waitForTimeout(1500);
    await page.locator("#continue").click();
    await page.waitForTimeout(1500);
    if (!(await page.locator("#speaker").innerText()).includes("Luna")) throw new Error("Aurelia branch did not advance to Luna");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Continue saved game" }).click();
    await page.waitForTimeout(1000);
    if (!(await page.locator("#speaker").innerText()).includes("Luna")) throw new Error("Saved game did not restore the current scene");
    await page.evaluate(() => localStorage.setItem("eclipse-save-v1", JSON.stringify({ i: 999, aff: null })));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Continue saved game" }).click();
    if (!(await page.locator("#toast").innerText()).includes("No valid saved story")) throw new Error("Corrupt save was not handled safely");
    if (errors.length) throw new Error("Browser console errors: " + errors.join(" | "));
    console.log("Browser smoke tests passed: startup, dialogue progression, route choice, save/load, and corrupt-save recovery.");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
