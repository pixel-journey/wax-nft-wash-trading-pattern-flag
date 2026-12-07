import { describe, expect, it } from "vitest";
import {
  demoTrades,
  flaggedCount,
  isClean,
  minWindowForPair,
  roundTrip,
  uniqueAssetCount,
} from "./wash";

describe("flaggedCount", () => {
  it("demo fixture has 1 pair inside 60s and 2 inside 120s", () => {
    // asset 1: delta 40; asset 3: delta 100; asset 2 is not reversed
    expect(flaggedCount(demoTrades(), 60)).toEqual({ ok: true, count: 1 });
    expect(isClean(demoTrades(), 60)).toEqual({ ok: true, clean: false });
    expect(flaggedCount(demoTrades(), 120)).toEqual({ ok: true, count: 2 });
    expect(uniqueAssetCount(demoTrades())).toBe(3);
    expect(isClean([{ asset: "9", seller: "alice", buyer: "bob", at: 1 }], 60)).toEqual({
      ok: true,
      clean: true,
    });
  });
});

describe("roundTrip smoke", () => {
  it("flags alice/bob reverse inside the window", () => {
    const a = { asset: "1", seller: "alice", buyer: "bob", at: 100 };
    const b = { asset: "1", seller: "bob", buyer: "alice", at: 140 };
    expect(roundTrip(a, b, 60).flagged).toBe(true);
    expect(minWindowForPair(a, b)).toEqual({ ok: true, windowSec: 40 });
  });
});
