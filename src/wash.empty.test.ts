import { describe, expect, it } from "vitest";
import { demoTrades, isEmptyTrades, tradeCount } from "./wash";

describe("isEmptyTrades", () => {
  it("is true for [] and false for demoTrades", () => {
    expect(isEmptyTrades([])).toBe(true);
    expect(tradeCount(demoTrades())).toBe(6);
    expect(isEmptyTrades(demoTrades())).toBe(false);
  });
});
