import { chromium } from "@playwright/test";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4187, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL ?? "chromium",
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:4187");
  await page.locator("#space-B12").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const shoot = (path) => page.screenshot({ path, animations: "disabled" });
  await shoot("public/preview.png");
  await page.locator("#space-B14").click();
  await page.mouse.move(2, 2);
  await shoot("docs/review.png");
  await page.locator("#analytics").click();
  await page.locator(".probes button").nth(6).hover();
  await shoot("docs/occupancy.png");
} finally {
  await browser?.close();
  await server.close();
}
