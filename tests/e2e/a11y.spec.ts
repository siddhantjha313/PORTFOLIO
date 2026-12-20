import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { THEMES, prepare, scrollThrough } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const summary = violations.map(
    (v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} ${n.any.map((a) => a.message).join(" ")}`).slice(0, 3).join(" || ")}`,
  );
  if (summary.length) console.log(summary.join("\n"));
  return { blocking, all: violations };
}

for (const theme of THEMES) {
  test.describe(`axe (${theme})`, () => {
    test(`home page`, async ({ page }) => {
      await prepare(page, theme);
      await page.goto("/");
      await scrollThrough(page);
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
    });

    test(`home page, reduced motion`, async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await prepare(page, theme);
      await page.goto("/");
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
      await context.close();
    });

    test(`command palette open`, async ({ page }) => {
      await prepare(page, theme);
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Search" })).toBeVisible(); // hydrated
      await page.keyboard.press("Control+k");
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1"); // entrance finished
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
    });

    test(`colophon page`, async ({ page }) => {
      await prepare(page, theme);
      await page.goto("/colophon");
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
    });

    test(`writing page`, async ({ page }) => {
      await prepare(page, theme);
      await page.goto("/writing");
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
    });

    test(`case study page`, async ({ page }) => {
      await prepare(page, theme);
      await page.goto("/projects/rag-llm-judge");
      const { blocking } = await audit(page);
      expect(blocking).toEqual([]);
    });
  });
}
