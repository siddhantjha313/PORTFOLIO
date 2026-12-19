import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/meta";
import { profile } from "@/data/profile";
import { parseThemeTokens } from "@/lib/contrast";

// Share card, rendered once at build time. Colours come from the dark theme tokens in globals.css (the
// same source as the site), so the card follows any token change. Fonts are the site's own (TTF copies
// in ./_og-fonts, because the image renderer cannot read woff2).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name}: ${profile.headline.before} ${profile.headline.accent}${profile.headline.after}`;

// Cached so the image is prerendered at build time (uncached file reads would make it request-time).
async function loadAssets() {
  "use cache";
  const dir = join(process.cwd(), "src/app/_og-fonts");
  const [css, display, serif, mono] = await Promise.all([
    readFile(join(process.cwd(), "src/app/globals.css"), "utf8"),
    readFile(join(dir, "Unbounded-Bold.ttf")),
    readFile(join(dir, "InstrumentSerif-Italic.ttf")),
    readFile(join(dir, "JetBrainsMono-Regular.ttf")),
  ]);
  // Cached values are serialised, so fonts travel as base64 and are decoded below.
  const b64 = (b: Buffer) => b.toString("base64");
  return { tokens: parseThemeTokens(css).dark, display: b64(display), serif: b64(serif), mono: b64(mono) };
}

const toArrayBuffer = (b64: string) => Uint8Array.from(Buffer.from(b64, "base64")).buffer;

export default async function OpengraphImage() {
  const assets = await loadAssets();
  const t = assets.tokens;
  const [display, serif, mono] = [assets.display, assets.serif, assets.mono].map(toArrayBuffer);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          background: t["bg"],
          backgroundImage: `linear-gradient(${t["line"]} 1px, transparent 1px), linear-gradient(90deg, ${t["line"]} 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
          color: t["ink"],
          fontFamily: "Unbounded",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "JetBrains Mono", fontSize: 24, color: t["mute"], letterSpacing: 3 }}>
          <div style={{ width: 16, height: 16, borderRadius: 999, background: t["accent-fill"] }} />
          {site.shortName.toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 40, marginBottom: 20 }}>{profile.name}</div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 84, lineHeight: 1, letterSpacing: -3 }}>
            <span>{profile.headline.before}&nbsp;</span>
            <span style={{ fontFamily: "Instrument Serif", fontSize: 92, letterSpacing: 0, color: t["accent-text"] }}>
              {profile.headline.accent}
            </span>
            <span>{profile.headline.after}</span>
          </div>
        </div>
        <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 24, color: t["ice"] }}>{profile.role}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Unbounded", data: display, weight: 700, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
        { name: "JetBrains Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
