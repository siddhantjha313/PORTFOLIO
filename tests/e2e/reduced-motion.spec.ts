import { expect, test } from "@playwright/test";
import { featuredProjects } from "../../src/data/projects";

test.use({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });

test("reduced motion: no boot, no pin, no smooth scroll, everything static and visible", async ({ page }) => {
  await page.goto("/"); // first visit of the session: the intro would show if motion were allowed
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/\bboot\b/);
  await page.waitForLoadState("networkidle");
  await expect(html).not.toHaveClass(/\blenis\b/);
  await expect(page.locator("[data-pinned]")).toHaveCount(0);
  await expect(page.locator('[data-reveal="hidden"]')).toHaveCount(0);
  await expect(page.locator(".kinetic-word").first()).toHaveCSS("animation-name", "none");

  // All four exhibits are stacked and visible, each with its final frame.
  for (const p of featuredProjects) {
    const panel = page.locator(`#exhibit-${p.slug}`);
    await panel.scrollIntoViewIfNeeded();
    await expect(panel).toBeInViewport();
  }

  // Scrubbed / looping diagrams sit at their final state.
  for (const sel of ["[data-flow-bar]", "[data-rail-fill]"]) {
    const transforms = await page.locator(sel).evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
    expect(transforms.every((t) => t === "none")).toBe(true);
  }
  const marks = await page.locator("[data-stage-mark], [data-flow-dot]").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(marks.every((o) => o === "1")).toBe(true);

  // Count-ups show their final values.
  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(page.locator("#about dd").last()).not.toHaveText("0");
});

test("reduced motion: theme switch is instant (no view transition)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).not.toHaveClass(/theme-transition/);
});
