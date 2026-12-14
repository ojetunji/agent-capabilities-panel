import { expect, test } from "@playwright/test";

test("permission control, dropdown and banner work by keyboard", async ({ page }) => {
  await page.goto("/");

  // Arrow keys move and select within the radiogroup.
  const group = page.getByRole("radiogroup", { name: "Permission for Change due dates" });
  await group.getByRole("radio", { name: "Off" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { name: "Ask first" })).toBeChecked();
  await expect(group.getByRole("radio", { name: "Ask first" })).toBeFocused();

  // Dropdown: open with Enter, pick with arrows, Escape returns focus to the trigger.
  const tone = page.getByRole("combobox", { name: "Tone" });
  await tone.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Encouraging" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Neutral" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(tone).toHaveText("Neutral");
  await expect(tone).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Neutral" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(tone).toBeFocused();

  // Fixing a banner moves focus to the updated headline instead of dropping it.
  const fix = page.locator("main").getByRole("alert").first().getByRole("button", { name: "Allow, ask first" });
  await fix.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#headline")).toBeFocused();

  // ⌘/Ctrl+Z outside a text field undoes the last change.
  await page.keyboard.press("ControlOrMeta+z");
  await expect(page.locator("main").getByRole("alert")).toHaveCount(2);
});
