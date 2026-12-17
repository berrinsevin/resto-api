/**
 * Escape a user-supplied string so it can be safely embedded inside a RegExp.
 * Without this, characters like `.`, `*`, `(`, `+`, `?`, `[`, `\` break the
 * query or let callers inject arbitrary regex (ReDoS risk).
 */
export function escapeRegex(input: string): string {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
