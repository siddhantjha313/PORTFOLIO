# CLAUDE.md — The Intelligence Lab

## Project summary

"The Intelligence Lab" is the 2027 AI/ML engineer portfolio of Siddhant Jha (B.Tech CSE AI/ML, KR Mangalam University, batch 2027), targeting fresher and internship roles in AI/ML, Generative AI, LLM engineering, full-stack and data science (Remote or Delhi NCR). It is a live AI mission-control console, not a brochure: a static hero headline "Turning intelligence into engineering." beside a quiet drawing of the real RAG pipeline (boot sequence, neural-field canvas and decorative motion removed in UI-2027 §7), a pinned horizontal Exhibit Hall (3 flagships since UI-2027 §2.1, each with its own motion graphic), Eval Lab, three Simulated playground demos, an "Under the Hood" scroll-driven diagram of how this site works, Ctrl/Cmd+K command palette, Recruiter Fast Lane, and a Light / Dark / System theme toggle. A recruiter should decide within about one second that Siddhant is worth contacting, and every claim must be true.

## Source of truth

**`docs/BLUEPRINT.pdf` is the source of truth. Re-read the relevant Part before every phase.**
If anything here disagrees with the PDF, the PDF wins; report the conflict.
Where the PDF disagrees with itself, the **Master Prompt (Part 13) is the tie-breaker** (it is the newer text).
Exception: the user decisions recorded below (dated 2026-12-20) override the PDF where they differ.
There is no BLUEPRINT.md; `docs/BLUEPRINT.pdf` + this file are the source of truth.
The old single-file HTML prototype is **discarded**: idea reference only. Never reuse its fonts (Inter, Sora), colours (purple gradients) or WebGL.

## Design tokens (copy exactly; re-verify contrast after any change)

| Token | Dark | Light | Role |
|---|---|---|---|
| `--bg` | `#0E1015` | `#F4F1EA` | Page background |
| `--surface` | `#171A22` | `#FBF9F4` | Cards and panels |
| `--line` | `#262B36` | `#D9D4C7` | Decorative hairlines and grid only (~1.3:1, never the only cue for a control) |
| `--line-strong` | `#6B7385` | `#7C7769` | Borders of interactive controls (toggle, buttons, inputs), 3:1 or better |
| `--ink` | `#F1ECE2` | `#14161B` | Primary text |
| `--mute` | `#9AA0AD` | `#5A606C` | Secondary text |
| `--accent-fill` | `#C8FF3E` | `#C8FF3E` | Lime as a fill, with dark text on both themes |
| `--accent-text` | `#C8FF3E` | `#3F6B00` | Lime as text (dark) / deep green text (light) |
| `--ice` | `#7FD4FF` | `#0B6FA4` | Secondary accent: links and diagram flow |
| `--on-accent` | `#0E1015` | `#14161B` | Derived (Phase 2): label text on lime fill |
| `--accent-border` | `#C8FF3E` | `#14161B` | Derived (Phase 2): lime button border (light needs a visible border; ink used) |

- **Token rename (decided 2026-12-20):** the PDF's dark table calls the lime accent `--lime`. That is the same token under an older name. The code uses only `--accent-fill` and `--accent-text` in both themes; never define `--lime`.
- Text on lime fill: `#0E1015` in dark (16.16:1), `#14161B` in light (15.37:1), as `--on-accent`.
- Token values live only in `src/app/globals.css`. `npm run check:contrast` (and `tests/unit/contrast.test.ts`) parses that file and fails below 4.5:1 text / 3:1 control borders, and if the no-JS dark fallback drifts from the dark block. `/dev/tokens` (dev only, 404 in production) shows every token and pair in both themes.
- Lime is used sparingly: one focus per screen.
- Light theme lime buttons need a visible 1px `--line-strong` or `--ink` border (lime vs light bg is only 1.04:1).
- Measured contrast (WCAG 2.x), dark / light: ink on bg 16.16 / 16.04; ink on surface 14.77 / 17.20; mute on bg 7.25 / 5.60; mute on surface 6.63 / 6.00; accent text on bg 16.16 / 5.62; accent text on surface 14.77 / 6.02; ice on bg 11.57 / 4.87; ice on surface 10.57 / 5.22; dark text on lime fill 16.16 / 15.37; line-strong on bg/surface 4.00 / 3.66 dark, 3.96 / 4.25 light. Targets: 4.5 text, 3.0 controls.
- Surface: film grain overlay 4 to 6 percent opacity (CSS, no image file), faint 1px grid in hero, large radius only on cards (16 to 20px), hairline borders, no heavy shadows. No purple gradients, no emoji icons, no generic card grids.
- Layout: mobile first, 12-column grid, max width 1120 to 1280px (about 1200), left-aligned hero, side rail on desktop, bottom dock on mobile.

### Theme rules
- Modes: Light, Dark, System. Default System. Persist in `localStorage` inside try/catch; site works if storage is blocked.
- `localStorage` stores the user's **choice**: `"light" | "dark" | "system"`. `<html data-theme>` holds the **resolved** value: `"light" | "dark"` only.
- In System mode a `matchMedia('(prefers-color-scheme: dark)')` listener follows live OS changes.
- No flash: tiny inline head script sets `data-theme` on `<html>` before first paint (string lives in `src/lib/theme.ts`).
- No-JS fallback: a `@media (prefers-color-scheme: dark)` rule applies the dark tokens to `:root:not([data-theme])`.
- CSS variables under `:root` (light) and `[data-theme=dark]`; map in Tailwind v4 `@theme` (**not** `@theme inline`); use `@custom-variant` for data-theme; set `color-scheme` per theme.
- Toggle: pill, SVG sun and moon (no emoji), spring thumb (Motion), visible three-state label for System, real button / radio group with aria state, 44px tap target, focus ring, tooltip.
- Transition: View Transitions API circular reveal (clip-path) from the toggle position; feature-detect `document.startViewTransition`, plain swap fallback; instant under reduced motion.
- Canvas, SVG, code cards, grain and the OG image all read CSS variables or a theme value. Add a "Toggle theme" palette command. Playwright smoke and axe run in both themes.

## Fonts

| Role | Font | Use |
|---|---|---|
| Display | Unbounded (variable) | Hero headline, section titles, big numbers |
| Editorial accent | Instrument Serif Italic | One emphasized word per headline, pull quotes |
| Body | Geist (fallback IBM Plex Sans) | Paragraphs, UI text |
| Mono | JetBrains Mono | Labels, status bar, code |

- Load with `next/font/google`; names use underscores (`Instrument_Serif`, `JetBrains_Mono`).
- **Phase 2 result:** all four load and self-host, including **Unbounded** (no fallback needed). CSS variables: `--font-unbounded`, `--font-instrument-serif`, `--font-geist`, `--font-jetbrains-mono`; Tailwind: `font-display`, `font-serif`, `font-sans`, `font-mono`.
- **Fallback rule:** Unbounded is unconfirmed on Google Fonts. Test the import. If it fails, use Bricolage Grotesque **and tell the user**. If Geist is unavailable, use IBM Plex Sans and tell the user. Confirm each of the four fonts exists in Phase 2.
- **Never** use Inter, Roboto or Space Grotesk. No layout shift from fonts.

## Honesty rules

- Content lives only in `src/data/*.ts` and `src/content/*.mdx`. **No user-visible string hard-coded in a component.** UI strings (palette commands, nav labels, "Simulated", "Illustration", button labels) live in `src/data/meta.ts`; demo copy and corpora live in `src/data/playground.ts`.
- **Links are supplied by the user only. Never invent a URL**, not even a plausible-looking repo path.
- **Metrics:** no metric is displayed until the user confirms it was measured. Until then render a `TODO(you)` placeholder and **no number**. This applies to the RAG kappa (gauge renders with no value) and every other metric.
- **Resume (changed 2026-12-20 by `docs/UI-2027.md` §4.1):** no dead control. While `public/resume.pdf` is missing, the hero button reads "Read resume" and scrolls to the HTML resume (`#resume`); the Resume section shows no download button. A `TODO(you)` comment points at `public/resume.pdf`. Never link to a missing file. Once the file exists the hero button becomes "Resume" and the section shows "Download PDF", with no code change (build-time check). Hero CTAs: Work · Resume · GitHub.
- **Phone number: not on the site and not in the repo.** Contact is email, GitHub and LinkedIn only.
- **Cloud is a real gap.** Never imply cloud experience. It may appear honestly as a "what's next" line in About.
- Only facts listed in the blueprint FACTS section may be stated as facts. **Never invent** metrics, links, users, awards, logos, testimonials, experience, or screenshots. No fake screenshots (real ones only, in `public/projects/`).
- Anything not backed by a real model call is labeled **"Simulated"** (all three playground demos, visible badge).
- Explanatory art is labeled **"Illustration"** (e.g. Gym Tracker skeleton).
- Anything unknown is `TODO(you)`; unmeasured Lighthouse numbers are `TODO(measure)` until measured. Report measured numbers only, never estimates.
- The unit test that fails if a featured project has a `TODO` link exists but is **skipped** (`it.skip`) with the comment `// unskip before release`, so the suite does not fail from day one.
- `npm run check:todos` lists every `TODO(you)` in the repo and exits 1 if any remain. The user runs it manually; it is not part of `npm test`.
- At the end, list every `TODO(you)` and every assumption made.

### FACTS (the only things the site may state)
- Name: Siddhant Jha. Education: B.Tech CSE (AI/ML), KR Mangalam University, Gurugram, 2023-2027.
- Experience: Data Analyst Intern, Elevance (Google Play Store EDA: Pandas, NumPy, Matplotlib, Seaborn, Jupyter).
- Certifications: IBM (Coursera): Data Analysis Using Python; Big Data Engineering.
- Targets: fresher and internship roles in AI/ML, Generative AI, LLM engineering, full-stack, data science; Remote and Delhi NCR. Location: Faridabad / Gurugram, India.
- Contact: siddhantjha244@gmail.com, github.com/siddhantjha313 (corrected by the owner 2026-12-20; was siddhantjha313-stack), linkedin.com/in/siddhant-jha-290046403. (No phone number.)
- P1 (flagship, featured): RAG Pipeline + LLM-as-Judge: TF-IDF/SVD, FAISS, SQLite, FastAPI; judge validated with Cohen's kappa (user confirmed 2026-12-20 that kappa was computed). Kappa value and label count: `TODO(you)`. No value is displayed until the user supplies it with its n.
- P2 (featured): AI Gym Tracker: TensorFlow, OpenCV, FastAPI, PostgreSQL, Redis, Docker, React. Accuracy: `TODO(you): accuracy metric + dataset + how measured`. The PDF's figure is removed and never displayed.
- P3 (featured): JobSeeker + JobSubmitter: two-agent system that searches Indeed, scores roles, tailors the CV, submits; real applications logged. **Human in the loop (user confirmed 2026-12-20):** after JobSeeker scores roles, Siddhant approves which go ahead; only then does JobSubmitter tailor the CV and submit. Framed as decision support. Compliance with Indeed's terms is **never claimed** (user decision 2026-12-20).
- P4 (other build since UI-2027 §2.1, keeps its case study): n8n + Claude MCP automation: n8n cloud instance connected to Claude through MCP.
- P5 (compact "also built" row): Workboard: MERN, JWT, Admin/Member RBAC, REST, Railway, given as live at https://team-task-manager-production-da73.up.railway.app. **check:links 2026-12-20: that URL returns 404 (Railway "Application not found")**, so the site no longer says "live" and the demo chip is `TODO(you)` until it is redeployed or a new URL is given.
- P6 (compact row): Google Play Store EDA (during the Elevance internship).
- Skill levels: `hands-on` | `building` | `exploring`. Cloud (AWS or similar), Kubernetes, LoRA fine-tuning, reranking, observability and LangGraph are `exploring` unless the user says otherwise. Ask the user to confirm all levels at the end.

## Stack

Next.js App Router + TypeScript (server components by default; client islands only where needed) · Tailwind CSS v4 with `@theme` tokens · `motion` (`LazyMotion` + `m` from `motion/react-m`; features load lazily) for UI entrances/hover/toggle spring · `gsap` + ScrollTrigger for pinned and scrubbed scroll (loaded lazily via `loadGsap`/`useGsapEffect` in `src/lib/gsap.ts`; `@gsap/react` was removed in Phase 7) · native scrolling only (`lenis` removed 2026-12-20, UI-2027 §6.2) · inline SVG (diagrams; no canvas since UI-2027 §7.2); no WebGL unless the budget allows · MDX case studies · `clsx` + `tailwind-merge` · Vitest · Playwright + `@axe-core/playwright` · Vercel deploy. Everything statically generated; no database. Dynamic import with `ssr: false` for canvas-heavy islands. Images via `next/image`. Pin exact versions only after install; do not copy version numbers from articles.

### Motion rules
Content complete and readable with no JavaScript and no animation. Animate transform and opacity only; 200 to 700 ms for UI. This means **never animate layout properties** (width, height, top, left, right, bottom, margin, padding).
**Four allowed exceptions**, each with a required reduced-motion static state:
1. `clip-path`: theme circular reveal. Reduced motion: instant swap.
2. `stroke-dashoffset`: Journey timeline draw, pipeline paths. Reduced motion: fully drawn.
3. `stroke` (colour/width on SVG strokes, e.g. kappa arc gauge fill). Reduced motion: final state.
4. Text count-ups. None remain since UI-2027 §7 (the About stats are plain numbers); if one returns, reduced motion shows the final value and the final value is always in the HTML.

Every animation honors `prefers-reduced-motion` with a static equivalent. Exhibit Hall is a vertical stack on mobile and reduced motion (pin only inside `gsap.matchMedia`). Canvas pauses when the tab is hidden. No auto-playing video.

## Folder tree

Create exactly this (the blueprint's root is `siddhant-portfolio/`; here the root is the repo root):

```
├─ docs/BLUEPRINT.pdf                source of truth (never modify)
├─ CLAUDE.md                         repo rules
├─ package.json  tsconfig.json  next.config.ts   (no postcss.config.mjs: see note below)
├─ vitest.config.ts  playwright.config.ts  .github/workflows/ci.yml
├─ public/
│  ├─ og.png                         1200x630 social card
│  ├─ resume.pdf                     TODO(you): user drops it in (path decided 2026-12-20; replaces PDF's resume/Siddhant-Jha-Resume.pdf)
│  └─ projects/                      real screenshots only
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                  fonts, metadata, JSON-LD Person
│  │  ├─ page.tsx                    composes all sections in order
│  │  ├─ globals.css                 tokens, grain, grid, reduced-motion
│  │  ├─ opengraph-image.tsx         generated share image
│  │  ├─ sitemap.ts   robots.ts
│  │  └─ projects/[slug]/page.tsx    MDX case study pages
│  ├─ components/
│  │  ├─ shell/
│  │  │  Nav.tsx  SectionRail.tsx  ScrollProgress.tsx
│  │  │  CommandPalette.tsx  ThemeProvider.tsx  ThemeToggle.tsx
│  │  │  FastLane.tsx  Footer.tsx   (SmoothScroll.tsx removed with Lenis)
│  │  ├─ sections/
│  │  │  Hero.tsx  About.tsx  SkillMap.tsx  ExhibitHall.tsx
│  │  │  EvalLab.tsx  Playground.tsx  UnderTheHood.tsx
│  │  │  Journey.tsx  Resume.tsx  Contact.tsx
│  │  ├─ exhibits/
│  │  │  RagJudgeExhibit.tsx  GymTrackerExhibit.tsx  JobAgentsExhibit.tsx
│  │  │  McpWorkflowExhibit.tsx  ExhibitFrame.tsx
│  │  ├─ playground/
│  │  │  RagExplorer.tsx  PromptLab.tsx  AgentSimulator.tsx  SimulatedBadge.tsx
│  │  ├─ motion/
│  │  │  Reveal.tsx  MotionToggle.tsx  MotionProvider.tsx   (UI-2027 §7 removed Boot, NetworkCanvas,
│  │  │  KineticHeadline, CountUp, Magnetic, TiltCard, Typewriter, Marquee; headline is ui/Headline.tsx)
│  │  ├─ viz/
│  │  │  PipelineDiagram.tsx  KappaGauge.tsx  SkillConstellation.tsx
│  │  │  LifecycleDiagram.tsx  SkeletonRep.tsx
│  │  └─ ui/  Button.tsx  Chip.tsx  Section.tsx  Card.tsx  Kbd.tsx
│  ├─ data/     profile.ts  projects.ts  skills.ts  journey.ts  playground.ts  meta.ts
│  ├─ content/projects/              one MDX per featured project
│  ├─ hooks/    useReducedMotion.ts  useInView.ts  useMediaQuery.ts
│  └─ lib/      cn.ts  seo.ts  fuzzy.ts  theme.ts  (theme-init inline script string)
├─ tests/
│  ├─ unit/     data.test.ts  fuzzy.test.ts
│  └─ e2e/      smoke.spec.ts  reduced-motion.spec.ts  a11y.spec.ts
└─ .claude/skills/                   Claude Code skills (installed separately)
```

**Deviation from the PDF tree (Phase 0):** Next.js 16.5 builds with Turbopack, and its bundled docs (`node_modules/next/dist/docs/app/getting-started/css.md`) load Tailwind v4 through the `@tailwindcss/turbopack` loader in `next.config.ts`. `postcss.config.mjs` is only for webpack/Rspack builds, so it is not created. Next.js 16.5 has breaking changes: read `node_modules/next/dist/docs/` before using a Next API (see AGENTS.md).
Also added beyond the tree: `src/data/types.ts` (the PDF's "src/data/types" excerpt), `src/lib/contrast.ts`, `scripts/check-todos.ts`, `scripts/check-contrast.ts`, `src/app/dev/tokens/page.tsx` (dev only), `tests/unit/contrast.test.ts`, `tests/unit/theme.test.ts`, Phase 3: `src/components/ui/CopyButton.tsx`, `src/components/exhibits/ExhibitFigure.tsx`, `src/lib/todo.ts` (`isTodo`: TODO values are never rendered), `src/lib/resume.ts` (build-time check for `public/resume.pdf`), `AGENTS.md` (Next's own agent rules), `eslint.config.mjs`, `.npmrc` (`save-exact`), `.gitkeep` files in empty folders.

Exhibit Hall (Phase 5): `ExhibitScroller` pins and scrubs horizontally only when `(prefers-reduced-motion: no-preference) and (min-width: 768px)` matches (the UI-2027 §6.1 gate, restored 2026-12-20 after a 1024x720 interim) AND every panel's content fits below the nav (`panelsFit`, re-checked on resize). The fit check is the height guard: measured, 768x640 and 1024x700 stay a stack; 768x1024, 1024x768 and 1280x700 pin with nothing clipped, and only then sets `data-pinned` (CSS turns the stack into a track). `ExhibitMotion` animates each server-rendered graphic toward its static final frame and plays only while in view. Skeleton loaders were deliberately not added: nothing loads asynchronously and every exhibit ships its final frame in HTML. Use a placeholder only for real screenshots via next/image later.

Motion layer (Phase 4): `src/components/motion/NeuralField.tsx` (canvas implementation, loaded by `NetworkCanvas` with `next/dynamic` `ssr:false`) and `src/lib/scroll.ts` (shared `scrollToId`/`jumpTo`, native scrolling) were added beyond the tree. The head script adds `html.js` (gates CSS-only entrances) and, on the first visit of a session with motion allowed, `html.boot`; the boot overlay is timed in CSS and hides itself even if hydration fails. `html` has `scroll-padding-top: 5rem` (nav) and, below md, `scroll-padding-bottom` (dock), so never pass an extra offset. Never wrap a pinned ScrollTrigger in `Reveal` (a transform breaks pinning). `Typewriter`, `Marquee` and `FastLane` are still stubs (not requested in Phase 4).

Phase 6: added `src/components/playground/DemoHeader.tsx`, `src/components/viz/PipelineFlow.tsx`, `src/components/viz/EvalMotion.tsx`, `src/components/viz/LifecycleScrub.tsx`, `src/lib/retrieval.ts` (TF-IDF for the Simulated RAG Explorer) and `tests/unit/retrieval.test.ts`. The PDF's motion table says the lifecycle has "7 nodes"; the Master Prompt lists 6 stages, and it wins: 6 nodes. Every demo renders its complete result in the HTML; JS only replays it. Lighthouse tiles show "Not measured yet" until `lighthouse` in meta.ts holds measured values.

Phase 7: MDX via `@next/mdx` (`src/mdx-components.tsx` is required; TODO(you) lines in MDX never render, a section's missing facts show "Coming soon" once). `src/proxy.ts` gives unknown `/projects/*` slugs a real 404 (its matcher excludes the featured slugs; `tests/unit/proxy.test.ts` keeps it in sync). Also added: `src/app/icon.svg`, `src/lib/motion-pause.ts` + `MotionToggle` ("Pause animations", WCAG 2.2.2, also a palette command), `MotionProvider`, `src/lib/motion-features.ts`, `tests/e2e/helpers.ts`, `tests/e2e/keyboard.spec.ts`.
Performance decisions (Phase 7, measured): GSAP, ScrollTrigger and Lenis load after hydration (dynamic import), and motion uses LazyMotion; first-load JS for modern browsers went from ~252 KB to ~181 KB gzipped (the 38.6 KB `noModule` polyfill chunk is not downloaded by modern browsers). The boot sequence was moved from a full-screen overlay into the hero status log: the overlay cost Lighthouse Performance 76 → 90 and FCP 2.6 s → 0.9 s on a first visit, and a cover can never meet the LCP gate. The hero headline has fixed line breaks (Turning / intelligence / into engineering.) because the fallback font wrapped to 2 lines and Unbounded to 3 (CLS 0.044 → 0). Controls that appear on hydration (palette trigger, Pause animations) render `invisible` on the server to reserve their space. Text never fades in animated diagrams (only decorative markers), so contrast holds on every frame.

UI-2027 §2 (project substance): flagships in order RAG, JobSeeker + JobSubmitter, AI Gym Tracker; n8n + MCP, Workboard and the EDA are "Other builds". `caseStudy: true` decides which projects have an MDX page (route, sitemap and `src/proxy.ts` follow `caseStudyProjects`). Each flagship has `architecture` and `tradeoffs` in `src/data/projects.ts`, rendered by `viz/ArchitectureDiagram.tsx` and `projects/TradeOffs.tsx` through the MDX tags `<Architecture slug>` and `<TradeOffs slug>`. Architecture `facts` are confirmed facts only; a `todo` renders as "To confirm: …" (never the marker), and `unconfirmed` stages (RAG rerank, gym rep logic) are dashed until the owner confirms or deletes them. The job agents' human approval step is confirmed (owner, 2026-12-20) and drawn as a `human` stage; Indeed terms compliance is never claimed. Case-study sections: Problem, Approach, Architecture, Evaluation, Results, What broke, Trade-offs, What I would change next (a unit test checks every MDX).

UI-2027 §6 (accessibility): each project has a real anchor from `src/lib/anchors.ts` (`#project-rag`, `#project-gym`, `#project-agents`, `#project-mcp`, `#project-workboard`, `#project-play-store-eda`); the Exhibit Hall intro has a plain "View all projects" list; in the pinned hall, anchor clicks, hashchange/back and a shared URL land on the right panel, and a keyboard focus jump finishes the scrub at once (2.4.11). `tests/e2e/wcag22.spec.ts` covers 2.5.8 target size, 2.4.11 focus not obscured, reflow at 320px and 640x400 (200% zoom), anchors, Home/End and the palette. No drag interactions exist (2.5.7 not applicable).

UI-2027 §1 (evals): `evals/` is a Python 3.9 standard-library harness (no API key, no network). `python evals/run.py --dataset data/golden.jsonl` computes every Eval Lab figure from the owner's files in `data/` (formats in `evals/README.md`) and writes `results/latest.json` deterministically; the site imports that file at build time (`src/data/evals.ts`, JSON import with `with { type: "json" }` so Playwright's Node loader accepts it). **The harness never runs the RAG pipeline or calls a judge**: the real pipeline's outputs and judge verdicts are exported into `data/system_outputs.jsonl`, and `evals/judge.py` only records the real judge (model, prompt version, prompt: TODO(you)). `evals/baseline_bm25.py` is a real BM25 retriever over `data/corpus.jsonl`. A figure renders only with its value, its n and every condition (judge, k, model, hardware, currency); otherwise that figure alone shows "Not measured yet" and names what it needs. Exhibit proof lines and the kappa gauge come from the same file (`kappaMetric`, `agentMetrics`, `gymMetrics`); never type a metric into `src/data`. Synthetic test rows live only in `evals/tests/fixtures/` and a unit test fails if `results/latest.json` was built from them. Scripts: `evals`, `test:evals`, `check:evals` (CI: committed results must match their inputs). `check:todos` also scans `data/` and `evals/` (including `.py`).

UI-2027 §3 (credibility): every project has `repo` and `demo` (URL, `TODO(you)`, or `null` = no live demo by nature) and `links` for extras; `components/projects/ProjectLinks.tsx` renders Repo · Live demo · Case study on every card (exhibits, Other builds, case-study header): a TODO is a disabled "(coming soon)" chip, `null` is plain text, never a dead link. Each demo's `DemoHeader` says "example data written for this site, not output from the real pipeline" (the UI-2027 wording "replays recorded output from the real pipeline" would be false), names the real project, and links its repo and `#eval-lab`. `npm run check:links` (scripts/check-links.ts) fetches every URL in src/data and src/content outside code comments, skips TODOs, reports LinkedIn (status 999 to bots) as not checkable; it runs as `prebuild`, so every `npm run build` (local, CI, Vercel) fails on a dead link; transient errors (network, timeout, 429, 5xx) are retried twice. `/colophon` (footer link, sitemap) counts what is missing from the data at build time. `components/shell/PageShell.tsx` is the shell for standalone pages.

Layout notes (Phase 3): the desktop section rail shows only at >= 1360px (narrower margins would overlap content); the mobile bottom dock shows below 768px; links to sections not yet built are omitted.

UI-2027 §7 (clichés removed, 2026-12-20): no boot sequence (Boot.tsx, `html.boot`, `bootInitScript` deleted; the head script only adds `html.js`); the neural-field canvas is replaced by `viz/HeroPipeline.tsx`, a static aria-hidden SVG of the RAG stages read from `projects.ts` (lg and up, no JS, no animation); headline entrance, magnetic buttons, tilt card and count-up roll removed. Kept: theme toggle spring, Exhibit pin and graphics, the Eval Lab signal (the one signature interaction), Pause animations. Lighthouse (local prod, mobile, simulate, median of 3) before/after the canvas: Perf 92/92, LCP 3393/3414 ms, TBT 53/29 ms, CLS 0/0. The Phase 4 notes below about boot and the neural field are history.

UI-2027 §5 + §8: `npm run check:bundle` (scripts/check-bundle.ts, CI step after build) gzips every `<script src>` in the prerendered `/` and fails above 200 KB (noModule polyfill listed, not counted); 177.0 KB on 2026-12-20. Fonts: four latin woff2 preloaded on `/` (Unbounded 49 KB, JetBrains Mono 39 KB, Geist 28 KB, Instrument Serif 15 KB); next/font subsets by script, not by used glyphs. `/writing` and `/writing/[slug]`: posts listed in `src/data/writing.ts`, bodies in `src/content/writing/<slug>.mdx` registered in `src/content/writing/index.ts` (Turbopack cannot resolve a template import over an empty folder). With zero posts the index shows "Nothing published yet." and is noindex; the sitemap, footer and hero link appear only once a post exists; `[slug]` prerenders a `__none__` placeholder (Cache Components refuses an empty generateStaticParams) answered by notFound(), and `src/proxy.ts` 404s `/writing/(.+)` (exclude real slugs there when posts exist). No post is written for the owner.

Type scale (UI-2027 §7.5): font sizes are `--text-*` tokens in globals.css `@theme` (`2xs`, `subtitle`, `heading`, `title`, `display`, `hero`; display steps carry line height and tracking) or Tailwind defaults. Never an arbitrary `text-[…]` size (`tests/unit/type-scale.test.ts` fails on one). New steps go in both `@theme` and `TYPE_SCALE` in `src/lib/cn.ts`, or tailwind-merge drops them as colours.

Naming: components PascalCase, hooks start with `use`, data files lowercase nouns, one component per file, no default exports from data files.

Section order: Hero, About, Skill Map, Exhibit Hall (4 exhibits), Eval Lab, AI Playground (3 Simulated demos), Under the Hood, Journey, Resume, Contact.

## Phases (one at a time; after each: `npm run build`, `npm test`, show changes, open desktop + 390px, wait for "continue")

- **Phase 0 Setup:** Next.js App Router + TS + Tailwind v4; add motion, gsap, @gsap/react, lenis, clsx, tailwind-merge; dev deps vitest, @playwright/test, @axe-core/playwright; create the folder tree with empty typed files; no copy; report installed versions.
- **Phase 1 Content layer:** `src/data/*.ts` from FACTS exactly; `TODO(you)` for unknowns; unit test that fails if a featured project has a TODO link.
- **Phase 2 Design system and themes:** frontend-design skill; tokens, grain, grid in globals.css; load the four fonts (confirm each); ThemeProvider + ThemeToggle; ui/ primitives; measure contrast in both themes.
- **Phase 3 Static sections:** Hero, About, SkillMap, Journey, Resume, Contact as server components reading src/data; readable with no JS; no horizontal scroll at 390px.
- **Phase 4 Motion layer:** NetworkCanvas, KineticHeadline, CountUp, Typewriter, Reveal, Magnetic, TiltCard, Marquee, ScrollProgress, SectionRail, Boot, CommandPalette; all reduced-motion aware; page complete before any animation runs.
- **Phase 5 Exhibit Hall:** GSAP ScrollTrigger pin + horizontal scrub inside `gsap.matchMedia`; four exhibits (RAG + Judge, Gym Tracker [Illustration], Job Agents, n8n + MCP).
- **Phase 6 Eval Lab, Playground, Under the Hood:** EvalLab; three Simulated demos with visible badge; scroll-scrubbed lifecycle diagram (request, edge cache, server render, static HTML, hydrate islands, Web Vitals); Lighthouse numbers stay `TODO(measure)`.
- **Phase 7 Case studies and quality gates:** one MDX per featured project (Problem, Approach, Architecture, Evaluation, What broke, What I would change) using only given facts, missing facts as `TODO(you)`; run web-design-guidelines and vercel-react-best-practices reviews and fix findings; Playwright smoke, reduced-motion and axe tests; real Lighthouse scores.
- **Phase 8 Ship:** sitemap, robots, OG image, JSON-LD Person; deploy to Vercel, report preview URL; replace `TODO(measure)` with measured values.

Skills by phase: frontend-design (2, 3, 5); gsap-core, gsap-scrolltrigger, gsap-react, gsap-performance (4, 5, 6); web-design-guidelines (7); vercel-react-best-practices (7); deploy-to-vercel (8). If a skill is missing, say so and continue. If frontend-design is missing, flag every place it would have been used.

## Quality gates (definition of done)

- **Performance:** Lighthouse mobile Performance 90+; LCP under 2.5 s on throttled mobile; no layout shift from fonts or images; JS under about 200 KB gzipped on first load (excluding lazy islands). Report measured numbers.
- **Accessibility:** Lighthouse Accessibility 100; axe no serious or critical issues; full keyboard use incl. command palette and Exhibit Hall; visible focus everywhere.
- **Themes:** Light and Dark pass WCAG AA (re-verify after any token change); no flash of wrong theme; toggle works with keyboard and screen reader; canvas, SVG, code cards and OG image adapt; axe and smoke tests run in both themes.
- **Reduced motion:** with the OS setting on: no boot, no pin, no parallax, all content visible, all exhibits show a static final state.
- **Responsive:** checked at 390, 768, 1280, 1920 px; no horizontal scroll; tap targets 44px.
- **Honesty:** zero invented numbers or links; Simulated and Illustration labels present; unit test blocks release if featured links are TODO.
- **SEO and sharing:** title, description, OG image, JSON-LD Person, sitemap, robots; link preview verified. Lighthouse SEO 100.
- **Content quality:** each featured project has what it does, how it was built, how it was measured, what broke, a link.
- **Weight:** no auto-playing video; canvas pauses when tab hidden; WebGL not used unless budget allows.

## Working rules

- Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `e2e`, `check:todos` (manual, exits 1 while any TODO(you)/TODO(measure) remains), `check:contrast`.

- After each change run `npm run build` and `npm test`; report real results, never estimates.
- Palette: graphite, ivory, lime accent, icy blue secondary. Mobile first. Visible keyboard focus everywhere.
- If a font, library or skill is unavailable, say so and propose a fallback.
- Commit at the end of each phase with a clear message. **Never push**; the user reviews before anything goes to a remote.
- Scaffold tools that refuse a non-empty directory run in a scratch folder and are merged in. **Never delete or overwrite** `.claude/`, `.agents/`, `docs/` or `skills-lock.json`.
- Unbounded: test the import; if it fails, use Bricolage Grotesque and report which font was used.
