"use client";

import { useEffect, useState } from "react";
import { nav, type SectionId } from "@/data/meta";
import { cn } from "@/lib/cn";

type Item = { id: SectionId; label: string };

/** Tracks which section is in the middle of the viewport. Anchors work without JavaScript. */
function useActiveSection(ids: SectionId[]): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    const list = key.split(",");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of list) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [key]);
  return active;
}

/** Desktop side rail (xl+) and mobile bottom dock (< md), sharing one active-section state. */
export function SectionRail({ items }: { items: Item[] }) {
  const active = useActiveSection(items.map((i) => i.id));
  const dock = nav.dock.filter((d) => items.some((i) => i.id === d.id));

  return (
    <>
      {/* Shown only where the page margin can hold it (>= 1360px), so it never covers content. */}
      <nav aria-label={nav.railLabel} className="fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 min-[1360px]:block">
        <ol>
          {items.map((item, i) => {
            const current = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={current ? "location" : undefined}
                  className={cn(
                    "group relative flex h-11 items-center gap-2 font-mono text-[11px] tracking-wide uppercase",
                    current ? "text-ink" : "text-mute hover:text-ink",
                  )}
                >
                  <span className="w-5 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-px w-6 origin-left bg-line-strong transition-transform duration-300",
                      current ? "scale-x-100 bg-accent-text" : "scale-x-50 group-hover:scale-x-100",
                    )}
                  />
                  <span className="pointer-events-none absolute left-full ml-2 rounded-md border border-line-strong bg-surface px-2 py-1 whitespace-nowrap text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {item.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <nav
        aria-label={nav.dockLabel}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[color-mix(in_oklab,var(--bg)_90%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="flex">
          {dock.map((d) => {
            const current = active === d.id;
            return (
              <li key={d.id} className="flex-1">
                <a
                  href={`#${d.id}`}
                  aria-current={current ? "location" : undefined}
                  className={cn(
                    "relative flex min-h-14 items-center justify-center font-mono text-[11px] tracking-wide uppercase",
                    current ? "text-ink" : "text-mute",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-4 top-0 h-0.5 origin-center bg-accent-text transition-transform duration-300",
                      current ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                  {d.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
