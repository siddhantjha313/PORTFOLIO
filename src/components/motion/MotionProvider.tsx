"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "motion/react";

const loadFeatures = () => import("@/lib/motion-features").then((m) => m.default);

/**
 * LazyMotion: components use the small `m.*` elements, and animation features load after hydration.
 * `strict` makes a stray full `motion.*` import fail loudly instead of silently growing the bundle.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
