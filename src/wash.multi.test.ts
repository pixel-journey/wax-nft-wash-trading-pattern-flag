import { describe, expect, it } from "vitest";
import {
  demoTrades,
  isMultiAsset,
  isSingleTrade,
  uniqueAssetCount,
} from "./wash";

describe("isMultiAsset", () => {
  it("is true on the demo fixture and false on a single trade", () => {
    expect(uniqueAssetCount(demoTrades())).toBe(3);
    expect(isMultiAsset(demoTrades())).toBe(true);
    const one = [{ asset: "1", seller: "alice", buyer: "bob", at: 100 }];
    expect(isSingleTrade(one)).toBe(true);
    expect(isMultiAsset(one)).toBe(false);
  });
});
