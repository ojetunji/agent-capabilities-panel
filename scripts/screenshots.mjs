// Retakes the "after" screenshots in docs/screens/after from a running build.
// Usage: npm run build && npm run start -- -p 3200, then
//        BASE_URL=http://localhost:3200 node scripts/screenshots.mjs
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3200";
const OUT = new URL("../docs/screens/after/", import.meta.url).pathname;

const browser = await chromium.launch();

async function open(viewport, deviceScaleFactor) {
  // Reduced motion so nothing is captured mid-animation.
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, reducedMotion: "reduce", colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const toastGone = (page) => page.locator('[role="status"] > *').waitFor({ state: "detached" });
const shot = (page, name) => page.screenshot({ path: `${OUT}${name}.png` });
const scrollTo = (page, id) => page.evaluate((id) => document.getElementById(id).scrollIntoView(), id);

// 01: first load
{
  const page = await open({ width: 1440, height: 900 }, 2);
  await shot(page, "01-overview-mismatch-warning");

  // 02: fix the Workout Log mismatch, ask to log a run, approval card waiting
  await page
    .locator("main")
    .getByRole("alert")
    .filter({ hasText: "add entries to Workout Log" })
    .getByRole("button", { name: "Allow, ask first" })
    .click();
  await page.getByRole("button", { name: "Log today’s run: 5 km in 28 min" }).click();
  await page.getByRole("group", { name: "FitCoach wants to add a task or entry" }).waitFor();
  await toastGone(page);
  await scrollTo(page, "do");
  await shot(page, "02-can-do-permissions-and-approval");

  // 03: approve; Workout Log shows 11 items
  await page.getByRole("button", { name: "Approve" }).click();
  await page.getByTestId("source-log").getByText("11 items").waitFor();
  await page.waitForTimeout(500); // let the reply finish fading in
  await scrollTo(page, "read");
  await shot(page, "03-approved-workout-log-updated");

  // 04: New tool sheet
  await scrollTo(page, "tools");
  await page.getByRole("button", { name: "+ New tool" }).click();
  await page.getByRole("dialog", { name: "New tool" }).waitFor();
  await page.locator("body").evaluate(() => (document.activeElement)?.blur());
  await shot(page, "04-new-tool-sentence-form");
}

// 05: phone width
{
  const page = await open({ width: 400, height: 860 }, 3);
  await shot(page, "05-mobile-overview");
}

await browser.close();
console.log(`Saved 5 screenshots to ${OUT}`);
