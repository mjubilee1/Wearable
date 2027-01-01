import { expect, test } from "@playwright/test";

test("keeps the primary mobile journey readable without horizontal clipping", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ship releases with evidence");

  const bodyWidth = await page.locator("body").evaluate((body) => body.scrollWidth);
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);

  await page.getByRole("link", { name: "Submit work" }).first().click();
  await expect(page.getByRole("heading", { name: "Submit release QA work" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Draft QA scope" })).toBeVisible();
});
