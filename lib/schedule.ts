/** A future publish time as ISO, or null (past, empty or invalid dates mean "not scheduled"). */
export function parsePublishAt(value: unknown, now = Date.now()): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const t = new Date(value).getTime();
  if (!Number.isFinite(t) || t <= now) return null;
  return new Date(t).toISOString();
}

type DbError = { message: string; code?: string } | null;

/**
 * Runs an insert/update and, if it fails because one of the `optional`
 * columns doesn't exist yet (migration not run), retries without them.
 * Keeps the editors working before the scheduling migration is applied.
 */
export async function withOptionalColumns<R extends { error: DbError }>(
  row: Record<string, unknown>,
  optional: string[],
  run: (row: Record<string, unknown>) => PromiseLike<R>,
): Promise<R> {
  const first = await run(row);
  if (!first.error || !optional.some((c) => first.error!.message.includes(c))) return first;
  const trimmed = { ...row };
  for (const c of optional) delete trimmed[c];
  return run(trimmed);
}
