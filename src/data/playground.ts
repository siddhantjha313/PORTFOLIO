// Copy and sample data for the three AI Playground demos.
// None of them call a model: every demo is labelled "Simulated", says what it really does, and links the real
// project's repo and the Eval Lab results. The data is example data written for the site, not recorded output.

export const playgroundCopy = {
  title: { before: "AI", accent: "playground", after: "." },
  lead: "Three small demos of ideas from my projects. None of them calls a model, and each says exactly what it does.",
} as const;

export const ragExplorer = {
  /** The real project this demo illustrates: its repo is linked from the demo (UI-2027 §3.1). */
  project: "rag-llm-judge",
  title: "RAG Explorer",
  simulated: true,
  disclosure:
    "Keyword retrieval over a small bundled corpus. The judge score is a rule-based overlap check, not a model call.",
  questionLabel: "Ask a question",
  defaultQuestion: "How does chunk size affect retrieval?",
  retrievedHeading: "Retrieved passages",
  judgeHeading: "Judge score (simulated)",
  judgeExplain: "Share of the question's key terms found in the retrieved passages.",
  termsLabel: "Key terms",
  matchesLabel: "matching terms",
  rankLabel: "Rank",
  emptyState: "No passage shares words with the question. Keyword search cannot match synonyms; embeddings can.",
  corpus: [
    {
      id: "chunking",
      title: "Chunking",
      text: "Chunking splits long documents into passages. Chunks that are too large dilute relevance; chunks that are too small lose context.",
    },
    {
      id: "retrieval",
      title: "Retrieval",
      text: "Retrieval ranks passages by similarity to the question and passes the top results to the generator as context.",
    },
    {
      id: "grounding",
      title: "Grounding",
      text: "A grounded answer only makes claims that the retrieved passages support, and cites the passages it used.",
    },
    {
      id: "judge",
      title: "LLM-as-judge",
      text: "An LLM judge grades answers against a rubric. Its agreement with human labels can be checked with Cohen's kappa before its scores are trusted.",
    },
  ],
} as const;

export const promptLab = {
  /** The real project this demo illustrates: its repo is linked from the demo (UI-2027 §3.1). */
  project: "rag-llm-judge",
  title: "Prompt Lab",
  simulated: true,
  disclosure:
    "Two prompt versions run against three canned inputs. Outputs and pass/fail marks are pre-written to show how evals drive prompt changes.",
  versions: [
    { id: "v1", label: "Prompt v1", prompt: "Answer the question." },
    {
      id: "v2",
      label: "Prompt v2",
      prompt: "Answer only from the provided context. If the context does not contain the answer, say so.",
    },
  ],
  criteria: "Pass = the answer is supported by the context, or correctly says the context is insufficient.",
  run: "Run evals",
  running: "Running…",
  inputHeading: "Input",
  pass: "Pass",
  fail: "Fail",
  passedOf: "passed",
  cases: [
    {
      input: "Context mentions FAISS. Q: Which index stores the vectors?",
      outputs: { v1: { text: "FAISS stores the vectors.", pass: true }, v2: { text: "FAISS, per the context.", pass: true } },
    },
    {
      input: "Context is about chunking. Q: Who invented FAISS?",
      outputs: {
        v1: { text: "A confident answer not found in the context.", pass: false },
        v2: { text: "The context does not say.", pass: true },
      },
    },
    {
      input: "Empty context. Q: What is the refund policy?",
      outputs: {
        v1: { text: "A made-up policy.", pass: false },
        v2: { text: "I can't answer that from the provided context.", pass: true },
      },
    },
  ],
} as const;

export const agentSimulator = {
  /** The real project this demo illustrates: its repo is linked from the demo (UI-2027 §3.1). */
  project: "job-agents",
  title: "Agent Simulator",
  simulated: true,
  disclosure: "A scripted tool-calling loop with sample tools. Nothing external runs.",
  goalLabel: "Goal",
  defaultGoal: "Summarise common RAG failure modes",
  stepLimit: 6,
  next: "Next step",
  stepThrough: "Step through",
  stepCounter: "Step",
  of: "of",
  done: "Done: final answer reached within the step limit.",
  reset: "Reset",
  limitReached: "Step limit reached.",
  steps: [
    { kind: "Plan", text: "Search the notes, extract failure modes, then summarise." },
    { kind: "Tool call", text: 'search_notes("RAG failure modes")', code: true },
    { kind: "Observation", text: "3 sample notes returned: poor chunking, missed retrieval, ungrounded answers." },
    { kind: "Validation", text: "Rule check: the summary must cite each note it uses." },
    {
      kind: "Final answer",
      text: "RAG commonly fails through poor chunking, missed retrieval and ungrounded generation.",
    },
  ],
} as const;
