import { describe, expect, it } from "vitest";
import { fuzzyFilter, fuzzyScore } from "@/lib/fuzzy";

const items = ["Home", "About", "Skill Map", "Exhibit Hall", "Eval Lab", "Journey", "Resume", "Contact", "Toggle theme", "RAG Pipeline + LLM-as-Judge"];

describe("fuzzy", () => {
  it("returns everything for an empty query", () => {
    expect(fuzzyFilter("", items, (x) => x)).toEqual(items);
  });

  it("ranks a prefix match first", () => {
    expect(fuzzyFilter("ev", items, (x) => x)[0]).toBe("Eval Lab");
  });

  it("matches subsequences across words", () => {
    expect(fuzzyFilter("tgth", items, (x) => x)).toContain("Toggle theme");
    expect(fuzzyFilter("skmp", items, (x) => x)[0]).toBe("Skill Map");
  });

  it("is case-insensitive and finds substrings inside titles", () => {
    expect(fuzzyFilter("JUDGE", items, (x) => x)[0]).toBe("RAG Pipeline + LLM-as-Judge");
  });

  it("rejects out-of-order characters", () => {
    expect(fuzzyScore("xz", "Exhibit Hall")).toBe(-1);
    expect(fuzzyFilter("qqq", items, (x) => x)).toEqual([]);
  });
});
