/** True when no reversed pair flags inside the window. */
export function isClean(
  trades: readonly Trade[],
  windowSec: number
): { ok: false; reason: string } | { ok: true; clean: boolean } {
  const row = flaggedCount(trades, windowSec);
  if (!row.ok) return row;
  return { ok: true, clean: row.count === 0 };
}

/** True when at least one reversed pair flags. Not a market scan. */
export function isFlagged(
  trades: readonly Trade[],
  windowSec: number
): { ok: false; reason: string } | { ok: true; flagged: boolean } {
  const row = isClean(trades, windowSec);
  if (!row.ok) return row;
  return { ok: true, flagged: !row.clean };
}
