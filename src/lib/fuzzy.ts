// Small fuzzy matcher for the command palette: case-insensitive subsequence match, scored so
// that prefix, word-start and contiguous matches rank first. No dependencies.

export type FuzzyResult<T> = { item: T; score: number };

/** Score `query` against `text`; -1 when not every query character appears in order. */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 0;
  if (t.startsWith(q)) return 1000 - t.length;
  const idx = t.indexOf(q);
  if (idx >= 0) return 800 - idx - t.length / 10 + (idx > 0 && /\W/.test(t[idx - 1]) ? 100 : 0);

  let score = 0;
  let ti = 0;
  let prev = -2;
  for (const ch of q) {
    if (ch === " ") continue;
    const found = t.indexOf(ch, ti);
    if (found < 0) return -1;
    score += found === prev + 1 ? 15 : 5; // contiguous runs score higher
    if (found === 0 || /\W/.test(t[found - 1])) score += 10; // word starts
    prev = found;
    ti = found + 1;
  }
  return score - t.length / 10;
}

export function fuzzyFilter<T>(query: string, items: readonly T[], text: (item: T) => string): T[] {
  if (!query.trim()) return [...items];
  return items
    .map((item) => ({ item, score: fuzzyScore(query, text(item)) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}
