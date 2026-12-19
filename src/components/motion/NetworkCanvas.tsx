"use client";

import dynamic from "next/dynamic";

// Canvas-heavy island: loaded on the client only, after the page is already complete.
const NeuralField = dynamic(() => import("./NeuralField"), { ssr: false });

/** Hero backdrop: the neural field inside a masked layer so text stays readable. */
export function NetworkCanvas() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_70%_at_70%_35%,#000_25%,transparent_80%)]">
      <NeuralField />
    </div>
  );
}
