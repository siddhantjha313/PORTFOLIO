// Development-only design-token test page: every token and token pair, side by side in both themes.
// Returns 404 in production builds, so its labels are developer text, not site copy.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Kbd } from "@/components/ui/Kbd";
import { checkPairs, GATED_PAIRS, INFO_PAIRS, MIN_RATIO, parseThemeTokens, type ThemeName } from "@/lib/contrast";
import { cn } from "@/lib/cn";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Tokens (dev)", robots: { index: false, follow: false } };

const SWATCHES = [
  "bg",
  "surface",
  "line",
  "line-strong",
  "ink",
  "mute",
  "accent-fill",
  "accent-text",
  "on-accent",
  "accent-border",
  "ice",
];

function Panel({ theme, tokens }: { theme: ThemeName; tokens: Record<ThemeName, Record<string, string>> }) {
  const gated = checkPairs(tokens, GATED_PAIRS).filter((r) => r.theme === theme);
  const info = checkPairs(tokens, INFO_PAIRS).filter((r) => r.theme === theme);

  return (
    <div data-theme={theme} className="flex min-w-0 flex-col gap-8 rounded-[var(--radius-card)] border border-line bg-bg p-6 text-ink md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{theme === "light" ? "Light" : "Dark"}</h2>
        <Chip tone="ice">data-theme=&quot;{theme}&quot;</Chip>
      </header>

      <section aria-label={`${theme} swatches`} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SWATCHES.map((name) => (
          <div key={name} className="overflow-hidden rounded-xl border border-line-strong">
            <div className="h-12" style={{ background: `var(--${name})` }} />
            <div className="bg-surface px-3 py-2 font-mono text-xs">
              <div className="text-ink">--{name}</div>
              <div className="text-mute">{tokens[theme][name]}</div>
            </div>
          </div>
        ))}
      </section>

      <section aria-label={`${theme} contrast pairs`}>
        <h3 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">Gated pairs</h3>
        <ul className="divide-y divide-line rounded-xl border border-line-strong">
          {gated.map((r) => (
            <li key={`${r.fg}-${r.bg}-${r.note ?? ""}`} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span
                className="grid h-9 w-14 shrink-0 place-items-center rounded-md font-medium"
                style={
                  r.kind === "text"
                    ? { color: `var(--${r.fg})`, background: `var(--${r.bg})` }
                    : { background: `var(--${r.bg})`, boxShadow: `inset 0 0 0 2px var(--${r.fg})` }
                }
              >
                {r.kind === "text" ? "Aa" : ""}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-xs">
                  {r.fg} on {r.bg}
                </span>
                {r.note && <span className="block text-xs text-mute">{r.note}</span>}
              </span>
              <span className="font-mono text-xs tabular-nums">{r.ratio.toFixed(2)}</span>
              <span
                className={cn(
                  "w-20 rounded-full border px-2 py-0.5 text-center font-mono text-[11px]",
                  r.pass ? "border-line-strong text-accent-text" : "border-ink bg-ink text-bg",
                )}
              >
                {r.pass ? "PASS" : "FAIL"} {MIN_RATIO[r.kind]}
              </span>
            </li>
          ))}
        </ul>
        <h3 className="mt-6 mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">Not gated</h3>
        <ul className="space-y-1 text-sm text-mute">
          {info.map((r) => (
            <li key={`${r.fg}-${r.bg}`} className="font-mono text-xs">
              {r.fg} on {r.bg}: {r.ratio.toFixed(2)} ({r.note})
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={`${theme} type`} className="space-y-3">
        <p className="font-display text-[clamp(1.6rem,7vw,2.25rem)] leading-none font-bold tracking-[-0.04em]">
          {profile.headline.before} <em className="font-serif font-normal tracking-normal italic">{profile.headline.accent}</em>
          {profile.headline.after}
        </p>
        <p className="max-w-[60ch] text-mute">
          Geist body text at 16px. Secondary copy uses --mute. <a className="text-ice underline underline-offset-4" href="#top">An --ice link</a> and{" "}
          <span className="text-accent-text">--accent-text</span>.
        </p>
        <p className="font-mono text-xs tracking-wide text-mute uppercase">JetBrains Mono · status · boot log</p>
      </section>

      <section aria-label={`${theme} controls`} className="flex flex-wrap items-center gap-3">
        <Button variant="primary" href="#top">Primary</Button>
        <Button variant="secondary" href="#top">Secondary</Button>
        <Button variant="ghost" href="#top">Ghost</Button>
        <Button disabled>Disabled (coming soon)</Button>
        <Chip>chip</Chip>
        <Chip tone="accent">hands-on</Chip>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </section>

      <Card className="bg-grid min-h-28">
        <p className="font-mono text-xs text-mute">Card on --surface with the faint grid utility (bg-grid).</p>
      </Card>
    </div>
  );
}

export default function TokensPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  const tokens = parseThemeTokens(css);

  return (
    <main id="top" className="mx-auto max-w-[1280px] px-5 py-12 md:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-2 font-mono text-xs tracking-[0.14em] text-mute uppercase">/dev/tokens · development only</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Design tokens</h1>
        </div>
        <ThemeToggle />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel theme="light" tokens={tokens} />
        <Panel theme="dark" tokens={tokens} />
      </div>
    </main>
  );
}
