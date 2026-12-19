import { nav } from "@/data/meta";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";

/** Fixed top bar: brand, key section links (md+), theme toggle. Works without JavaScript except the toggle and the command palette. */
export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-[color-mix(in_oklab,var(--bg)_84%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
        <a href="#hero" translate="no" className="flex min-h-11 items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-ink">
          <span aria-hidden="true" className="size-2 rounded-full bg-accent-fill ring-1 ring-accent-border" />
          {nav.brand}
        </a>
        <nav aria-label={nav.primaryLabel} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {nav.links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm text-mute transition-colors hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <CommandPalette />
          <ThemeToggle compact />
        </div>
      </div>
    </header>
  );
}
