import { chromium } from "playwright-core";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("artifacts", { recursive: true });
const CHROME_CANDIDATES = [
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
];
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_BIN || CHROME_CANDIDATES.find((p) => existsSync(p)) || CHROME_CANDIDATES[0],
});
try {
  for (const width of [390, 320, 1280]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      offline: true,
    });
    const errors = [];
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => {
      if (r.request().url() !== "https://example.test/what-to-cook/") {
        errors.push(r.request().url());
        return r.abort();
      }
      return r.fulfill({
        body: readFileSync("index.html"),
        contentType: "text/html; charset=utf-8",
      });
    });
    await p.goto("https://example.test/what-to-cook/");
    const boxes = p.getByRole("checkbox");
    assert.equal(await boxes.count(), 21);
    const show = p.locator("#show");
    assert.equal(await show.isVisible(), false);
    for (const n of [4, 7, 12]) await boxes.nth(n).check();
    await p.reload();
    assert.equal(await p.locator("input:checked").count(), 3);
    assert.equal(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await p.evaluate(() => document.fonts.ready);
    if (width === 390) await p.screenshot({ path: "artifacts/list.png" });
    await show.click();
    const rice = p.locator("li").filter({ hasText: "برنج" });
    assert.match(await rice.innerText(), /۳۸۰ گرم/);
    if (width === 390) await p.screenshot({ path: "artifacts/needed.png" });
    await p.locator("#close").click();
    await boxes.nth(7).uncheck();
    await show.click();
    assert.match(await rice.innerText(), /۲۰۰ گرم/);
    await p.keyboard.press("Escape");
    for (const n of [4, 12]) await boxes.nth(n).uncheck();
    assert.equal(await show.isVisible(), false);
    await boxes.last().check();
    await show.click();
    assert.ok((await p.locator("ul").innerText()).includes("لوبیا چیتی"));
    assert.deepEqual(errors, []);
    console.log("PASS", width);
    await p.close();
  }
} finally {
  await browser.close();
}
