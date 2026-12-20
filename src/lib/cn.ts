import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** The custom type-scale steps from globals.css @theme. Without them, tailwind-merge reads `text-title`
 *  as a colour and drops it (or `text-ink`) when both appear in one cn() call. */
export const TYPE_SCALE = ["2xs", "subtitle", "heading", "title", "display", "hero"] as const;

const twMerge = extendTailwindMerge({ extend: { theme: { text: [...TYPE_SCALE] } } });

/** Merge class names, resolving conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
