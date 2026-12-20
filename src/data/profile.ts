// Profile facts. Only the blueprint FACTS section (CLAUDE.md). No phone number, by decision.
import type { Link } from "./types";

export const profile = {
  name: "Siddhant Jha",
  /** Master Prompt hero headline. The accent word is set in Instrument Serif italic. */
  headline: { before: "Turning intelligence into", accent: "engineering", after: "." },
  role: "AI/ML engineer · B.Tech CSE (AI/ML), batch of 2027",
  /** Hero sub-line (UI-2027 §4.3): role, graduation year and where, in one glance. */
  subline: "AI/LLM engineer · 2027 grad · Delhi NCR or remote",
  education: {
    degree: "B.Tech CSE (AI/ML)",
    school: "KR Mangalam University",
    city: "Gurugram",
    period: "2023–2027",
  },
  location: "Faridabad / Gurugram, India",
  targets: {
    roles: ["AI/ML", "Generative AI", "LLM engineering", "Full-stack", "Data science"],
    level: "Fresher and internship roles",
    where: "Remote or Delhi NCR",
  },
  email: "siddhantjha244@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/siddhantjha313-stack" },
    { label: "LinkedIn", href: "https://linkedin.com/in/siddhant-jha-290046403" },
  ] satisfies Link[],
  /**
   * Resume PDF. Until this file exists the hero button reads "Read resume" and scrolls to the HTML
   * resume; the check happens at build time, so dropping the file in needs no code change.
   * TODO(you): add public/resume.pdf
   */
  resumePath: "/resume.pdf",
  /** Four proof points for the hero and the Recruiter Fast Lane. Facts only, no numbers. */
  proofPoints: [
    "RAG pipeline with an LLM judge validated by Cohen's kappa",
    "Two-agent job automation with real applications logged",
    "n8n workflows connected to Claude through MCP",
    "Workboard, a MERN team task manager live on Railway",
  ],
  /** Honest "what's next" line for About. Cloud is a real gap; never implied as experience. */
  next: "Next: deploying a project on a cloud platform (AWS or similar).",
} as const;
