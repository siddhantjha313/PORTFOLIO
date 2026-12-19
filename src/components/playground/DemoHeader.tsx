import { SimulatedBadge } from "./SimulatedBadge";

/** Title row shared by the three demos: heading, Simulated badge, and what the demo really does. */
export function DemoHeader({ id, title, disclosure }: { id: string; title: string; disclosure: string }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="font-display text-xl font-semibold tracking-tight text-ink">
          {title}
        </h3>
        <SimulatedBadge />
      </div>
      <p className="mt-2 max-w-[62ch] text-sm text-mute">{disclosure}</p>
    </div>
  );
}
