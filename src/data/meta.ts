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
    work: "Work",
    resume: "Resume",
    /** Shown while public/resume.pdf is missing: scrolls to the HTML resume instead of a dead control. */
    readResume: "Read resume",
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
  palette: {
    open: "Open command palette",
    placeholder: "Jump to a section or project…",
    empty: "No matches",
  },
} as const;

/** Under the Hood: lifecycle of this website (Master Prompt, signature idea 5). */
export const lifecycle = [
  { id: "request", label: "Request", detail: "Your browser asks the hosting edge network for the page." },
  {
    id: "edge-cache",
    label: "Edge cache",
    detail: "The page is prebuilt, so the edge can answer from its cache with HTML, fonts and images. No code runs per visit.",
  },
  {
    id: "server-render",
    label: "Server render",
    detail: "React Server Components rendered every section once, at build time, from typed data files. There is no database.",
  },
  {
    id: "static-html",
    label: "Static HTML",
    detail: "The HTML already holds every word on this page, so it reads in full with JavaScript turned off.",
  },
  {
    id: "hydrate",
    label: "Hydrate islands",
    detail: "Only small client islands load JavaScript: theme toggle, command palette, Exhibit Hall, Eval Lab and the playground.",
  },
  {
    id: "web-vitals",
    label: "Web Vitals",
    detail: "Loading speed, layout stability and responsiveness are checked with Lighthouse on the live site.",
  },
] as const;

/** Under the Hood section copy. Scores render only once measured (see `lighthouse`). */
export const underTheHoodCopy = {
  title: { before: "Under the", accent: "hood", after: "." },
  lead: "How this page reached you. Scroll to follow one request through the stack.",
  diagramLabel: "Request lifecycle of this website",
  vitalsTitle: "Lighthouse, mobile",
  vitalsPending: "Not measured yet",
  vitalsNote: "Scores appear here only after a real Lighthouse run on the live site.",
  vitalsLabels: { performance: "Performance", accessibility: "Accessibility", bestPractices: "Best practices", seo: "SEO" },
} as const;

/** Lighthouse scores are filled only with measured values (Phase 8). */
export const lighthouse = {
  performance: "TODO(measure)",
  accessibility: "TODO(measure)",
  bestPractices: "TODO(measure)",
  seo: "TODO(measure)",
} as const;

/** Two-digit section number for eyebrows, from the order above (e.g. "03"). */
export function sectionNumber(id: SectionId): string {
  return String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");
}

/** Eyebrow text for a section, e.g. "03 / Skill Map". */
export function eyebrowFor(id: SectionId): string {
  return `${sectionNumber(id)} / ${sections.find((s) => s.id === id)?.label ?? ""}`;
}

export const nav = {
  brand: "Siddhant Jha",
  primaryLabel: "Primary",
  links: [
    { id: "exhibits", label: "Work" },
    { id: "eval-lab", label: "Eval Lab" },
    { id: "journey", label: "Journey" },
    { id: "contact", label: "Contact" },
  ],
  railLabel: "Sections",
  dockLabel: "Jump to section",
  dock: [
    { id: "hero", label: "Home" },
    { id: "skills", label: "Skills" },
    { id: "exhibits", label: "Work" },
    { id: "journey", label: "Journey" },
    { id: "contact", label: "Contact" },
  ],
} as const satisfies { links: readonly { id: SectionId; label: string }[]; dock: readonly { id: SectionId; label: string }[] } & Record<string, unknown>;

/** Label for a link the user has not supplied yet. */
export const pendingLink = (label: string) => `${label} (coming soon)`;

/** Links row on every project card (UI-2027 §3.2) and the source line on every demo (§3.1). */
export const linkRowCopy = {
  label: "Project links",
  repo: "Repo",
  demo: "Live demo",
  caseStudy: "Case study",
  noDemo: "No live demo",
  noCaseStudy: "No case study",
} as const;

/** /colophon (UI-2027 §3.4): how the site is built, what is real, illustrative, simulated, and still missing. */
export const writingCopy = {
  title: "Writing",
  metaDescription: "Notes on building and evaluating LLM systems.",
  back: "Home",
  lead: "Notes on building and evaluating LLM systems.",
  empty: "Nothing published yet.",
  backToIndex: "All writing",
  minutes: (n: number) => `${n} min read`,
  footerLink: "Writing",
  heroLatest: "Latest writing",
} as const;

export const colophonCopy = {
  title: "Colophon",
  metaDescription: "How this portfolio is built, what on it is real, what is illustrated or simulated, and what is still missing.",
  back: "Home",
  lead: "How this site is built, and an honest account of what on it is real, what is an illustration or a simulation, and what is still missing.",
  built: {
    title: "How it is built",
    items: [
      "Next.js App Router and TypeScript, statically generated: every page is plain HTML before any JavaScript runs.",
      "Tailwind CSS with design tokens for a light and a dark theme, both checked for WCAG AA contrast in CI.",
      "Fonts are self-hosted. No analytics, no tracking, no cookies. The theme and the animation setting are kept in your browser only.",
      "Tested with Vitest, Playwright and axe in both themes, at phone to desktop widths, with reduced motion and keyboard only.",
      "Built with Claude Code as a pair programmer.",
    ],
  },
  real: {
    title: "What is real",
    items: [
      "Every fact about me, my education, internship, certifications and projects comes from my own records.",
      "The eval numbers are computed by a script in the repository from my own files. A number appears only with how many cases it comes from and what it was measured under.",
      "The contact links go to my real email, GitHub and LinkedIn.",
    ],
  },
  illustrative: {
    title: "What is illustrated",
    items: [
      "The moving graphics in the Exhibit Hall and the pipeline in the Eval Lab are illustrations of how each system works, not screenshots or recordings.",
      "Architecture diagrams show confirmed facts only. A stage that may not exist is dashed, and anything not yet confirmed is marked \"To confirm\".",
    ],
  },
  simulated: {
    title: "What is simulated",
    items: [
      "The three AI Playground demos call no model. They run on example data written for this site, and each one is labelled \"Simulated\" on the demo itself.",
    ],
  },
  outstanding: {
    title: "Still missing",
    lead: "Counted from the site's own data when it was built.",
    links: (n: number) => `${n} project ${n === 1 ? "link is" : "links are"} not published yet (shown as "coming soon", never as a dead link).`,
    metrics: (n: number, total: number) => `${n} of ${total} eval figures are not measured yet (shown as "Not measured yet").`,
    resume: "The resume PDF is not uploaded yet; the resume section on the home page is the readable version.",
    lighthouse: "Lighthouse scores for the live site are not measured yet.",
    workboard: "Workboard's Railway deployment was not reachable on 20 December 2026, so its live demo is not linked until it is back.",
  },
  footerLink: "Colophon",
} as const;

export const demoSourceCopy = {
  note: "Simulated: example data written for this site, not output from the real pipeline.",
  basedOn: "Real project",
  repo: "Repo",
  evalRun: "Eval Lab results",
} as const;

export const copy = {
  hero: {
    eyebrow: "The Intelligence Lab",
    status: "online",
    proofLabel: "What I have built",
    otherLabel: "Other builds",
    factsLabel: "Quick facts",
  },
  about: {
    title: { before: "Learning by", accent: "building", after: "." },
    body: [
      "I'm a B.Tech CSE (AI/ML) student at KR Mangalam University in Gurugram, graduating in 2027.",
      "I build LLM systems: a retrieval pipeline whose answers are graded by an LLM judge, two agents that find and apply to jobs once I approve each role, and n8n workflows connected to Claude through MCP. I also build full-stack apps, like Workboard, a MERN team task manager with role-based access.",
      "As a Data Analyst Intern at Elevance, I explored Google Play Store data with Pandas, NumPy, Matplotlib and Seaborn.",
    ],
    facts: {
      education: "Education",
      location: "Based in",
      openTo: "Open to",
      experience: "Experience",
    },
  },
  skills: {
    title: { before: "The stack,", accent: "honestly", after: "." },
    lead: "Ordered by what 2027 AI roles ask for most. Levels are self-assessed.",
    legend: {
      "hands-on": "shipped in a project",
      building: "used in a project, still deepening",
      exploring: "studying, not yet shipped",
    },
    usedIn: "Used in",
  },
  exhibits: {
    title: { before: "Three systems,", accent: "explained", after: "." },
    lead: "Each exhibit shows how one project works. The moving diagrams are illustrations, not screenshots.",
    exhibitLabel: "Exhibit",
    stackLabel: "Stack",
    linksLabel: "Links",
    proofLabel: "Measured",
    alsoBuilt: "Other builds",
    /** Plain vertical list of every project, independent of the horizontal rail (UI-2027 §6.1). */
    allProjects: "View all projects",
  },
  evalLab: {
    title: { before: "Measured, not", accent: "guessed", after: "." },
    lead: "The flagship RAG pipeline is graded by an LLM judge, and the judge itself is checked before its scores are trusted.",
    kappaTitle: "Why Cohen's kappa",
    kappaBody:
      "Kappa measures how far two raters agree beyond what chance alone would produce: 1 is perfect agreement, 0 is no better than chance. A judge with low agreement is not trusted to grade anything.",
    stepsTitle: "How a judge is validated",
    steps: [
      "The judge grades a set of answers.",
      "Its grades are compared with reference labels for the same answers.",
      "Cohen's kappa summarises the agreement.",
    ],
    pipelineTitle: "The pipeline under evaluation",
    pipelineLabel: "Illustration: RAG pipeline with an LLM judge and an agreement check",
    agreementStep: "Agreement check (Cohen's kappa)",
  },
  /** The measured results panel (UI-2027 §1.3). Every figure comes from results/latest.json. */
  evalResults: {
    title: "The numbers",
    lead: "Computed by a script in this repo from the files in data/. Every figure shows how many cases it comes from and what it was measured under. A figure without those is not shown.",
    commandLabel: "Reproduce every number",
    copyCommand: "Copy command",
    copied: "Command copied",
    readme: "How each number is computed: evals/README.md",
    measuredOn: "Measured on",
    notMeasured: "Not measured yet",
    needs: "Needs",
    golden: { title: "Golden set", size: "Questions", difficulty: "Difficulty mix" },
    agreement: { title: "Judge–human agreement" },
    taxonomy: { title: "Failure taxonomy", modes: "Failure modes, most frequent first" },
    retrieval: { title: "Retrieval", recall: "Recall@k", precision: "Context precision (precision@k)" },
    generation: { title: "Generation", passRate: "Answer pass rate (judge)", faithfulness: "Faithfulness", relevance: "Answer relevance" },
    baseline: { title: "Baseline: BM25 only vs full RAG", bm25: "BM25 recall@k", full: "Full RAG recall@k" },
    fix: { title: "One fix, measured", delta: "Change", before: "Before", after: "After" },
    latency: { title: "Latency and cost", p50: "p50 latency", p95: "p95 latency", cost: "Cost per query" },
    agents: { title: "Agent runs", success: "Task success", cost: "Cost per task" },
    gym: { title: "Rep counting", error: "Mean rep-count error", failing: "Clips that missed, by condition" },
  },
  journey: {
    title: { before: "The", accent: "journey", after: "." },
    kinds: { education: "Education", experience: "Experience", certification: "Certification" },
  },
  resume: {
    title: { before: "Resume, on", accent: "one", after: " page." },
    lead: "Everything a recruiter needs, readable right here.",
    download: "Download PDF",
    copy: "Copy as text",
    copied: "Copied to clipboard",
    headings: {
      education: "Education",
      experience: "Experience",
      projects: "Projects",
      certifications: "Certifications",
      skills: "Hands-on skills",
      contact: "Contact",
    },
  },
  contact: {
    title: { before: "Have an idea worth", accent: "building", after: "?" },
    lead: "I'm open to fresher and internship roles in AI/ML, Generative AI, LLM engineering, full-stack and data science, remote or in Delhi NCR.",
    copyEmail: "Copy email",
    copied: "Email copied",
  },
  footer: {
    copyright: "© 2026 Siddhant Jha",
    built: "Built with Next.js and Claude Code.",
    honesty: "Diagrams are illustrations. Playground demos are simulated.",
  },
} as const;

/** Labels inside the exhibit motion graphics. */
export const exhibitCopy = {
  rag: {
    tokens: ["The", "answer", "is", "built", "from", "retrieved", "passages,", "then", "graded."],
    streamLabel: "Generated answer (illustration)",
  },
  gym: {
    angleLabel: "Elbow angle",
    repLabel: "Rep",
    caption: "Illustration of the idea, not footage of the app.",
  },
  agents: {
    /** Who owns each lane, left to right. `lanes` must add up to the project's exhibitSteps (unit-tested). */
    groups: [
      { label: "JobSeeker", lanes: 2 },
      { label: "Me", lanes: 1, human: true },
      { label: "JobSubmitter", lanes: 2 },
    ],
    card: "Role",
    logged: "Application logged",
  },
  mcp: { claude: "Claude", bridge: "MCP", n8n: "n8n", workflow: "Workflow" },
  kappa: {
    pending: "Measurement pending",
    pendingNote: "The verified value appears here once measured.",
  },
} as const;

/** Hero stat strip. Every value is counted from the data layer, so it is always true. */
export const statLabels = {
  projects: "projects built",
  featured: "systems explained below",
  certifications: "IBM certifications",
  graduating: "graduating",
} as const;

export const paletteCopy = {
  title: "Command palette",
  hint: "Press Ctrl\u00a0K (⌘\u00a0K on Mac) to jump anywhere.",
  trigger: "Search",
  close: "Close",
  groups: { sections: "Sections", projects: "Projects", actions: "Actions" },
  actions: {
    toggleTheme: "Toggle theme",
    copyEmail: "Copy email",
    email: "Send an email",
    github: "Open GitHub",
    linkedin: "Open LinkedIn",
  },
  done: { copied: "Email copied", theme: "Theme changed" },
  instructions: "Use the arrow keys to move, Enter to choose, Escape to close.",
} as const;


/** Case-study pages (/projects/[slug]). */
export const caseStudyCopy = {
  eyebrow: "Case study",
  back: "Back to the projects",
  home: "Home",
  stack: "Stack",
  links: "Links",
  contents: "On this page",
  sections: ["Problem", "Approach", "Architecture", "Evaluation", "Results", "What broke", "Trade-offs", "What I would change next"],
  open: "Read the case study",
  /** Architecture diagram and trade-offs block (UI-2027 §2.2, §2.3). */
  architecture: {
    label: "Architecture",
    toConfirm: "To confirm",
    unconfirmedStage: "Not confirmed: this stage may not exist",
    notConfirmedShort: "not confirmed",
    humanStage: "Human in the loop: done by me, not by an agent",
    flowNote: "Stages in order",
    componentsNote: "Parts of the system. How data moves between them is not confirmed yet.",
  },
  tradeoffs: {
    decision: "Decision",
    measured: "Measured alternative",
    why: "Why",
    notWritten: "Not written yet.",
  },
  titleSuffix: "case study",
} as const;

/** Pause control for looping animations (WCAG 2.2.2). The button label stays fixed; aria-pressed carries state. */
export const motionCopy = {
  pause: "Pause animations",
  palettePause: "Pause animations",
  paletteResume: "Play animations",
  paused: "Animations paused",
  resumed: "Animations playing",
} as const;
