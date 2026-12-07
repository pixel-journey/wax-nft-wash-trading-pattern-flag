import { describe, expect, it } from "vitest";
import { isClean, isEmptyTrades, isSingleTrade, tradeCount } from "./wash";

describe("isSingleTrade", () => {
  it("is true for exactly one trade", () => {
    const trades = [{ asset: "1", seller: "alice", buyer: "bob", at: 100 }];
    expect(tradeCount(trades)).toBe(1);
    expect(isSingleTrade(trades)).toBe(true);
    expect(isEmptyTrades(trades)).toBe(false);
    expect(isClean(trades, 60)).toEqual({ ok: true, clean: true });
  });
});
