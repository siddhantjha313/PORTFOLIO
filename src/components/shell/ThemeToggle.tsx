"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useTheme } from "./ThemeProvider";
import { THEME_CHOICES, type ThemeChoice } from "@/lib/theme";
import { ui } from "@/data/meta";
import { cn } from "@/lib/cn";

const SIZE = 44; // tap target per option (px)

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path strokeLinecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinejoin="round" d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" />
    </svg>
  );
}

/** System: a half-filled disc (follows the OS between light and dark). */
function SystemIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const ICONS: Record<ThemeChoice, () => React.JSX.Element> = { light: SunIcon, dark: MoonIcon, system: SystemIcon };

export function ThemeToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { choice, setChoice } = useTheme();
  const reduceMotion = useReducedMotion();
  // The thumb only springs after a user action, so it never animates while hydrating.
  const [interacted, setInteracted] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const index = THEME_CHOICES.indexOf(choice);

  const select = (next: ThemeChoice, el: HTMLElement | null) => {
    setInteracted(true);
    const rect = el?.getBoundingClientRect();
    setChoice(next, rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    const jump = e.key === "Home" ? 0 : e.key === "End" ? THEME_CHOICES.length - 1 : null;
    if (!step && jump === null) return;
    e.preventDefault();
    const next = jump ?? (index + step + THEME_CHOICES.length) % THEME_CHOICES.length;
    buttons.current[next]?.focus();
    select(THEME_CHOICES[next], buttons.current[next]);
  };

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        role="radiogroup"
        aria-label={ui.theme.groupLabel}
        title={ui.theme.tooltip}
        onKeyDown={onKeyDown}
        className="relative inline-flex rounded-full border border-line-strong bg-surface p-[3px]"
      >
        <m.span
          aria-hidden="true"
          className="absolute top-[3px] left-[3px] rounded-full border border-line-strong bg-bg shadow-[inset_0_1px_0_color-mix(in_oklab,var(--ink)_8%,transparent)]"
          style={{ width: SIZE, height: SIZE }}
          initial={false}
          animate={{ x: index * SIZE }}
          transition={
            interacted && !reduceMotion
              ? { type: "spring", stiffness: 520, damping: 34, mass: 0.7 }
              : { duration: 0 }
          }
        />
        {THEME_CHOICES.map((option, i) => {
          const Icon = ICONS[option];
          const checked = option === choice;
          return (
            <button
              key={option}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={ui.theme.options[option]}
              tabIndex={checked ? 0 : -1}
              onClick={(e: MouseEvent<HTMLButtonElement>) => select(option, e.currentTarget)}
              className={cn(
                "relative z-10 grid place-items-center rounded-full transition-colors duration-200",
                checked ? "text-ink" : "text-mute hover:text-ink",
              )}
              style={{ width: SIZE, height: SIZE }}
            >
              <Icon />
            </button>
          );
        })}
      </div>
      <span className={cn("font-mono text-xs tracking-wide text-mute uppercase", compact && "hidden lg:inline")} aria-hidden="true">
        {ui.theme.options[choice]}
      </span>
    </div>
  );
}
