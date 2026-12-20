// Shared content types. Based on the blueprint's "src/data/types (excerpt)" (Part 8),
// tightened so a metric cannot be displayed until it is confirmed as measured.

/** A user-supplied unknown. Every value of this shape is listed by `npm run check:todos`. */
export type Todo = `TODO(you)${string}`;

export type Link = {
  label: string;
  /** A real https URL or mailto: supplied by the user, or a user TODO marker. Never invented. */
  href: string | Todo;
};

/**
 * A metric is either still unconfirmed (rendered as a TODO placeholder with NO number)
 * or measured and confirmed by the user. Only "measured" metrics may show a value.
 */
export type Metric =
  | { status: "todo"; label: string; todo: Todo }
  | {
      status: "measured";
      label: string;
      value: number;
      prefix?: string;
      suffix?: string;
      decimals?: number;
      /** Pre-formatted value (e.g. "62.5%"), used instead of prefix/value/suffix when present. */
      display?: string;
      /** How it was measured (n and conditions). Required so a number never stands alone. */
      source: string;
    };

export type ExhibitKind = "rag" | "gym" | "agents" | "mcp";

/**
 * One box in an architecture diagram. `facts` are confirmed (from FACTS); `todo` names what is not
 * confirmed yet and renders as "To confirm: …" (the TODO marker itself never renders).
 * `unconfirmed` marks a whole stage that may not exist (dashed box), e.g. an optional reranker.
 */
export type ArchNode = {
  label: string;
  /** Which component or agent owns the stage, e.g. "JobSeeker". */
  owner?: string;
  facts: string[];
  todo?: Todo;
  unconfirmed?: boolean;
  /** A step a person performs (human in the loop), drawn distinctly from the automated stages. */
  human?: boolean;
};

export type Architecture = {
  /** "flow": stages in order, joined by arrows. "components": parts of the system, no data flow drawn. */
  kind: "flow" | "components";
  /** One-sentence text alternative, read before the list. Facts only. */
  summary: string;
  nodes: ArchNode[];
  /** Where the whole thing runs, e.g. "Served by FastAPI". */
  frame?: string;
};

/** A design decision: what was chosen, the measured alternative, and why. TODO until the owner writes it. */
export type TradeOff = {
  /** The question the decision answers. Phrased from facts only. */
  topic: string;
  decision: string | Todo;
  measured: string | Todo;
  why: string | Todo;
};

export type Project = {
  slug: string;
  title: string;
  /** 3 flagships (Exhibit Hall, in this order), the rest in the compact "Other builds" row. */
  featured: boolean;
  /** Has an MDX case study at src/content/projects/<slug>.mdx (served at /projects/<slug>). */
  caseStudy?: boolean;
  architecture?: Architecture;
  tradeoffs?: TradeOff[];
  /** One line, outcome first. Must never contain a TODO for featured projects. */
  tagline: string;
  /** 2 to 3 factual bullets. */
  highlights: string[];
  stack: string[];
  /**
   * The links row on every card (UI-2027 §3.2): Repo · Live demo · Case study (from `caseStudy`).
   * A TODO renders as a disabled "(coming soon)" chip, never a dead link.
   */
  repo: string | Todo;
  /** Live demo URL, a TODO while one is planned, or null when the project has no live demo by nature. */
  demo: string | Todo | null;
  /** Extra links beyond the row (e.g. an eval results table, a walkthrough video). */
  links: Link[];
  /** Which motion exhibit to render. */
  exhibit?: ExhibitKind;
  /** Stage labels the exhibit's motion graphic walks through. */
  exhibitSteps?: string[];
  proof?: Metric[];
};

export type Level = "hands-on" | "building" | "exploring";

export type Skill = {
  name: string;
  level: Level;
  /** Project slugs where the skill was used (shown on hover in the Skill Map). */
  usedIn: string[];
};

export type SkillGroup = {
  id: string;
  title: string;
  skills: Skill[];
};

export type JourneyItem = {
  kind: "education" | "experience" | "certification";
  title: string;
  org: string;
  period: string | Todo;
  detail?: string;
};
