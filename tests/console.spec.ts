import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const policy = JSON.parse(readFileSync("firebase.json", "utf8"))
  .hosting.headers.flatMap((s: { headers: object[] }) => s.headers)
  .find((h: { key: string }) => h.key === "Content-Security-Policy").value;
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", async (route) => {
    const request = route.request();
    expect(new URL(request.url()).origin).toBe(baseURL);
    expect(request.method()).toBe("GET");
    if (request.resourceType() === "document") {
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: { ...response.headers(), "content-security-policy": policy },
      });
    } else await route.continue();
  });
  await page.goto("/");
  await page.locator("#space-B12").waitFor();
  await page.evaluate(() => document.fonts.ready);
});

test("Inspect, resolve and reopen an expired session", async ({ page }) => {
  await page.locator("#space-B12").click();
  await expect(page.locator(".details")).toContainText(
    "Valid for another 57 minutes.",
  );
  await expect(page.locator("#resolve")).toHaveCount(0);
  await page.locator("#space-B14").click();
  await expect(page.locator(".details")).toContainText(
    "Session expired 18 minutes ago.",
  );
  await page.locator("#resolve").click();
  await expect(page.locator(".count")).toHaveText("3");
  await expect(page.locator(".recent button").first()).toContainText(
    "Marked reviewed",
  );
  await page.locator(".recent button").first().click();
  await page.locator("#undo").click();
  await expect(page.locator(".count")).toHaveText("4");
  await page.locator("#space-B02").click();
  await expect(page.locator(".description")).toContainText("Available");
  await page.keyboard.press("Escape");
  await expect(page.locator("#space-B02")).toBeFocused();
});

test("Review all, compare levels, reset to the initial scenario", async ({
  page,
}) => {
  for (let i = 0; i < 4; i++) {
    await page.locator(".alert").first().click();
    await page.locator("#resolve").click();
  }
  await expect(page.locator(".clear")).toContainText("All spaces reviewed");
  await page.locator("#analytics").click();
  await page.locator(".probes button").nth(6).focus();
  await expect(page.locator(".readout")).toContainText(
    "36 occupied at 12:00 PM",
  );
  await page.locator(".levels button").last().click();
  await expect(page.locator(".metrics")).toContainText("53%");
  await page.locator("#enforcement").click();
  await expect(page.locator(".alert")).toHaveCount(1);
  await page.locator("select").selectOption("2");
  await expect(page.locator(".clear")).toBeVisible();
  await page.locator("#reset").click();
  await expect(page.locator(".alert")).toHaveCount(4);
});

test("Review filter and list show only relevant spaces", async ({ page }) => {
  await page.getByRole("button", { name: "Review", exact: true }).click();
  await expect(page.locator(".bay:not(.muted)")).toHaveCount(4);
  await page.getByRole("button", { name: "Space list" }).click();
  await expect(page.locator(".bay")).toHaveCount(4);
  await page.locator("#space-B07").click();
  await page.locator("#resolve").click();
  await expect(page.locator(".bay")).toHaveCount(3);
  await page.getByRole("button", { name: "Reviewed", exact: true }).click();
  await expect(page.locator(".bay")).toHaveCount(1);
  await page.locator("#reset").click();
  await expect(page.locator(".row")).toHaveCount(4);
  await expect(page.locator(".bay")).toHaveCount(40);
});

test.describe("Touch screens", () => {
  test.use({ hasTouch: true });
  test("The console fits narrow screens and accepts taps", async ({ page }) => {
    for (const width of [320, 390, 760, 768, 980, 1024]) {
      await page.setViewportSize({ width, height: 812 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.locator("#space-B14").tap();
      await page.locator("#resolve").tap();
      await expect(page.locator(".count")).toHaveText("3");
      await page.locator("#analytics").tap();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.locator("#reset").tap();
    }
  });
});

test("No automatic WCAG A or AA findings in map, list, details and occupancy views", async ({
  page,
}) => {
  for (const selector of [
    null,
    'button[aria-label="Space list"]',
    "#space-B14",
    "#analytics",
  ]) {
    if (selector) await page.locator(selector).click();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const problems = result.violations.map((v) => ({
      rule: v.id,
      example: v.nodes[0].failureSummary,
      target: v.nodes[0].target,
    }));
    expect.soft(problems).toEqual([]);
  }
});

test("Deep links select matching levels and reject unknown spaces", async ({
  page,
}) => {
  await page.goto("/?space=A09");
  await expect(page.locator("select")).toHaveValue("1");
  await expect(page.locator(".space-title")).toContainText("Space A09");
  await page.locator("#reset").click();
  await expect(page).toHaveURL("/");
  await page.goto("/?space=B14");
  await expect(page.locator("#resolve")).toBeVisible();
  await page.goto("/?space=unknown&level=4");
  await expect(page.locator("select")).toHaveValue("2");
  await expect(page.locator(".details")).toHaveCount(0);
  await page.goto("/?view=occupancy&level=3");
  await expect(page.locator("select")).toHaveValue("3");
  await expect(page.locator(".readout")).toContainText("21 occupied");
});

test("List rows use visible names and keep keyboard focus after a review", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Space list" }).click();
  await expect(page.locator("#space-B12")).toHaveAccessibleName("B12 Paid");
  await expect(page.locator("#space-B14")).toHaveAccessibleName(
    "B14 Session expired",
  );
  const review = page.getByRole("button", { name: "Review", exact: true });
  await review.click();
  await page.locator("#space-B14").click();
  await page.locator("#resolve").click();
  await expect(review).toBeFocused();
  await expect(page.locator("#space-B14")).toHaveCount(0);
  await page.getByRole("button", { name: "Reviewed", exact: true }).click();
  await expect(page.locator("#space-B14")).toHaveAccessibleName("B14 Reviewed");
  await page.locator("#space-B14").click();
  await page.locator("#undo").click();
  await expect(page.locator("#space-B14")).toBeFocused();
  await page.locator(".alert").first().click();
  await page.locator("#resolve").click();
  await expect(page.locator(".bay")).toHaveCount(40);
});

test("Escape and Back return focus to the filter if a queue item is outside the list", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Space list" }).click();
  const open = page.getByRole("button", { name: "Open", exact: true });
  await open.click();
  await page.locator(".alert").first().click();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page.locator(".alert").first().click();
  await page.locator(".back").click();
  await expect(open).toBeFocused();
});
