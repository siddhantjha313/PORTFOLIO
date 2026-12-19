# The Intelligence Lab

Portfolio of **Siddhant Jha**, B.Tech CSE (AI/ML) at KR Mangalam University, batch of 2027. It is built like a small AI mission-control console rather than a brochure:

- **Exhibit Hall:** four projects in a pinned horizontal scroll, each with its own motion graphic.
- **Eval Lab:** how the RAG pipeline's LLM judge is validated.
- **Playground:** three demos, each clearly labelled *Simulated*.
- **Under the Hood:** a scroll-driven diagram of how this page reaches you.
- **Tools:** a command palette (Ctrl/Cmd+K) and a Light / Dark / System theme.

**Honesty rule:** every claim on the site is a confirmed fact. Anything not yet confirmed lives in the source as `TODO(you)` and is never rendered.

## Stack

Next.js 16 (App Router, React Server Components, Cache Components), TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis, Motion, MDX case studies, Vitest, Playwright with axe-core. Everything is statically generated: no database, no runtime API.

## Run it

```bash
npm ci
npm run dev            # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | ESLint, `tsc --noEmit` |
| `npm test` | Unit tests (content honesty guards, contrast, theme, fuzzy search, retrieval, 404 proxy) |
| `npm run e2e` | Playwright: smoke at 390/768/1024/1920 in both themes, axe, reduced motion, keyboard (run `npx playwright install chromium` once) |
| `npm run check:contrast` | WCAG contrast of every token pair in both themes |
| `npm run check:todos` | Lists every `TODO(you)` / `TODO(measure)`; exits 1 while any remain |

## Where things live

- `src/data/*.ts`: all copy and facts (profile, projects, skills, journey, playground, UI strings). Components hold no user-visible text.
- `src/content/projects/*.mdx`: one case study per featured project.
- `src/app/globals.css`: design tokens for both themes (the only place colours are defined).
- `src/components/`: `sections/`, `exhibits/`, `playground/`, `motion/`, `viz/`, `shell/`, `ui/`.
- `CLAUDE.md`: the full rules, design tokens and the decisions behind each phase.

## Accessibility and motion

- The page is complete with JavaScript off.
- With `prefers-reduced-motion`, nothing moves: no pin, no smooth scroll, final frames only.
- A **Pause animations** button (also in the command palette) stops every looping graphic.
- Keyboard, screen-reader and contrast checks run in CI.

## Before sharing the link

Run `npm run check:todos` and fill in each `TODO(you)`: project links, the measured kappa and accuracy (or leave them out), the case-study details, `public/resume.pdf`, and `site.url` if a custom domain is used.

## Deploy

On Vercel, the production domain is picked up automatically for canonical URLs, the sitemap and the share image (`src/lib/seo.ts`). For a custom domain, set `site.url` in `src/data/meta.ts`.
