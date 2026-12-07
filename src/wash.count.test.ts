import { describe, expect, it } from "vitest";
import { demoTrades, tradeCount, uniqueAssetCount } from "./wash";

describe("tradeCount", () => {
  it("matches the demo fixture length", () => {
    const demo = demoTrades();
    expect(tradeCount(demo)).toBe(6);
    expect(uniqueAssetCount(demo)).toBe(3);
    expect(tradeCount([])).toBe(0);
  });
});
