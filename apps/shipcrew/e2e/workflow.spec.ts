import { expect, test } from "@playwright/test";

test("completes buyer intake through worker evidence and buyer acceptance", async ({ page }) => {
  const request = "Verify release candidate checkout validation";
  const title = "Checkout release QA";

  await page.goto("/");
  await page.getByRole("link", { name: "Submit work" }).first().click();
  await page.getByLabel("What release flow should be verified?").fill(request);
  await page.getByLabel("Environment and test surface").fill("Controlled checkout fixture, Chrome, synthetic account");
  await page.getByLabel("Authorized staging reference").fill("Fixture: checkout-release");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Draft QA scope" }).click();

  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.getByLabel("Editable scope draft").fill(
    "Verify valid checkout and invalid postal-code handling in the controlled fixture. Exclude production, external browsing, and real payments.",
  );
  await page.getByRole("button", { name: "Approve scope for operator review" }).click();
  await expect(page.getByText("Operator safety review")).toBeVisible();

  await page.getByRole("button", { name: "Admin" }).click();
  const scopeSection = page.getByRole("heading", { name: "Scope and safety inbox" }).locator("..").locator("..");
  const scopeCard = scopeSection.getByText(title).locator('xpath=ancestor::*[@data-slot="card"][1]');
  await scopeCard.getByRole("button", { name: "Approve and dispatch" }).click();

  await page.getByRole("button", { name: "Worker" }).click();
  await page.getByRole("button", { name: "Go online" }).click();
  await expect(page.getByRole("heading", { name: "Your offers" })).toBeVisible();
  const offerCard = page.getByText(title).locator('xpath=ancestor::*[@data-slot="card"][1]');
  await offerCard.getByRole("button", { name: "Accept offer" }).click();

  await expect(page.getByText("Controlled checkout fixture", { exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Exact reproduction steps", exact: true }).fill(
    "Open the controlled fixture, enter the synthetic buyer and an invalid postal code, then submit the address form.",
  );
  await page.getByLabel("Expected behavior").fill(
    "The address remains populated and the postal-code field shows an inline error.",
  );
  await page.getByLabel("Actual behavior").fill(
    "The address is cleared after submit, forcing the synthetic buyer to start again.",
  );
  await page.getByLabel("Buyer-facing summary").fill(
    "Valid checkout passes. Invalid postal-code handling has one reproducible high-severity usability defect.",
  );
  await page.getByRole("button", { name: "Save report" }).click();

  for (const criterion of [
    "Confirm the fixture and synthetic test account are authorized",
    "Run the defined happy path from a clean session",
    "Run one relevant failure or validation path",
    "Record observable evidence without secrets or personal data",
    "Write exact reproduction steps and a plain-language QA summary",
  ]) {
    await page.getByRole("button", { name: `Mark complete: ${criterion}` }).click();
    await expect(page.getByRole("button", { name: `Mark incomplete: ${criterion}` })).toBeVisible();
  }
  await page.getByLabel("Submission summary").fill(
    "Verified both requested fixture paths and recorded one reproducible postal-code validation defect.",
  );
  await page.getByRole("button", { name: "Validate and submit" }).click();
  await expect(page.getByText("Automated review passed")).toBeVisible();

  await page.getByRole("button", { name: "Admin" }).click();
  const reviewSection = page.getByRole("heading", { name: "Spot-check queue" }).locator("..");
  const reviewCard = reviewSection.getByText(title).locator('xpath=ancestor::*[@data-slot="card"][1]');
  await reviewCard.getByRole("button", { name: "Approve and deliver" }).click();

  await page.getByRole("button", { name: "Client" }).click();
  await page.getByRole("link", { name: new RegExp(title) }).click();
  await expect(page.getByText("Verified deliverable", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Accept delivery" }).click();
  await expect(page.getByText("Delivery accepted")).toBeVisible();
});
