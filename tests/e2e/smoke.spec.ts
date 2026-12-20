import { expect, test } from "@playwright/test";
import { sections } from "../../src/data/meta";
import { posts } from "../../src/data/writing";
import { caseStudyProjects, featuredProjects, projects } from "../../src/data/projects";
import { profile } from "../../src/data/profile";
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

test("every case study renders, flagships with architecture and trade-offs; unknown slugs 404", async ({ page, request }) => {
  await prepare(page);
  for (const p of caseStudyProjects) {
    const res = await page.goto(`/projects/${p.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
    await expect(page.getByRole("heading", { level: 2, name: "What broke" })).toBeVisible();
    if (p.architecture) {
      const fig = page.getByRole("figure");
      await expect(fig).toContainText(p.architecture.summary);
      await expect(fig.locator(":scope > ol > li")).toHaveCount(p.architecture.nodes.length);
    }
    for (const t of p.tradeoffs ?? []) await expect(page.getByRole("heading", { level: 3, name: t.topic })).toBeVisible();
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
  await expect(page.locator("#hero-title")).toBeVisible();
  expect(await horizontalOverflow(page)).toBe(0);
  await context.close();
});

test("no boot sequence: a first visit goes straight to the headline (UI-2027 §7.1)", async ({ page }) => {
  await page.goto("/"); // fresh session, motion allowed
  await expect(page.locator("html")).not.toHaveClass(/\bboot\b/);
  await expect(page.locator(".boot-line, .boot-bar")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("hero is quiet: no canvas, no decorative motion, a static pipeline drawing (UI-2027 §7.2)", async ({ page }) => {
  await prepare(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(0);
  const drawing = page.locator("#hero svg[viewBox]").first();
  await expect(drawing.locator("..")).toHaveAttribute("aria-hidden", "true");
  await expect(drawing.locator("animate, animateTransform, animateMotion")).toHaveCount(0);
  const before = await drawing.evaluate((s) => s.outerHTML);
  await page.waitForTimeout(500);
  expect(await drawing.evaluate((s) => s.outerHTML)).toBe(before);
});

test("SEO surface: metadata, JSON-LD Person, OG image, robots, sitemap", async ({ page, request }) => {
  await prepare(page);
  await page.goto("/");
  await expect(page).toHaveTitle(/Siddhant Jha/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);

  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@type"]).toBe("Person");
  expect(ld.name).toBe("Siddhant Jha");
  expect(ld).not.toHaveProperty("telephone");
  expect(ld.sameAs.length).toBeGreaterThanOrEqual(2);

  const og = await request.get("/opengraph-image");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toBe("image/png");
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const p of caseStudyProjects) expect(sitemap).toContain(`/projects/${p.slug}`);
  expect(sitemap).toContain("/colophon");
});

test("first screen: real stat counts after hydration, working resume control, role sub-line (UI-2027 §4)", async ({ page }) => {
  const errors = trackErrors(page);
  await prepare(page, "dark");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // The stats are off-screen at load; the hydrated DOM (what a screen reader reads) still holds the real counts.
  const stats = page.locator("#about dl").last();
  await expect(stats.locator("dd").first()).toHaveText(String(projects.length));
  for (const dd of await stats.locator("dd").all()) expect(Number(await dd.innerText())).toBeGreaterThan(0);

  // Scrolled into view, every number settles in its frame (a clipped, never-revealed number was a real bug).
  await stats.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      stats.locator("dd span span").evaluateAll((els) =>
        els.every((el) => el.getAnimations().length === 0 && getComputedStyle(el).transform === "none"),
      ),
    )
    .toBe(true);

  await expect(page.locator("#hero")).toContainText(profile.subline);

  const hero = page.locator("#hero");
  await expect(hero.locator("[aria-disabled='true']")).toHaveCount(0);
  const resume = hero.getByRole("link", { name: /resume/i });
  await expect(resume).toHaveAttribute("href", /^(#resume|\/resume\.pdf)$/);
  if ((await resume.getAttribute("href")) === "#resume") {
    await resume.click();
    await expect(page.locator("#resume")).toBeInViewport();
  }
  expect(errors).toEqual([]);
});

test("credibility surface: links row on every card, source line on every demo, colophon from the footer (UI-2027 §3)", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  // Every project card (3 exhibits + other builds) has its Repo · Live demo · Case study row.
  const rows = page.getByRole("list", { name: /^Project links: / });
  await expect(rows).toHaveCount(projects.length);
  // No link on the page points at a TODO marker.
  expect(await page.locator('a[href*="TODO"]').count()).toBe(0);
  // Each Simulated demo says it is example data and links the eval results.
  const demos = page.locator("#playground").getByText("example data written for this site, not output from the real pipeline");
  await expect(demos).toHaveCount(3);
  // The colophon is one click away, and lists what is still missing.
  await page.getByRole("contentinfo").getByRole("link", { name: "Colophon" }).click();
  await expect(page).toHaveURL(/\/colophon$/);
  await expect(page.getByRole("heading", { level: 1, name: "Colophon" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Still missing" })).toBeVisible();
});

test("writing: honest empty state, real 404s, linked only once a post exists (UI-2027 §8)", async ({ page, request }) => {
  const index = await request.get("/writing");
  expect(index.status()).toBe(200);
  for (const slug of ["__none__", "not-a-post"]) expect((await request.get(`/writing/${slug}`)).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  await prepare(page);
  await page.goto("/");
  if (posts.length === 0) {
    expect(sitemap).not.toContain("/writing");
    await expect(page.locator('a[href^="/writing"]')).toHaveCount(0);
    await page.goto("/writing");
    await expect(page.getByRole("heading", { level: 1, name: "Writing" })).toBeVisible();
    await expect(page.getByText("Nothing published yet.")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  } else {
    expect(sitemap).toContain("/writing");
    await expect(page.locator(`a[href="/writing/${posts[0].slug}"]`).first()).toBeVisible();
  }
});
