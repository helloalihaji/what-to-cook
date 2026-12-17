import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const file =
      "dist/" + (url.pathname.slice("/what-to-cook/".length) || "index.html");
    if (!url.pathname.startsWith("/what-to-cook/") || !existsSync(file)) {
      errors.push(url.href);
      return route.abort();
    }
    return route.fulfill({ path: file });
  });
  await page.goto("https://example.test/what-to-cook/");
  await page.locator("h1").waitFor();
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.naturalWidth > 0),
  );
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  await click("لیست خرید");
  await click("حالت خرید");
  const first = page.getByRole("checkbox", { name: "ران مرغ" });
  await first.click();
  await page.locator(".checked").first().waitFor();
  await page.reload();
  await click("لیست خرید");
  await click("حالت خرید");
  assert.equal(await first.getAttribute("aria-checked"), "true");
  await page.getByLabel("تنظیمات").click();
  const download = page.waitForEvent("download");
  await click("دریافت نسخه پشتیبان");
  const file = await (await download).path();
  page.once("dialog", (d) => d.accept());
  await page.locator("#backup").setInputFiles(file);
  await page.getByText("نسخه پشتیبان بازیابی شد").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS GitHub Pages project path, photos, RTL, and local shopping persistence",
  );
} finally {
  await browser.close();
}
