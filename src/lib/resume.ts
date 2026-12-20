import { existsSync } from "node:fs";
import { join } from "node:path";
import { profile } from "@/data/profile";

/**
 * Server-only. True when public/resume.pdf exists at build time, so the Resume buttons
 * switch from "Read resume" (scroll to the HTML resume) to the PDF with no code change.
 */
export function resumeAvailable(): boolean {
  return existsSync(join(process.cwd(), "public", profile.resumePath));
}
