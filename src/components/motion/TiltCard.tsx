"use client";

import { useRef, type ReactNode } from "react";
import { useMotionValue, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

const FINE = "(pointer: fine)";
const FINE_AND_MOTION = "(pointer: fine) and (prefers-reduced-motion: no-preference)";
const MAX_TILT = 5; // degrees

/**
 * Card with a subtle 3D tilt and a spotlight that follows a fine pointer. Both are transform/opacity only:
 * the spotlight is a fixed radial gradient moved with translate. Under reduced motion only the spotlight
 * remains (no tilt); on touch neither runs.
 */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery(FINE);
  const tilt = useMediaQuery(FINE_AND_MOTION);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 200, damping: 20 });
  const sy = useSpring(py, { stiffness: 200, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-MAX_TILT, MAX_TILT]);
  const rotateX = useTransform(sy, [0, 1], [MAX_TILT, -MAX_TILT]);
  const lightX = useMotionValue(0);
  const lightY = useMotionValue(0);
  const lightOpacity = useMotionValue(0);

  return (
    <m.div
      ref={ref}
      className={cn("group/tilt relative isolate overflow-hidden", className)}
      style={tilt ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        lightX.set(e.clientX - r.left - 160);
        lightY.set(e.clientY - r.top - 160);
        lightOpacity.set(1);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
        lightOpacity.set(0);
      }}
    >
      {fine && (
        <m.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 -z-10 size-80 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--ice)_14%,transparent),transparent_65%)] transition-opacity duration-300"
          style={{ x: lightX, y: lightY, opacity: lightOpacity }}
        />
      )}
      {children}
    </m.div>
  );
}
