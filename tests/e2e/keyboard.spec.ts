import { expect, test } from "@playwright/test";
import { featuredProjects } from "../../src/data/projects";
import { prepare } from "./helpers";

test.use({ viewport: { width: 1280, height: 800 } });

test("skip link is the first stop and moves focus to main", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("every focusable control shows a visible focus indicator", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  const missing: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { name: `${el.tagName} ${el.textContent?.trim().slice(0, 30) ?? ""}`, visible: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 };
    });
    if (info && !info.visible) missing.push(info.name);
  }
  expect(missing).toEqual([]);
});

test("command palette works from the keyboard alone", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Search" })).toBeVisible(); // hydrated
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox");
  await expect(input).toBeFocused();
  await page.keyboard.type("journ");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("#journey")).toBeFocused();
  await expect(page.locator("#journey")).toBeInViewport();

  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("theme toggle is a keyboard radio group", async ({ page }) => {
  await prepare(page, "light");
  await page.goto("/");
  const light = page.getByRole("radio", { name: "Light" });
  await light.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("tabbing into a later exhibit brings its panel into view (pinned hall)", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  await expect(page.locator("[data-pinned]")).toHaveCount(1);
  const last = featuredProjects[featuredProjects.length - 1].slug;
  const target = page.locator(`#exhibit-${last}`);
  const link = page.locator(`article[aria-labelledby='exhibit-${last}'] a`).first();
  await link.focus();
  await page.waitForTimeout(400);
  await expect(link).toBeInViewport();
  await expect(target).toBeInViewport();
});

test("Pause animations stops the looping graphics and persists (WCAG 2.2.2)", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Pause animations" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  // The looping graphics are the exhibit motion graphics (the hero has no canvas since UI-2027 §7.2).
  const graphic = page.locator("#exhibits svg").first();
  await graphic.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const frame = () => graphic.evaluate((svg) => svg.outerHTML);
  const a = await frame();
  await page.waitForTimeout(500);
  expect(await frame()).toBe(a); // the exhibit graphic is still

  await page.reload();
  await expect(page.getByRole("button", { name: "Pause animations" })).toHaveAttribute("aria-pressed", "true");
});
