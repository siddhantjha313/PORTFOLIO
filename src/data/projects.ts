// Projects. Facts only from the blueprint FACTS section (CLAUDE.md).
// Links are supplied by the user only: anything not given is a user TODO marker. Never invent a URL.
import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "rag-llm-judge",
    title: "RAG Pipeline + LLM-as-Judge",
    featured: true,
    tagline:
      "A retrieval-augmented generation pipeline whose answers are graded by an LLM judge, with the judge validated using Cohen's kappa.",
    highlights: [
      "Retrieval with TF-IDF and SVD, indexed in FAISS.",
      "SQLite storage behind a FastAPI service.",
      "LLM-as-judge evaluation, with judge agreement checked using Cohen's kappa.",
    ],
    stack: ["TF-IDF / SVD", "FAISS", "SQLite", "FastAPI"],
    links: [
      { label: "Source code", href: "TODO(you): GitHub repo URL" },
      { label: "Eval results table", href: "TODO(you): link to the results table in the repo" },
    ],
    exhibit: "rag",
    exhibitSteps: ["Question", "Retrieve (TF-IDF/SVD + FAISS)", "Context", "Generate", "Judge"],
    proof: [
      {
        status: "todo",
        label: "Judge agreement (Cohen's kappa)",
        todo: "TODO(you): measured kappa value, eval set size, and how it was measured",
      },
    ],
  },
  {
    slug: "ai-gym-tracker",
    title: "AI Gym Tracker",
    featured: true,
    tagline:
      "A computer-vision gym tracker built with TensorFlow and OpenCV, served by FastAPI with a React front end.",
    highlights: [
      "Computer vision with TensorFlow and OpenCV.",
      "FastAPI backend with PostgreSQL and Redis, packaged with Docker.",
      "React front end.",
    ],
    stack: ["TensorFlow", "OpenCV", "FastAPI", "PostgreSQL", "Redis", "Docker", "React"],
    links: [{ label: "Source code", href: "TODO(you): GitHub repo URL" }],
    exhibit: "gym",
    // Illustration only. TODO(you): confirm the tracker estimates joint angles and counts reps.
    exhibitSteps: ["Joint angle", "Rep counter"],
    proof: [
      {
        status: "todo",
        label: "Accuracy",
        todo: "TODO(you): accuracy metric + dataset + how measured",
      },
    ],
  },
  {
    slug: "job-agents",
    title: "JobSeeker + JobSubmitter",
    featured: true,
    tagline:
      "A two-agent system that searches Indeed, scores roles, tailors the CV and submits applications, with real applications logged.",
    highlights: [
      "JobSeeker searches Indeed and scores roles.",
      "JobSubmitter tailors the CV and submits the application.",
      "Real applications are logged.",
    ],
    // TODO(you): tech stack (language, LLM, scraping/automation tools). Left empty rather than guessed.
    stack: [],
    links: [{ label: "Source code", href: "TODO(you): GitHub repo URL" }],
    exhibit: "agents",
    exhibitSteps: ["Find", "Score", "Tailor", "Submit"],
  },
  {
    slug: "n8n-claude-mcp",
    title: "n8n + Claude MCP Automation",
    featured: true,
    tagline: "Automation workflows on an n8n cloud instance, connected to Claude through MCP.",
    highlights: ["An n8n cloud instance runs the workflows.", "Claude connects to them through MCP."],
    stack: ["n8n", "Claude", "MCP"],
    links: [{ label: "Source code or write-up", href: "TODO(you): repo or write-up URL" }],
    exhibit: "mcp",
    exhibitSteps: ["Claude", "MCP bridge", "n8n workflows"],
  },
  {
    slug: "workboard",
    title: "Workboard",
    featured: false,
    tagline: "A MERN team task manager with JWT auth and Admin/Member roles, live on Railway.",
    highlights: ["JWT authentication with Admin/Member role-based access control.", "REST API, deployed on Railway."],
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "REST"],
    links: [
      { label: "Live app", href: "https://team-task-manager-production-da73.up.railway.app" },
      { label: "Source code", href: "TODO(you): GitHub repo URL" },
    ],
  },
  {
    slug: "play-store-eda",
    title: "Google Play Store EDA",
    featured: false,
    tagline: "Exploratory analysis of Google Play Store data, done during the Elevance internship.",
    highlights: ["Analysis in Jupyter with Pandas and NumPy, charts with Matplotlib and Seaborn."],
    stack: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"],
    links: [{ label: "Notebook", href: "TODO(you): notebook or repo URL" }],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const otherProjects = projects.filter((p) => !p.featured);
