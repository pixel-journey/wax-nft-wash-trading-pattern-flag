import { describe, expect, it } from "vitest";
import { demoTrades, findRoundTrips, minWindowForPair, roundTrip } from "./wash";

describe("roundTrip", () => {
  const left = { asset: "1", seller: "alice", buyer: "bob", at: 100 };
  const right = { asset: "1", seller: "bob", buyer: "alice", at: 140 };

  it("flags at 60s and not at 30s", () => {
    expect(roundTrip(left, right, 60).flagged).toBe(true);
    expect(roundTrip(left, right, 30).flagged).toBe(false);
  });

  it("does not flag same direction", () => {
    const same = { asset: "1", seller: "alice", buyer: "bob", at: 120 };
    expect(roundTrip(left, same, 60).flagged).toBe(false);
  });

  it("minWindowForPair is |Δt| and is the boundary that flags", () => {
    const m = minWindowForPair(left, right);
    expect(m.ok).toBe(true);
    if (!m.ok) return;
    expect(m.windowSec).toBe(40);
    expect(roundTrip(left, right, 40).flagged).toBe(true);
    expect(roundTrip(left, right, 39).flagged).toBe(false);
  });
});

describe("findRoundTrips", () => {
  it("finds the near reverse on asset 1 and skips the far reverse on asset 3 at window 60", () => {
    const row = findRoundTrips(demoTrades(), 60);
    expect(row.ok).toBe(true);
    if (!row.ok) return;
    expect(row.pairs.length).toBe(1);
    expect(row.pairs[0].left.asset).toBe("1");
    expect(row.pairs[0].deltaSec).toBe(40);
  });

  it("finds both reverses at window 120", () => {
    const row = findRoundTrips(demoTrades(), 120);
    expect(row.ok).toBe(true);
    if (!row.ok) return;
    expect(row.pairs.length).toBe(2);
  });
});
