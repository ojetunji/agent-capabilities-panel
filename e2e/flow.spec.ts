import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Fails on serious or critical axe issues only. */
async function expectNoSeriousA11yIssues(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(serious, `axe issues ${label}`).toEqual([]);
}

test("fix the mismatch, log a run, approve it: Workout Log shows 11 items", async ({ page }) => {
  await page.goto("/");
  await expectNoSeriousA11yIssues(page, "on load");

  const workoutLog = page.getByTestId("source-log");
  await expect(workoutLog).toContainText("10 items");

  // 1. Fix the mismatch for "create personalized workout plans".
  const banner = page.getByRole("alert").filter({ hasText: "add entries to Workout Log" });
  await banner.getByRole("button", { name: "Allow, ask first" }).click();
  await expect(banner).toHaveCount(0);
  await expect(
    page
      .getByRole("radiogroup", { name: "Permission for Add a task or entry" })
      .getByRole("radio", { name: "Ask first" }),
  ).toBeChecked();
  await expect(page.getByRole("button", { name: "Save" })).toBeEnabled();

  // 2. Log a run from the test chat.
  await page.getByRole("button", { name: "Log today’s run: 5 km in 28 min" }).click();
  const card = page.getByRole("group", { name: "FitCoach wants to add a task or entry" });
  await expect(card).toContainText("Workout Log · 10 → 11 entries");
  await expectNoSeriousA11yIssues(page, "with an approval card");

  // 3. Approve.
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(card).toContainText("Approved");
  await expect(page.getByRole("log", { name: "Conversation" })).toContainText(
    "Logged your run in Workout Log. That’s 3 runs this week.",
  );
  await expect(workoutLog).toContainText("11 items");
});

test("New tool sheet has no serious accessibility issues", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "+ New tool" }).click();
  await expect(page.getByRole("dialog", { name: "New tool" })).toBeVisible();
  await expectNoSeriousA11yIssues(page, "with the New tool sheet open");
});

test("no horizontal scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
