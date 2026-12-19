import { describe, expect, it } from "vitest";
import { groundingCheck, retrieve, terms } from "@/lib/retrieval";
import { ragExplorer } from "@/data/playground";

describe("retrieval (Simulated RAG Explorer)", () => {
  it("drops stopwords and plural s", () => {
    expect(terms("How does chunk size affect the passages?")).toEqual(["chunk", "size", "affect", "passage"]);
  });

  it("ranks the chunking passage first for the default question", () => {
    const hits = retrieve(ragExplorer.defaultQuestion, ragExplorer.corpus);
    expect(hits[0].passage.id).toBe("chunking");
  });

  it("finds the judge passage for a kappa question", () => {
    expect(retrieve("How is the judge checked with kappa?", ragExplorer.corpus)[0].passage.id).toBe("judge");
  });

  it("returns nothing when no term is shared", () => {
    expect(retrieve("banana smoothie recipe", ragExplorer.corpus)).toEqual([]);
  });

  it("grounding check counts covered key terms", () => {
    const q = "chunk retrieval banana";
    const g = groundingCheck(q, retrieve(q, ragExplorer.corpus));
    expect(g).toMatchObject({ covered: 2, total: 3 });
  });
});
