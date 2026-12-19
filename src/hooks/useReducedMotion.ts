"use client";

import { REDUCED_MOTION_QUERY } from "@/lib/theme";
import { useMediaQuery } from "./useMediaQuery";

/** True when the visitor asked for reduced motion. SSR assumes reduced (static) until hydrated. */
export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY, true);
}
