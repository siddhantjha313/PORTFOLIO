// Skill map, grouped in 2027 hiring-demand order (Master Prompt: SKILL MAP).
// TODO(you): confirm every level below. These are a first reading of the FACTS, not your word.
// Drop any skill you could not discuss in an interview.
// Cloud, Kubernetes, LoRA fine-tuning, reranking, observability and LangGraph are "exploring"
// by blueprint rule unless you say otherwise; "exploring" skills have no project behind them.
import type { SkillGroup } from "./types";

export const skillGroups: SkillGroup[] = [
  {
    id: "llms",
    title: "LLMs and GenAI",
    skills: [
      { name: "Claude", level: "building", usedIn: ["n8n-claude-mcp"] },
      // TODO(you): which LLM does the RAG judge use? Add it here once confirmed.
      { name: "LoRA fine-tuning", level: "exploring", usedIn: [] },
    ],
  },
  {
    id: "rag",
    title: "RAG and retrieval",
    skills: [
      { name: "TF-IDF / SVD", level: "hands-on", usedIn: ["rag-llm-judge"] },
      { name: "FAISS", level: "hands-on", usedIn: ["rag-llm-judge"] },
      { name: "Reranking", level: "exploring", usedIn: [] },
    ],
  },
  {
    id: "agents",
    title: "Agents and automation",
    skills: [
      { name: "Multi-agent workflows", level: "building", usedIn: ["job-agents"] },
      { name: "MCP", level: "building", usedIn: ["n8n-claude-mcp"] },
      { name: "n8n", level: "building", usedIn: ["n8n-claude-mcp"] },
      { name: "LangGraph", level: "exploring", usedIn: [] },
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation and trust",
    skills: [
      { name: "LLM-as-judge", level: "hands-on", usedIn: ["rag-llm-judge"] },
      { name: "Cohen's kappa", level: "hands-on", usedIn: ["rag-llm-judge"] },
      { name: "Observability", level: "exploring", usedIn: [] },
    ],
  },
  {
    id: "ml-vision",
    title: "ML and computer vision",
    skills: [
      { name: "TensorFlow", level: "building", usedIn: ["ai-gym-tracker"] },
      { name: "OpenCV", level: "building", usedIn: ["ai-gym-tracker"] },
    ],
  },
  {
    id: "backend-mlops",
    title: "Backend and MLOps",
    skills: [
      { name: "FastAPI", level: "hands-on", usedIn: ["rag-llm-judge", "ai-gym-tracker"] },
      { name: "SQLite", level: "hands-on", usedIn: ["rag-llm-judge"] },
      { name: "PostgreSQL", level: "building", usedIn: ["ai-gym-tracker"] },
      { name: "Redis", level: "building", usedIn: ["ai-gym-tracker"] },
      { name: "Docker", level: "building", usedIn: ["ai-gym-tracker"] },
      { name: "Cloud (AWS or similar)", level: "exploring", usedIn: [] },
      { name: "Kubernetes", level: "exploring", usedIn: [] },
    ],
  },
  {
    id: "full-stack",
    title: "Full-stack",
    skills: [
      { name: "React", level: "building", usedIn: ["ai-gym-tracker", "workboard"] },
      { name: "Node.js and Express", level: "building", usedIn: ["workboard"] },
      { name: "MongoDB", level: "building", usedIn: ["workboard"] },
      { name: "JWT auth and RBAC", level: "building", usedIn: ["workboard"] },
      { name: "REST APIs", level: "hands-on", usedIn: ["workboard"] },
    ],
  },
  {
    id: "data",
    title: "Data and analytics",
    skills: [
      { name: "Python", level: "hands-on", usedIn: ["play-store-eda"] },
      { name: "Pandas", level: "hands-on", usedIn: ["play-store-eda"] },
      { name: "NumPy", level: "hands-on", usedIn: ["play-store-eda"] },
      { name: "Matplotlib and Seaborn", level: "hands-on", usedIn: ["play-store-eda"] },
      { name: "Jupyter", level: "hands-on", usedIn: ["play-store-eda"] },
    ],
  },
];
