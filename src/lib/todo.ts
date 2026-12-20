/** True for a user TODO marker (TODO(you) or TODO(measure)). Such values are never shown as content. */
export function isTodo(value: string | undefined | null): boolean {
  return typeof value === "string" && /^\s*TODO\((you|measure)\)/.test(value);
}

/**
 * What a TODO marker asks for, without the marker: "TODO(you): chunk size" -> "chunk size".
 * Used for "To confirm: …" notes, which name a missing fact without inventing it.
 */
export function todoText(value: string): string {
  return value.replace(/^\s*TODO\((you|measure)\)\s*:?\s*/, "").trim();
}
