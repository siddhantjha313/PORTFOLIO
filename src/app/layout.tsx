import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono, Unbounded } from "next/font/google";
import { ThemeProvider } from "@/components/shell/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { site, ui } from "@/data/meta";
import { bootInitScript, themeInitScript } from "@/lib/theme";
import { jsonLdScript, personJsonLd, siteUrl } from "@/lib/seo";
import { profile } from "@/data/profile";
import "./globals.css";

// Fonts per CLAUDE.md. Unbounded loaded successfully through next/font/google (Phase 2 check),
// so the Bricolage Grotesque fallback is only listed in the CSS font stack.
const display = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument-serif",
  display: "swap",
});
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

// URLs resolve against siteUrl(): site.url once set, else Vercel's production domain (see src/lib/seo.ts).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: site.name, template: `%s` },
  description: site.description,
  applicationName: site.shortName,
  authors: [{ name: profile.name, url: siteUrl() }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    siteName: site.shortName,
    title: site.name,
    description: site.description,
    url: "/",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1015" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme is set by the inline script before paint, so the server markup cannot match it.
    <html
      lang={site.locale}
      suppressHydrationWarning
      className={`${display.variable} ${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + bootInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(personJsonLd()) }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-accent-fill px-5 py-3 font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {ui.skipToContent}
        </a>
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
