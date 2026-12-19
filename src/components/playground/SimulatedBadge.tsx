import { Chip } from "@/components/ui/Chip";
import { ui } from "@/data/meta";

/** Visible "Simulated" label for demos not backed by a real model call. Text, not colour alone. */
export function SimulatedBadge() {
  return (
    <Chip tone="ice">
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1.5" y="1.5" width="9" height="9" rx="2" strokeDasharray="2 1.6" />
      </svg>
      {ui.labels.simulated}
    </Chip>
  );
}
