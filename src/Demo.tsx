"use client";

import { useMemo, useState } from "react";
import { demoTrades, findRoundTrips, minWindowForPair, roundTrip } from "./wash";

const left = { asset: "1", seller: "alice", buyer: "bob", at: 100 };
const right = { asset: "1", seller: "bob", buyer: "alice", at: 140 };

export function Demo() {
  const [windowSec, setWindowSec] = useState(60);
  const near = roundTrip(left, right, windowSec);
  const minWin = minWindowForPair(left, right);
  const scan = useMemo(() => findRoundTrips(demoTrades(), windowSec), [windowSec]);

  return (
    <main className="wrap">
      <p className="kicker">Educational reference</p>
      <h1>A return trip inside a window</h1>
      <p className="lede">
        Same asset, parties reversed, 40 seconds apart. A 60 second window flags it. A 30 second
        window does not. The smallest window that flags is |Δt|. This is not a market scan.
      </p>

      <label>
        Window (seconds)
        <input
          type="number"
          min={0}
          max={86400}
          value={windowSec}
          onChange={(e) => setWindowSec(Number(e.target.value) || 0)}
        />
      </label>

      <p>
        Pair alice↔bob on asset 1:{" "}
        <strong>{near.flagged ? "flagged" : "not flagged"}</strong> — {near.reason}
      </p>
      {minWin.ok && (
        <p style={{ fontSize: "0.9rem" }}>
          Min window for this pair: <strong>{minWin.windowSec}s</strong>
        </p>
      )}

      <section>
        <h2>Fixture list scan</h2>
        <p>
          Six trades: one near reverse (Δ40s), one same-direction pair, one far reverse (Δ100s).
        </p>
        {!scan.ok ? (
          <p>{scan.reason}</p>
        ) : scan.pairs.length === 0 ? (
          <p>No reversed pairs inside this window.</p>
        ) : (
          <ul>
            {scan.pairs.map((p, i) => (
              <li key={i}>
                asset {p.left.asset}: {p.left.seller}→{p.left.buyer} @ {p.left.at} then{" "}
                {p.right.seller}→{p.right.buyer} @ {p.right.at} (Δ{p.deltaSec}s)
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
