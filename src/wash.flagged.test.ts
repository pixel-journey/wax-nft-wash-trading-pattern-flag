import { describe, expect, it } from "vitest";
import { demoTrades, isClean, isFlagged } from "./wash";

describe("isFlagged", () => {
  it("is true inside a 60s window and false when the window is 0", () => {
    const trades = demoTrades();
    expect(isFlagged(trades, 60)).toEqual({ ok: true, flagged: true });
    expect(isClean(trades, 60)).toEqual({ ok: true, clean: false });
    expect(isFlagged(trades, 0)).toEqual({ ok: true, flagged: false });
  });
});
