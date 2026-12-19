import { site } from "@/data/meta";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { isTodo } from "@/lib/todo";

/**
 * Absolute site origin for metadataBase, sitemap, robots and JSON-LD. Never invented:
 * 1. `site.url` in src/data/meta.ts once you fill it in (custom domain),
 * 2. else Vercel's production domain, which Vercel sets at build time,
 * 3. else localhost (local builds).
 */
export function siteUrl(): string {
  if (!isTodo(site.url)) return site.url.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** JSON-LD Person, from the data layer only (FACTS). No phone number. */
export function personJsonLd() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url,
    email: `mailto:${profile.email}`,
    description: site.description,
    // A current student (graduating 2027), so "affiliation", not "alumniOf".
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: profile.education.school,
      address: { "@type": "PostalAddress", addressLocality: profile.education.city, addressCountry: "IN" },
    },
    address: { "@type": "PostalAddress", addressLocality: profile.location.replace(/,\s*India$/, ""), addressCountry: "IN" },
    sameAs: profile.links.map((l) => l.href),
    knowsAbout: skillGroups.flatMap((g) => g.skills.filter((s) => s.level === "hands-on").map((s) => s.name)),
  };
}

/** Serialise JSON-LD safely for a <script> tag (no "</script>" breakout). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
