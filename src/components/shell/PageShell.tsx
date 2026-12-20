import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Footer } from "@/components/shell/Footer";
import { nav } from "@/data/meta";

/** Shell for standalone pages (colophon, writing): brand link home, theme toggle, main landmark, footer. */
export function PageShell({ back, children }: { back: { href: string; label: string }; children: ReactNode }) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-[color-mix(in_oklab,var(--bg)_84%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-ink">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent-fill ring-1 ring-accent-border" />
            {nav.brand}
          </Link>
          <ThemeToggle compact />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">
        <div className="mx-auto max-w-[1200px] px-5 pt-28 pb-24 md:px-8 md:pt-36">
          <Link
            href={back.href}
            className="mb-10 inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-wide text-mute uppercase hover:text-ink"
          >
            <span aria-hidden="true">←</span> {back.label}
          </Link>
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
