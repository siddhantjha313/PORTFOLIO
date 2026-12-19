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
      /** How it was measured (dataset, method). Required so a number never stands alone. */
      source: string;
    };

export type ExhibitKind = "rag" | "gym" | "agents" | "mcp";

export type Project = {
  slug: string;
  title: string;
  /** 4 featured (Exhibit Hall), the rest in the compact "also built" row. */
  featured: boolean;
  /** One line, outcome first. Must never contain a TODO for featured projects. */
  tagline: string;
  /** 2 to 3 factual bullets. */
  highlights: string[];
  stack: string[];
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
