/** True for a user TODO marker (TODO(you) or TODO(measure)). Such values are never shown as content. */
export function isTodo(value: string | undefined | null): boolean {
  return typeof value === "string" && /^\s*TODO\((you|measure)\)/.test(value);
}
