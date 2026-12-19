// Site metadata and every user-visible UI string. Components must not hard-code copy.

export const site = {
  name: "Siddhant Jha — The Intelligence Lab",
  shortName: "The Intelligence Lab",
  description:
    "Portfolio of Siddhant Jha, B.Tech CSE (AI/ML) student, batch of 2027: RAG with LLM-as-judge evaluation, agents, MCP automation and full-stack projects.",
  /** Needed for metadataBase, sitemap and OG URLs. */
  url: "TODO(you): production URL (e.g. the Vercel domain or a custom domain)",
  locale: "en",
} as const;

/** Section ids, in blueprint order. Labels are used by the nav, rail and command palette. */
export const sections = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skill Map" },
  { id: "exhibits", label: "Exhibit Hall" },
  { id: "eval-lab", label: "Eval Lab" },
  { id: "playground", label: "Playground" },
  { id: "under-the-hood", label: "Under the Hood" },
  { id: "journey", label: "Journey" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const ui = {
  skipToContent: "Skip to content",
  labels: {
    simulated: "Simulated",
    illustration: "Illustration",
    todo: "Coming soon",
  },
  levels: { "hands-on": "Hands-on", building: "Building", exploring: "Exploring" },
  buttons: {
    enterLab: "Enter the lab",
    resume: "Resume",
    resumeUnavailable: "Resume (coming soon)",
    github: "GitHub",
    email: "Email me",
    copyEmail: "Copy email",
    copied: "Copied",
    fastLane: "Recruiter Fast Lane",
  },
  theme: {
    groupLabel: "Colour theme",
    options: { light: "Light", dark: "Dark", system: "System" },
    tooltip: "Choose light, dark, or follow your system setting",
    paletteCommand: "Toggle theme",
  },
  boot: {
    lines: ["loading retrieval index...", "judge calibrated...", "online"],
    skip: "Skip intro",
  },
  palette: {
    open: "Open command palette",
    placeholder: "Jump to a section or project…",
    empty: "No matches",
  },
} as const;

/** Under the Hood: lifecycle of this website (Master Prompt, signature idea 5). */
export const lifecycle = [
  { id: "request", label: "Request" },
  { id: "edge-cache", label: "Edge cache" },
  { id: "server-render", label: "Server render" },
  { id: "static-html", label: "Static HTML" },
  { id: "hydrate", label: "Hydrate islands" },
  { id: "web-vitals", label: "Web Vitals" },
] as const;

/** Lighthouse scores are filled only with measured values (Phase 8). */
export const lighthouse = {
  performance: "TODO(measure)",
  accessibility: "TODO(measure)",
  bestPractices: "TODO(measure)",
  seo: "TODO(measure)",
} as const;
