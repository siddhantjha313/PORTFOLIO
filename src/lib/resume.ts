import { existsSync } from "node:fs";
import { join } from "node:path";
import { profile } from "@/data/profile";

/**
 * Server-only. True when public/resume.pdf exists at build time, so the Resume buttons
 * switch from "coming soon" to a real download with no code change.
 */
export function resumeAvailable(): boolean {
  return existsSync(join(process.cwd(), "public", profile.resumePath));
}
