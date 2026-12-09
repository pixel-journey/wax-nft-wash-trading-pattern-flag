/**
 * Two trades of one asset that swap the parties inside a window.
 * This is not a wash-trading detector for a market.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type Trade = { asset: string; seller: string; buyer: string; at: number };

export type RoundTripResult = { flagged: boolean; reason: string };

export function roundTrip(
  left: Trade,
  right: Trade,
  windowSec: number
): RoundTripResult {
  if (!/^[0-9]{1,20}$/.test(left.asset) || left.asset !== right.asset) {
    return { flagged: false, reason: "the asset ids differ or are not decimal" };
  }
  for (const name of [left.seller, left.buyer, right.seller, right.buyer]) {
    if (!NAME.test(name)) return { flagged: false, reason: `${name} is not an account` };
  }
  if (!Number.isInteger(windowSec) || windowSec < 0 || windowSec > 86_400) {
    return { flagged: false, reason: "windowSec must be an integer from 0 to 86400" };
  }
  if (
    !Number.isInteger(left.at) ||
    !Number.isInteger(right.at) ||
    left.at < 0 ||
    right.at < 0
  ) {
    return { flagged: false, reason: "times must be non-negative integers" };
  }
  if (left.seller === left.buyer) {
    return { flagged: false, reason: "seller and buyer are the same" };
  }
  const reversed = left.seller === right.buyer && left.buyer === right.seller;
  const close = Math.abs(left.at - right.at) <= windowSec && left.at !== right.at;
  if (reversed && close) {
    return { flagged: true, reason: "same asset, reversed parties, inside the window" };
  }
  return { flagged: false, reason: "not a reversed pair inside the window" };
}

/**
 * Smallest windowSec that would flag this ordered pair, or null if never
 * (not reversed, same timestamp, bad names, etc.).
 */
export function minWindowForPair(
  left: Trade,
  right: Trade
): { ok: false; reason: string } | { ok: true; windowSec: number } {
  if (!/^[0-9]{1,20}$/.test(left.asset) || left.asset !== right.asset) {
    return { ok: false, reason: "the asset ids differ or are not decimal" };
  }
  for (const name of [left.seller, left.buyer, right.seller, right.buyer]) {
    if (!NAME.test(name)) return { ok: false, reason: `${name} is not an account` };
  }
  if (
    !Number.isInteger(left.at) ||
    !Number.isInteger(right.at) ||
    left.at < 0 ||
    right.at < 0
  ) {
    return { ok: false, reason: "times must be non-negative integers" };
  }
  if (left.seller === left.buyer || right.seller === right.buyer) {
    return { ok: false, reason: "seller and buyer are the same" };
  }
  const reversed = left.seller === right.buyer && left.buyer === right.seller;
  if (!reversed) return { ok: false, reason: "parties are not reversed" };
  if (left.at === right.at) return { ok: false, reason: "equal timestamps never flag" };
  const delta = Math.abs(left.at - right.at);
  if (delta > 86_400) {
    return { ok: false, reason: "delta exceeds max window 86400" };
  }
  return { ok: true, windowSec: delta };
}

export type FlaggedPair = {
  left: Trade;
  right: Trade;
  deltaSec: number;
  reason: string;
};

/**
 * Compare each ordered pair of distinct trades (by index).
 * Caps at 64 trades to keep education demos bounded.
 * Not a market-wide scan.
 */
export function findRoundTrips(
  trades: readonly Trade[],
  windowSec: number
): { ok: false; reason: string } | { ok: true; pairs: FlaggedPair[] } {
  if (!Array.isArray(trades)) return { ok: false, reason: "trades must be an array" };
  if (trades.length > 64) return { ok: false, reason: "at most 64 trades in one pass" };
  if (!Number.isInteger(windowSec) || windowSec < 0 || windowSec > 86_400) {
    return { ok: false, reason: "windowSec must be an integer from 0 to 86400" };
  }
  const pairs: FlaggedPair[] = [];
  for (let i = 0; i < trades.length; i++) {
    for (let j = i + 1; j < trades.length; j++) {
      const a = trades[i];
      const b = trades[j];
      const row = roundTrip(a, b, windowSec);
      if (row.flagged) {
        pairs.push({
          left: a,
          right: b,
          deltaSec: Math.abs(a.at - b.at),
          reason: row.reason,
        });
      }
    }
  }
  pairs.sort((x, y) => x.deltaSec - y.deltaSec);
  return { ok: true, pairs };
}

/** How many reversed pairs flag inside the window. Not a market scan. */
export function flaggedCount(
  trades: readonly Trade[],
  windowSec: number
): { ok: false; reason: string } | { ok: true; count: number } {
  const row = findRoundTrips(trades, windowSec);
  if (!row.ok) return row;
  return { ok: true, count: row.pairs.length };
}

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

/** Distinct asset ids in the trade list (demo / education only). */
export function uniqueAssetCount(trades: readonly Trade[]): number {
  return new Set(trades.map((t) => t.asset)).size;
}

/** How many trades are in the list. */
export function tradeCount(trades: readonly Trade[]): number {
  return trades.length;
}

/** True when the trade list is empty. */
export function isEmptyTrades(trades: readonly Trade[]): boolean {
  return trades.length === 0;
}

/** True when the trade list has exactly one row. */
export function isSingleTrade(trades: readonly Trade[]): boolean {
  return trades.length === 1;
}

/** True when more than one distinct asset id appears. Not a market scan. */
export function isMultiAsset(trades: readonly Trade[]): boolean {
  return uniqueAssetCount(trades) > 1;
}

/** Fixture used in the README and Demo. */
export function demoTrades(): Trade[] {
  return [
    { asset: "1", seller: "alice", buyer: "bob", at: 100 },
    { asset: "1", seller: "bob", buyer: "alice", at: 140 },
    { asset: "2", seller: "carol", buyer: "dave", at: 200 },
    { asset: "2", seller: "carol", buyer: "erin", at: 210 },
    { asset: "3", seller: "alice", buyer: "bob", at: 300 },
    { asset: "3", seller: "bob", buyer: "alice", at: 400 },
  ];
}
