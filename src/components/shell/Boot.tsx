import { ui } from "@/data/meta";

// Static boot log (Phase 3). The animated, skippable, once-per-session sequence is added in Phase 4.
export function Boot() {
  const last = ui.boot.lines.length - 1;
  return (
    <div aria-hidden="true" className="space-y-1 font-mono text-xs text-mute">
      {ui.boot.lines.map((line, i) => (
        <p key={line} className="flex items-center gap-2">
          <span className={i === last ? "size-1.5 rounded-full bg-accent-fill ring-1 ring-accent-border" : "size-1.5 rounded-full bg-line-strong"} />
          <span className={i === last ? "text-accent-text" : undefined}>{line}</span>
          {i < last && <span className="text-ice">{ui.boot.ok}</span>}
        </p>
      ))}
    </div>
  );
}
