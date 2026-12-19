import { expect, test } from "@playwright/test";
import { sections } from "../../src/data/meta";
import { featuredProjects } from "../../src/data/projects";
import { THEMES, horizontalOverflow, prepare, trackErrors } from "./helpers";

const WIDTHS = [390, 768, 1024, 1920];

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test(`home renders at ${width}px in ${theme}`, async ({ page }) => {
      const errors = trackErrors(page);
      await prepare(page, theme);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Turning intelligence into engineering.");
      for (const s of sections) await expect(page.locator(`#${s.id}`)).toHaveCount(1);
      await expect(page.locator("article[aria-labelledby^='exhibit-']")).toHaveCount(featuredProjects.length);
      expect(await page.getByText("Simulated", { exact: true }).count()).toBeGreaterThanOrEqual(3);

      const body = await page.locator("body").innerText();
      expect(body).not.toMatch(/TODO\(|0\.78|92\s?%/);
      expect(await horizontalOverflow(page)).toBe(0);
      expect(errors).toEqual([]);
    });
  }
}

test("every featured project has a case study, unknown slugs 404", async ({ page, request }) => {
  await prepare(page);
  for (const p of featuredProjects) {
    const res = await page.goto(`/projects/${p.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
    expect(await page.locator("main").innerText()).not.toMatch(/TODO\(/);
    expect(await horizontalOverflow(page)).toBe(0);
  }
  expect((await request.get("/projects/not-a-project")).status()).toBe(404);
});

test("works with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  for (const s of sections) await expect(page.locator(`#${s.id}`)).toHaveCount(1);
  await expect(page.locator("html")).not.toHaveClass(/\bboot\b/);
  await expect(page.locator(".kinetic-word").first()).toHaveCSS("opacity", "1");
  expect(await horizontalOverflow(page)).toBe(0);
  await context.close();
});

test("boot sequence plays in the hero log on a first visit and never covers the headline", async ({ page }) => {
  await page.goto("/"); // fresh session, motion allowed
  await expect(page.locator("html")).toHaveClass(/\bboot\b/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect(page.locator("html")).not.toHaveClass(/\bboot\b/, { timeout: 4000 }); // ends by itself
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/\bboot\b/); // once per session
});
