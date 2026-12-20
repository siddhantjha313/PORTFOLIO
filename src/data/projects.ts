// Projects. Facts only from the blueprint FACTS section (CLAUDE.md).
// Links are supplied by the user only: anything not given is a user TODO marker. Never invent a URL.
import { agentMetrics, gymMetrics, kappaMetric } from "./evals";
import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "rag-llm-judge",
    title: "RAG Pipeline + LLM-as-Judge",
    featured: true,
    caseStudy: true,
    tagline:
      "A retrieval-augmented generation pipeline whose answers are graded by an LLM judge, with the judge validated using Cohen's kappa.",
    highlights: [
      "Retrieval with TF-IDF and SVD, indexed in FAISS.",
      "SQLite storage behind a FastAPI service.",
      "LLM-as-judge evaluation, with judge agreement checked using Cohen's kappa.",
    ],
    stack: ["TF-IDF / SVD", "FAISS", "SQLite", "FastAPI"],
    repo: "TODO(you): GitHub repo URL",
    // OWNER-INPUTS item 9: one rate-limited live demo, the RAG pipeline is the right choice.
    demo: "TODO(you): live demo URL (rate-limited)",
    links: [
      { label: "Eval results table", href: "TODO(you): link to the results table in the repo" },
      // OWNER-INPUTS item 10: 60-90 s screen recording of the real system, unlisted.
      { label: "Walkthrough video", href: "TODO(you): unlisted walkthrough video URL" },
    ],
    exhibit: "rag",
    exhibitSteps: ["Question", "Retrieve (TF-IDF/SVD + FAISS)", "Context", "Generate", "Judge"],
    architecture: {
      kind: "flow",
      summary:
        "Documents are indexed with TF-IDF and SVD in FAISS; a question retrieves passages, an answer is generated from them, and an LLM judge grades the answer.",
      frame: "Served by FastAPI, with SQLite storage",
      nodes: [
        { label: "Ingest", facts: [], todo: "TODO(you): the source corpus (what documents, how many)" },
        { label: "Chunk", facts: [], todo: "TODO(you): chunk size and overlap" },
        { label: "Embed", facts: ["TF-IDF vectors reduced with SVD"], todo: "TODO(you): SVD dimensions" },
        { label: "Index", facts: ["FAISS vector index", "SQLite storage"], todo: "TODO(you): what SQLite stores" },
        { label: "Retrieve", facts: ["Nearest passages from FAISS"], todo: "TODO(you): k (passages per question)" },
        // TODO(you): keep this stage only if there is a reranker; otherwise delete it.
        { label: "Rerank", facts: [], todo: "TODO(you): whether a reranker is used", unconfirmed: true },
        { label: "Generate", facts: ["Answer written from the retrieved passages"], todo: "TODO(you): generation model and version" },
        { label: "Judge", facts: ["LLM-as-judge grades each answer", "Judge validated with Cohen's kappa"], todo: "TODO(you): judge model and version" },
      ],
    },
    tradeoffs: [
      {
        topic: "Why TF-IDF + SVD for retrieval",
        decision: "TODO(you): why TF-IDF + SVD",
        measured: "TODO(you): the alternative you measured, on which eval set, with numbers (or say it is not measured yet)",
        why: "TODO(you): why you chose as you did",
      },
    ],
    // Computed by evals/run.py into results/latest.json; never typed here (UI-2027 §1.2).
    proof: [kappaMetric],
  },
  {
    slug: "job-agents",
    title: "JobSeeker + JobSubmitter",
    featured: true,
    caseStudy: true,
    // Human in the loop (owner confirmed 2026-12-20): after JobSeeker scores roles, Siddhant approves which
    // ones go ahead; only then does JobSubmitter tailor the CV and submit. Decision support, not mass applying.
    // Compliance with Indeed's terms is deliberately NOT claimed anywhere (owner decision 2026-12-20).
    tagline:
      "Decision support for a job search: one agent finds and scores roles on Indeed, I approve the ones worth applying to, and a second agent tailors the CV and submits.",
    highlights: [
      "JobSeeker searches Indeed and scores each role for fit.",
      "I approve which roles go ahead. Nothing is tailored or submitted without that approval.",
      "JobSubmitter tailors the CV for approved roles, submits, and every real application is logged.",
    ],
    // TODO(you): tech stack (language, LLM, scraping/automation tools). Left empty rather than guessed.
    stack: [],
    repo: "TODO(you): GitHub repo URL",
    // No public live demo: the agents act on a real job-search account.
    demo: null,
    links: [],
    architecture: {
      kind: "flow",
      summary:
        "JobSeeker searches Indeed and scores roles; I approve which roles go ahead; JobSubmitter tailors the CV and submits only for approved roles; every real application is logged.",
      nodes: [
        { label: "Search Indeed", owner: "JobSeeker", facts: ["Finds open roles on Indeed"], todo: "TODO(you): how search is done" },
        { label: "Score roles", owner: "JobSeeker", facts: ["Ranks each role for fit"], todo: "TODO(you): how roles are scored" },
        {
          label: "Approve",
          owner: "Me",
          human: true,
          facts: ["I decide which scored roles go ahead", "Nothing is tailored or submitted without approval"],
          todo: "TODO(you): how you review a role (what you see, how you approve or reject it)",
        },
        { label: "Tailor CV", owner: "JobSubmitter", facts: ["Adapts the CV to an approved role"], todo: "TODO(you): how the CV is tailored (model, prompt)" },
        { label: "Submit", owner: "JobSubmitter", facts: ["Sends the application"] },
        { label: "Log", facts: ["Every real application is logged"] },
      ],
    },
    tradeoffs: [
      {
        topic: "How much of the apply step is automated",
        decision:
          "A human approves every role before anything is sent. The agents search, score, tailor and submit; I decide which roles get an application.",
        measured: "TODO(you): what you measured (task success, cost per task) or that it is not measured yet",
        why: "TODO(you): why you chose as you did",
      },
    ],
    // Task success and cost per task from data/agent_runs.jsonl via evals/run.py (UI-2027 §1.5).
    proof: agentMetrics,
    exhibit: "agents",
    exhibitSteps: ["Find", "Score", "Approve", "Tailor", "Submit"],
  },
  {
    slug: "ai-gym-tracker",
    title: "AI Gym Tracker",
    featured: true,
    caseStudy: true,
    tagline:
      "A computer-vision gym tracker built with TensorFlow and OpenCV, served by FastAPI with a React front end.",
    highlights: [
      "Computer vision with TensorFlow and OpenCV.",
      "FastAPI backend with PostgreSQL and Redis, packaged with Docker.",
      "React front end.",
    ],
    stack: ["TensorFlow", "OpenCV", "FastAPI", "PostgreSQL", "Redis", "Docker", "React"],
    repo: "TODO(you): GitHub repo URL",
    demo: "TODO(you): live demo URL, or set to null if there will not be one",
    links: [],
    architecture: {
      kind: "components",
      summary:
        "Computer vision with TensorFlow and OpenCV, a FastAPI backend with PostgreSQL and Redis, and a React front end, packaged with Docker.",
      frame: "Packaged with Docker",
      nodes: [
        { label: "Vision", facts: ["OpenCV", "TensorFlow"], todo: "TODO(you): which model, and what it detects" },
        // TODO(you): confirm the tracker counts reps (the exhibit illustrates joint angles); otherwise delete it.
        { label: "Rep logic", facts: [], todo: "TODO(you): how reps are counted", unconfirmed: true },
        { label: "API", facts: ["FastAPI"] },
        { label: "Storage", facts: ["PostgreSQL", "Redis"], todo: "TODO(you): what each one stores" },
        { label: "Client", facts: ["React front end"] },
      ],
    },
    tradeoffs: [
      {
        topic: "Which vision model, and why",
        decision: "TODO(you): which model and why",
        measured: "TODO(you): rep-count error, clip count and failure conditions (or not measured yet)",
        why: "TODO(you): why you chose as you did",
      },
    ],
    exhibit: "gym",
    // Illustration only. TODO(you): confirm the tracker estimates joint angles and counts reps.
    exhibitSteps: ["Joint angle", "Rep counter"],
    // Rep-count error from data/gym_clips.jsonl via evals/run.py (UI-2027 §1.5).
    proof: gymMetrics,
  },
  {
    slug: "n8n-claude-mcp",
    title: "n8n + Claude MCP Automation",
    featured: false,
    caseStudy: true,
    tagline: "Automation workflows on an n8n cloud instance, connected to Claude through MCP.",
    highlights: ["An n8n cloud instance runs the workflows.", "Claude connects to them through MCP."],
    stack: ["n8n", "Claude", "MCP"],
    repo: "TODO(you): repo URL (workflow exports)",
    // No public live demo: the workflows run on a private n8n cloud instance.
    demo: null,
    links: [{ label: "Write-up", href: "TODO(you): write-up URL" }],
    exhibit: "mcp",
    exhibitSteps: ["Claude", "MCP bridge", "n8n workflows"],
  },
  {
    slug: "workboard",
    title: "Workboard",
    featured: false,
    tagline: "A MERN team task manager with JWT auth and Admin/Member roles, deployed on Railway.",
    highlights: ["JWT authentication with Admin/Member role-based access control.", "REST API, deployed on Railway."],
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "REST"],
    repo: "TODO(you): GitHub repo URL",
    // check:links 2026-12-20: https://team-task-manager-production-da73.up.railway.app returns 404
    // ("Application not found" from Railway). Not linked until it is back: no dead links, no "live" claim.
    demo: "TODO(you): redeploy Workboard (or give its new URL); the Railway URL returned 404 on 2026-12-20",
    links: [],
  },
  {
    slug: "play-store-eda",
    title: "Google Play Store EDA",
    featured: false,
    tagline: "Exploratory analysis of Google Play Store data, done during the Elevance internship.",
    highlights: ["Analysis in Jupyter with Pandas and NumPy, charts with Matplotlib and Seaborn."],
    stack: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"],
    repo: "TODO(you): notebook or repo URL",
    // A notebook analysis: there is no app to demo.
    demo: null,
    links: [],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const otherProjects = projects.filter((p) => !p.featured);
/** Projects with an MDX case study (flagships plus any other build that has one). */
export const caseStudyProjects = projects.filter((p) => p.caseStudy);
