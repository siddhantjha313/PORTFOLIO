"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Kbd } from "@/components/ui/Kbd";
import { cn } from "@/lib/cn";
import { motionCopy, paletteCopy, sections, ui } from "@/data/meta";
import { setMotionPaused, useMotionPaused } from "@/lib/motion-pause";
import { projects } from "@/data/projects";
import { projectAnchor } from "@/lib/anchors";
import { profile } from "@/data/profile";
import { fuzzyFilter } from "@/lib/fuzzy";
import { scrollToId } from "@/lib/scroll";
import { useTheme } from "./ThemeProvider";

type Group = keyof typeof paletteCopy.groups;
type Command = { id: string; label: string; group: Group; keywords?: string; run: () => void };

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * Command palette (Ctrl/Cmd+K). A native modal <dialog> gives the focus trap, Escape and an inert page;
 * the search box is an ARIA combobox over a grouped listbox. The trigger only renders once JavaScript
 * runs, because without JS there is nothing for it to open.
 */
export function CommandPalette() {
  const mounted = useMounted();
  const { resolved, setChoice } = useTheme();
  const motionPaused = useMotionPaused();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const uid = useId();

  const commands = useMemo<Command[]>(() => {
    const github = profile.links.find((l) => l.label === "GitHub");
    const linkedin = profile.links.find((l) => l.label === "LinkedIn");
    const list: Command[] = [
      // Only sections that exist on the page (unbuilt ones are skipped at open time, see `available`).
      ...sections.map((s) => ({ id: `s-${s.id}`, label: s.label, group: "sections" as const, run: () => scrollToId(s.id) })),
      ...projects.map((p) => ({
        id: `p-${p.slug}`,
        label: p.title,
        group: "projects" as const,
        keywords: p.stack.join(" "),
        run: () => scrollToId(projectAnchor(p)),
      })),
      {
        id: "a-theme",
        label: paletteCopy.actions.toggleTheme,
        group: "actions",
        keywords: "dark light mode colour color",
        run: () => {
          const next = resolved === "dark" ? "light" : "dark";
          setChoice(next, { x: innerWidth / 2, y: innerHeight / 3 });
          setStatus(`${paletteCopy.done.theme}: ${ui.theme.options[next]}`);
        },
      },
      {
        id: "a-motion",
        label: motionPaused ? motionCopy.paletteResume : motionCopy.palettePause,
        group: "actions",
        keywords: "motion animation stop still reduce",
        run: () => {
          const next = !motionPaused;
          setMotionPaused(next);
          setStatus(next ? motionCopy.paused : motionCopy.resumed);
        },
      },
      {
        id: "a-copy",
        label: paletteCopy.actions.copyEmail,
        group: "actions",
        keywords: "contact clipboard",
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(
            () => setStatus(paletteCopy.done.copied),
            () => {},
          );
        },
      },
      { id: "a-mail", label: paletteCopy.actions.email, group: "actions", keywords: "contact mail", run: () => (location.href = `mailto:${profile.email}`) },
    ];
    if (github) list.push({ id: "a-gh", label: paletteCopy.actions.github, group: "actions", keywords: "code repos", run: () => window.open(github.href, "_blank", "noopener,noreferrer") });
    if (linkedin) list.push({ id: "a-li", label: paletteCopy.actions.linkedin, group: "actions", keywords: "profile", run: () => window.open(linkedin.href, "_blank", "noopener,noreferrer") });
    return list;
  }, [resolved, setChoice, motionPaused]);

  const [available, setAvailable] = useState<Command[]>(commands);
  const results = useMemo(() => fuzzyFilter(query, available, (c) => `${c.label} ${c.keywords ?? ""}`), [query, available]);
  const activeIndex = results.length ? Math.min(active, results.length - 1) : -1;

  const show = useCallback(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setAvailable(
      commands.filter((c) => {
        if (c.group === "sections") return !!document.getElementById(c.id.slice(2));
        if (c.group === "projects") return !!document.getElementById(`exhibit-${c.id.slice(2)}`);
        return true;
      }),
    );
    setQuery("");
    setActive(0);
    setStatus("");
    d.showModal();
    setOpen(true);
    input.current?.focus();
  }, [commands]);

  const hide = useCallback((restore = true) => {
    const d = dialog.current;
    if (d?.open) d.close();
    setOpen(false);
    if (restore) returnFocus.current?.focus?.();
  }, []);

  const runCommand = (c: Command | undefined) => {
    if (!c) return;
    hide(c.group === "actions");
    c.run();
  };

  // Global shortcut: Ctrl+K / Cmd+K toggles the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) hide();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show, hide]);

  // Keep the active option scrolled into view inside the list.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document.getElementById(`${uid}-opt-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, uid]);

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((activeIndex + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((activeIndex - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCommand(results[activeIndex]);
    }
  };

  const groups = (Object.keys(paletteCopy.groups) as Group[])
    .map((g) => ({ g, items: results.map((c, i) => ({ c, i })).filter(({ c }) => c.group === g) }))
    .filter((x) => x.items.length);

  return (
    <>
      {/* Invisible until hydrated: keeps its space (no layout shift) and is never a dead control without JS. */}
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        title={paletteCopy.hint}
        className={cn(
          "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line-strong px-3 text-sm text-mute transition-colors hover:text-ink",
          !mounted && "invisible",
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        {/* Accessible name = the visible word (WCAG 2.5.3); icon-only below lg keeps the same name. */}
        <span className="sr-only lg:not-sr-only">{paletteCopy.trigger}</span>
        <span aria-hidden="true" className="hidden lg:inline-flex">
          <Kbd className="w-14">{mounted && isMac() ? "⌘\u00a0K" : "Ctrl\u00a0K"}</Kbd>
        </span>
      </button>

      <p role="status" className="sr-only">
        {status}
      </p>

      <dialog
        ref={dialog}
        aria-labelledby={`${uid}-title`}
        onClose={() => setOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) hide(); // click on the backdrop
        }}
        className="palette m-auto mt-[12vh] w-[min(640px,calc(100vw-2rem))] max-w-none overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-surface p-0 text-ink backdrop:bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] backdrop:backdrop-blur-sm"
      >
        <h2 id={`${uid}-title`} className="sr-only">
          {paletteCopy.title}
        </h2>
        {/* The input's focus indicator is this row's ice underline (focus-within). */}
        <div className="flex items-center gap-3 border-b border-line px-4 focus-within:border-ice">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${uid}-list`}
            aria-activedescendant={activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined}
            aria-autocomplete="list"
            aria-describedby={`${uid}-help`}
            aria-label={ui.palette.placeholder}
            placeholder={ui.palette.placeholder}
            name="palette-query"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            className="min-h-14 w-full bg-transparent text-base text-ink placeholder:text-mute focus:outline-none"
          />
          <button type="button" onClick={() => hide()} className="min-h-11 shrink-0 rounded-full px-2 font-mono text-xs text-mute hover:text-ink">
            {paletteCopy.close}
            <span className="sr-only"> {paletteCopy.title}</span>
          </button>
        </div>
        <p id={`${uid}-help`} className="sr-only">
          {paletteCopy.instructions}
        </p>

        <div id={`${uid}-list`} role="listbox" aria-label={paletteCopy.title} className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain p-2">
          {groups.map(({ g, items }) => (
            <div key={g} role="group" aria-labelledby={`${uid}-g-${g}`} className="py-1">
              <div id={`${uid}-g-${g}`} role="presentation" className="px-3 py-2 font-mono text-xs tracking-[0.14em] text-mute uppercase">
                {paletteCopy.groups[g]}
              </div>
              {items.map(({ c, i }) => (
                <div
                  key={c.id}
                  id={`${uid}-opt-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onPointerMove={() => i !== activeIndex && setActive(i)}
                  onClick={() => runCommand(c)}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm text-ink aria-selected:bg-[color-mix(in_oklab,var(--ice)_14%,transparent)]"
                >
                  <span>{c.label}</span>
                  {i === activeIndex && (
                    <span aria-hidden="true" className="font-mono text-xs text-mute">
                      ↵
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
          {!results.length && <p className="px-3 py-6 text-center text-sm text-mute">{ui.palette.empty}</p>}
        </div>
      </dialog>
    </>
  );
}
