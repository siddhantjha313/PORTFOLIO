// Tiny keyword retriever for the Simulated RAG Explorer: TF-IDF over a bundled corpus.
// Deterministic and dependency-free, so the server HTML and the client agree.

const STOPWORDS = new Set(
  "a an and are as at be by can do does for from how i if in into is it its of on or so than that the their them then there these they this to too what when where which who why will with you your".split(
    " ",
  ),
);

/** Lowercase, split on non-alphanumerics, drop stopwords, light stemming ("-ing", plural "s"). */
export function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map(stem);
}

export function stem(word: string): string {
  const w = word.toLowerCase();
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
}

export type Passage = { id: string; title: string; text: string };
export type Hit<P extends Passage> = { passage: P; score: number; matched: string[] };

/** Rank passages by TF-IDF overlap with the question; passages with no shared term are dropped. */
export function retrieve<P extends Passage>(question: string, corpus: readonly P[], k = 2): Hit<P>[] {
  const q = [...new Set(terms(question))];
  if (!q.length) return [];
  const docs = corpus.map((p) => terms(`${p.title} ${p.text}`));
  const idf = (t: string) => Math.log((corpus.length + 1) / (docs.filter((d) => d.includes(t)).length + 1)) + 1;
  return corpus
    .map((passage, i) => {
      const matched = q.filter((t) => docs[i].includes(t));
      const score = matched.reduce((s, t) => s + (docs[i].filter((x) => x === t).length / docs[i].length) * idf(t), 0);
      return { passage, score, matched };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

/** Rule-based "judge": how many of the question's key terms the retrieved passages contain. */
export function groundingCheck<P extends Passage>(question: string, hits: Hit<P>[]): { covered: number; total: number; terms: string[] } {
  const q = [...new Set(terms(question))];
  const found = new Set(hits.flatMap((h) => h.matched));
  return { covered: q.filter((t) => found.has(t)).length, total: q.length, terms: q };
}
