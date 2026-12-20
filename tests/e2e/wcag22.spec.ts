import { expect, test, type Page } from "@playwright/test";
import { featuredProjects, otherProjects } from "../../src/data/projects";
import { projectAnchor } from "../../src/lib/anchors";
import { horizontalOverflow, prepare } from "./helpers";

// UI-2027 §6: WCAG 2.2 AA additions (2.4.11, 2.5.8), reflow, anchors, Home/End and the palette.

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const FOCUSABLE =
  "a[href], button, input, select, textarea, [role=radio], [tabindex]:not([tabindex='-1'])";

async function smallTargets(page: Page) {
  return page.locator(FOCUSABLE).evaluateAll((els) =>
    els
      .filter((e) => {
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0;
      })
      .map((e) => ({ text: (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 40), r: e.getBoundingClientRect() }))
      .filter((x) => x.r.width < 24 || x.r.height < 24)
      .map((x) => `${x.text} (${Math.round(x.r.width)}x${Math.round(x.r.height)})`),
  );
}

for (const width of [390, 1280]) {
  test(`2.5.8 target size: every control is at least 24x24 at ${width}px`, async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width, height: 844 });
    for (const url of ["/", `/projects/${featuredProjects[0].slug}`]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await smallTargets(page), url).toEqual([]);
    }
  });

  test(`2.4.11 focus not obscured: no focused control hides under the nav or dock at ${width}px`, async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const hidden: string[] = [];
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(50);
      const r = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body || el.closest("dialog")) return null;
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) return null;
        // The fixed nav and dock are allowed to cover only their own controls.
        const insideChrome = !!el.closest("header, nav[class*='fixed'], nav.fixed");
        if (insideChrome) return null;
        const x = Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2));
        const y = Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2));
        const hit = document.elementFromPoint(x, y);
        const visible = !!hit && (el === hit || el.contains(hit) || hit.contains(el));
        return visible ? null : `${(el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40)} @${Math.round(b.top)}`;
      });
      if (r) hidden.push(r);
    }
    expect(hidden).toEqual([]);
  });
}

test("1.4.10 reflow: no horizontal scroll at 320px or at 200% zoom (640x400)", async ({ page }) => {
  await prepare(page);
  for (const [w, h] of [
    [320, 640],
    [640, 400],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/", `/projects/${featuredProjects[0].slug}`]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), `${url} at ${w}x${h}`).toBe(0);
    }
    // 200% zoom on a laptop is below the pin's 768px width gate: the hall is a plain stack.
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-pinned]")).toHaveCount(0);
  }
});

test.describe("Exhibit Hall anchors and the all-projects list", () => {
  test("pinned: a shared URL and the list both land on the right panel", async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    const last = featuredProjects[featuredProjects.length - 1];
    await page.goto(`/#${projectAnchor(last)}`);
    await expect(page.locator("[data-pinned]")).toHaveCount(1);
    await expect(page.locator(`#exhibit-${last.slug}`)).toBeInViewport();

    await page.goto("/");
    await expect(page.locator("[data-pinned]")).toHaveCount(1);
    const list = page.getByRole("navigation", { name: "View all projects" });
    await expect(list.getByRole("link")).toHaveCount(featuredProjects.length + otherProjects.length);
    const target = featuredProjects[2];
    await list.getByRole("link", { name: new RegExp(escapeRe(target.title)) }).click();
    await expect(page).toHaveURL(new RegExp(`#${projectAnchor(target)}$`));
    await expect(page.locator(`#${projectAnchor(target)}`)).toBeFocused();
    await expect(page.locator(`#exhibit-${target.slug}`)).toBeInViewport();
  });

  test("below 768px wide the hall is a plain vertical stack with working anchors", async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width: 767, height: 1024 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-pinned]")).toHaveCount(0);
    const target = otherProjects[0];
    await page.getByRole("navigation", { name: "View all projects" }).getByRole("link", { name: new RegExp(escapeRe(target.title)) }).click();
    await expect(page.locator(`#${projectAnchor(target)}`)).toBeInViewport();
  });

  test("tablet portrait (768x1024) pins, and every panel fits below the nav", async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-pinned]")).toHaveCount(1);
    const panels = page.locator("#exhibits article");
    for (let i = 0; i < (await panels.count()); i++) {
      await panels.nth(i).locator("a, button").first().focus();
      await expect(panels.nth(i).locator("h3")).toBeInViewport();
      const clipped = await panels.nth(i).evaluate((el) => {
        const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
        return Array.from(el.querySelectorAll("h3, p, a, button, figure")).some((c) => {
          const r = c.getBoundingClientRect();
          return r.width > 0 && (r.bottom > innerHeight + 1 || r.top < navBottom - 1);
        });
      });
      expect(clipped, `panel ${i} content clipped`).toBe(false);
    }
  });

  test("a window too short for the panels never pins, even when wide enough", async ({ page }) => {
    await prepare(page);
    for (const [width, height] of [
      [768, 640],
      [1024, 700],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator("[data-pinned]"), `${width}x${height}`).toHaveCount(0);
    }
  });
});

test("Home and End keys scroll natively (no smooth-scroll library in the way)", async ({ page }) => {
  await prepare(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("End");
  await expect
    .poll(() => page.evaluate(() => Math.round(scrollY + innerHeight - document.documentElement.scrollHeight)))
    .toBeGreaterThanOrEqual(-2);
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
});

test("command palette: modal dialog, Escape closes, focus returns to the trigger", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Search" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((d) => (d as HTMLDialogElement).open && d.matches(":modal"))).toBe(true);
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
